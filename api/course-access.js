const { createHash } = require("node:crypto");

const prices = new Map([
  ["practical-ai", 49900], ["ai-basics-zero-to-hero", 69900],
  ["prompt-engineering", 49900], ["filmmaking-with-ai", 89900]
]);
const firebaseKey = "AIzaSyBanTpOXDFjnTI-eS23wCI1AaJ-6OuQ59A";
const env = process.env;
const basic = (id, secret) => "Basic " + Buffer.from(id + ":" + secret).toString("base64");

async function razor(path, payload) {
  const response = await fetch("https://api.razorpay.com/v1/" + path, {
    method: payload ? "POST" : "GET",
    headers: { Authorization: basic(env.RAZORPAY_KEY_ID, env.RAZORPAY_KEY_SECRET), "Content-Type": "application/json" },
    body: payload && JSON.stringify(payload)
  });
  if (!response.ok) throw new Error("Payment service unavailable");
  return response.json();
}

function videoUrl(id) {
  const now = Math.floor(Date.now() / 1000);
  const params = { expires_at: now + 600, format: "mp4", public_id: id, timestamp: now, type: "authenticated" };
  const canonical = Object.entries(params).map(([k,v]) => k + "=" + v).join("&");
  const signature = createHash("sha256").update(canonical + env.CLOUDINARY_API_SECRET).digest("hex");
  return "https://api.cloudinary.com/v1_1/" + encodeURIComponent(env.CLOUDINARY_CLOUD_NAME) + "/video/download?" +
    new URLSearchParams({ ...params, signature, api_key: env.CLOUDINARY_API_KEY });
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "private, no-store");
  if (req.method !== "POST") return res.status(405).end();
  const { course, action } = req.body || {};
  const amount = prices.get(course);
  if (!amount || !["status","order","play"].includes(action)) return res.status(400).end();
  try {
    const media = JSON.parse(env.COURSE_VIDEOS_JSON || "{}")[course];
    if (!media || !env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET || !env.CLOUDINARY_CLOUD_NAME ||
        !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) return res.json({ state:"unavailable" });
    const token = /^Bearer (\S+)$/.exec(req.headers.authorization || "")?.[1];
    if (!token) return res.status(401).json({state:"guest"});
    const identity = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + firebaseKey, {
      method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({idToken:token})
    });
    if (!identity.ok) return res.status(401).json({state:"guest"});
    const uid = (await identity.json()).users?.[0]?.localId;
    if (!uid) return res.status(401).end();
    const receipt = createHash("sha256").update(JSON.stringify([uid,course])).digest("hex").slice(0,40);
    const listed = await razor("orders?receipt=" + receipt);
    let order = listed.items.find(o => o.receipt === receipt && o.notes?.course === course && o.currency === "INR");
    if (order?.status === "paid") {
      const payments = await razor("orders/" + order.id + "/payments");
      const paid = payments.items.some(p => p.order_id === order.id && p.status === "captured" &&
        p.currency === "INR" && p.amount === order.amount && p.amount_refunded === 0);
      if (!paid) return res.json({state:"review"});
      return res.json(action === "play" ? {state:"owned",url:videoUrl(media)} : {state:"owned"});
    }
    if (action !== "order") return res.json({state:"locked"});
    // Confirm the actual protected original is available before offering checkout.
    const asset = await fetch("https://api.cloudinary.com/v1_1/" + encodeURIComponent(env.CLOUDINARY_CLOUD_NAME) +
      "/resources/video/authenticated/" + encodeURIComponent(media), {
      headers:{Authorization:basic(env.CLOUDINARY_API_KEY,env.CLOUDINARY_API_SECRET)}
    });
    if (!asset.ok) return res.json({state:"unavailable"});
    const metadata = await asset.json();
    if (metadata.type !== "authenticated" || metadata.format !== "mp4") return res.json({state:"unavailable"});
    if (!order) order = await razor("orders", {amount,currency:"INR",receipt,notes:{course}});
    if (order.amount !== amount) return res.json({state:"review"});
    return res.json({state:"checkout",key:env.RAZORPAY_KEY_ID,order_id:order.id,amount,currency:"INR"});
  } catch {
    return res.status(503).json({state:"retry"});
  }
};
