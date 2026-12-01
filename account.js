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
const mode = document.querySelector("#mode");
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
    document.querySelector("#profile").hidden = !user;
    document.querySelector("#identity").textContent = user ? "Signed in as " + user.email : "";
    password.value = "";
  });
  mode.addEventListener("change", () => {
    const reset = mode.value === "reset";
    password.hidden = reset;
    password.disabled = reset;
    password.autocomplete = mode.value === "signup" ? "new-password" : "current-password";
    password.value = "";
    document.querySelector("#password-label").hidden = reset;
    submit.textContent = mode.selectedOptions[0].textContent;
    status.textContent = "";
  });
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
    submit.disabled = mode.disabled = true;
    status.textContent = "Please wait…";
    try {
      if (mode.value === "reset") {
        await sdk.sendPasswordResetEmail(auth, email.value.trim());
        status.textContent = "If this address has an account, check your inbox for a reset link.";
      } else {
        const authenticate = mode.value === "signup" ? sdk.createUserWithEmailAndPassword : sdk.signInWithEmailAndPassword;
        await authenticate(auth, email.value.trim(), password.value);
        status.textContent = mode.value === "signup" ? "Account created." : "Signed in.";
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
      submit.disabled = mode.disabled = false;
    }
  });
}
startAccount().catch(() => {
  status.textContent = "Account access is temporarily unavailable. You can continue browsing.";
});
