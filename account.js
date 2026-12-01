const firebaseConfig = {
  apiKey: "AIzaSyBanTpOXDFjnTI-eS23wCI1AaJ-6OuQ59A",
  authDomain: "collabitmedia-9141e.firebaseapp.com",
  projectId: "collabitmedia-9141e",
  storageBucket: "collabitmedia-9141e.firebasestorage.app",
  messagingSenderId: "269861906142",
  appId: "1:269861906142:web:3c3551e5cf4b1d94a5844f",
  measurementId: "G-FZ8TPEFH2Y"
};
const status = document.querySelector("#status");
const form = document.querySelector("#account-form");
const byId = id => document.getElementById(id);
let mode = "signup";
const embedded = window.parent !== window && location.search === "?dialog=1";
if (embedded) {
  const close = () => parent.postMessage("account-close", location.origin);
  byId("guest").onclick = event => { event.preventDefault(); close(); };
  document.addEventListener("keydown", event => { if (event.key === "Escape") close(); });
}
const email = document.querySelector("#email");
const password = document.querySelector("#password");
const submit = document.querySelector("#submit");
const signout = document.querySelector("#signout");

async function startAccount() {
  const [app, sdk] = await Promise.all([
    import("https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js"),
    import("https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js")
  ]);
  const firebaseApp = app.initializeApp(firebaseConfig);
  const auth = sdk.getAuth(firebaseApp);
  import("https://www.gstatic.com/firebasejs/10.12.5/firebase-analytics.js")
    .then(async analytics => {
      if (await analytics.isSupported()) analytics.getAnalytics(firebaseApp);
    })
    .catch(() => {});
  status.textContent = "";
  sdk.onAuthStateChanged(auth, user => {
    form.hidden = Boolean(user);
    byId("heading").textContent = user ? "Your account" : titles[mode];
    if (embedded) parent.postMessage(user ? "account-in" : "account-out", location.origin);
    document.querySelector("#profile").hidden = !user;
    document.querySelector("#identity").textContent = user ? "Signed in as " + user.email : "";
    password.value = "";
  });
  const titles = { signup:"Create an Account", signin:"Log in", reset:"Reset password" };
  function setMode(next) {
    mode = next;
    const signup = mode === "signup";
    const reset = mode === "reset";
    byId("heading").textContent = titles[mode];
    byId("name").hidden = byId("name").disabled = !signup;
    byId("password-row").hidden = password.disabled = reset;
    password.value = "";
    password.type = "password";
    byId("reveal").textContent = "Show";
    byId("reveal").setAttribute("aria-label", "Show password");
    password.autocomplete = signup ? "new-password" : "current-password";
    submit.textContent = reset ? "Send reset link" : titles[mode];
    byId("social").hidden = reset;
    byId("reset").hidden = mode !== "signin";
    byId("switch-copy").textContent = signup ? "Already have an account?" : reset ? "Remember your password?" : "New to Collabit Media?";
    byId("switch").textContent = mode === "signin" ? "Create an account" : "Log in";
    status.textContent = "";
  }
  byId("switch").onclick = () => setMode(mode === "signin" ? "signup" : "signin");
  byId("reset").onclick = () => setMode("reset");
  byId("reveal").onclick = () => {
    const visible = password.type === "password";
    password.type = visible ? "text" : "password";
    byId("reveal").textContent = visible ? "Hide" : "Show";
    byId("reveal").setAttribute("aria-label", visible ? "Hide password" : "Show password");
  };
  byId("google").onclick = async () => {
    byId("fields").disabled = true;
    try {
      await sdk.signInWithPopup(auth, new sdk.GoogleAuthProvider());
      status.textContent = "";
    } catch (error) {
      status.textContent = error.code === "auth/popup-closed-by-user" ? "" : "Google sign-in is unavailable. Please use email or try again.";
    } finally { byId("fields").disabled = false; }
  };
  signout.addEventListener("click", async () => {
    try {
      await sdk.signOut(auth);
      status.textContent = "Signed out.";
    } catch {
      status.textContent = "Sign-out failed. Please try again.";
    }
  });
  form.addEventListener("submit", async event => {
    event.preventDefault();
    byId("fields").disabled = true;
    status.textContent = "Please wait…";
    try {
      if (mode === "reset") {
        await sdk.sendPasswordResetEmail(auth, email.value.trim());
        status.textContent = "If this address has an account, check your inbox for a reset link.";
      } else {
        const authenticate = mode === "signup" ? sdk.createUserWithEmailAndPassword : sdk.signInWithEmailAndPassword;
        const result = await authenticate(auth, email.value.trim(), password.value);
        if (mode === "signup") {
          try { await sdk.updateProfile(result.user, { displayName: byId("name").value.trim() }); }
          catch { status.textContent = "Account created. Your name could not be saved."; return; }
        }
        status.textContent = mode === "signup" ? "Account created." : "Signed in.";
      }
    } catch (error) {
      const errors = {
        "auth/configuration-not-found": "Account access is being set up. You can continue browsing as a guest.",
        "auth/operation-not-allowed": "Email accounts are being set up. You can continue browsing as a guest.",
        "auth/email-already-in-use": "Try signing in or resetting your password.",
        "auth/weak-password": "Choose a stronger password with at least six characters.",
        "auth/invalid-credential": "Check your email address and password.",
        "auth/too-many-requests": "Please wait before trying again."
      };
      status.textContent = errors[error.code] || "The request could not be completed. Please try again.";
    } finally {
      byId("fields").disabled = false;
    }
  });
}
startAccount().catch(() => {
  status.textContent = "Account access is temporarily unavailable. You can continue browsing.";
});
