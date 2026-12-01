import { loadSession } from "/account-session.js";

const launcher = document.querySelector(".account-login-link");
let modal;
launcher.addEventListener("click", event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (!modal) {
    modal = document.createElement("dialog");
    modal.className = "account-overlay";
    modal.setAttribute("aria-label", "Collabit Media account");
    modal.innerHTML = '<iframe title="Collabit Media account" src="/account?dialog=1"></iframe><button class="account-close" aria-label="Close account dialog">×</button>';
    document.body.append(modal);
    modal.querySelector("button").onclick = () => modal.close();
    modal.addEventListener("click", e => { if (e.target === modal) modal.close(); });
    window.addEventListener("message", e => {
      if (e.origin !== location.origin || e.source !== modal.querySelector("iframe").contentWindow) return;
      if (e.data === "account-close") modal.close();
    });
  }
  modal.showModal();
});

loadSession().then(({ auth, sdk }) => {
  sdk.onAuthStateChanged(auth, user => {
    launcher.textContent = user ? "My account" : "Login";
  });
}).catch(() => {
  launcher.textContent = "Account";
});
