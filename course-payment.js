import { loadSession } from "/account-session.js";

const button = document.querySelector("[data-paid-course]");
const message = document.querySelector("#course-payment-status");
const player = document.querySelector("#paid-video");
const course = button.dataset.paidCourse;
const {auth,sdk} = await loadSession();
let ready = false;
let checkoutScript;
let unavailable = false;
const purchasePage = course !== "practical-ai";
const unavailableMessage = "Checkout is temporarily unavailable for this course. Please try again later.";

async function access(action, user) {
  const headers = {"Content-Type":"application/json"};
  if (user) headers.Authorization = "Bearer " + await user.getIdToken();
  const response = await fetch("/api/course-access", {method:"POST",headers,body:JSON.stringify({course,action})});
  return response.json();
}
function render(result) {
  ready = result.state === "owned";
  unavailable = result.state === "unavailable";
  const labels = {owned:"Watch course video", unavailable:purchasePage ? button.dataset.buy : "Coming soon", review:"Check payment status", retry:"Check availability"};
  button.textContent = labels[result.state] || button.dataset.buy;
  button.disabled = unavailable && !purchasePage;
}
async function refresh(user) {
  try {
    const result = await access("status", user);
    if (user === auth.currentUser) render(result);
  } catch { if (user === auth.currentUser) render({state:"retry"}); }
}
sdk.onAuthStateChanged(auth,user => {
  player.pause();
  player.removeAttribute("src");
  player.load();
  player.hidden = true;
  message.textContent = "";
  ready = false;
  refresh(user);
});
function loadCheckout() {
  if (!checkoutScript) checkoutScript = new Promise((resolve,reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = resolve;
    script.onerror = () => { checkoutScript = null; reject(new Error("Checkout unavailable")); };
    document.head.append(script);
  });
  return checkoutScript;
}
button.onclick = async () => {
  if (unavailable) { message.textContent = unavailableMessage; return; }
  const user = auth.currentUser;
  if (!user) { document.querySelector(".account-login-link").click(); return; }
  button.disabled = true;
  message.textContent = "";
  try {
    const result = await access(ready ? "play" : "order",user);
    if (auth.currentUser !== user) return;
    render(result);
    if (result.url && result.state === "owned") {
      player.src = result.url;
      player.hidden = false;
      player.scrollIntoView({block:"center"});
    } else if (result.state === "checkout") {
      await loadCheckout();
      if (auth.currentUser !== user) return;
      button.disabled = true;
      new window.Razorpay({
        key:result.key, order_id:result.order_id, amount:result.amount, currency:result.currency,
        name:"Collabit Media", description:document.querySelector("h1").textContent,
        prefill:{email:user.email || ""},
        handler:async () => {
          await refresh(user);
          if (auth.currentUser === user) message.textContent = ready ? "Payment confirmed. Your video is ready." : "Payment is processing. Refresh to check access.";
        },
        modal:{ondismiss:() => refresh(auth.currentUser)}
      }).open();
    } else if (result.state === "review") message.textContent = "This payment needs review. Check your Razorpay receipt.";
    else if (result.state === "unavailable") message.textContent = unavailableMessage;
    else if (result.state === "retry") message.textContent = "The payment service is unavailable. Please try again.";
  } catch { message.textContent = "Unable to connect. Please try again."; button.disabled = false; }
};
