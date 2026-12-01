const firebaseConfig = {
  apiKey: "AIzaSyBanTpOXDFjnTI-eS23wCI1AaJ-6OuQ59A",
  authDomain: "collabitmedia-9141e.firebaseapp.com",
  projectId: "collabitmedia-9141e",
  storageBucket: "collabitmedia-9141e.firebasestorage.app",
  messagingSenderId: "269861906142",
  appId: "1:269861906142:web:3c3551e5cf4b1d94a5844f",
  measurementId: "G-FZ8TPEFH2Y"
};

export async function loadSession() {
  const [app, sdk] = await Promise.all([
    import("https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js"),
    import("https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js")
  ]);
  const firebaseApp = app.initializeApp(firebaseConfig);
  const auth = sdk.getAuth(firebaseApp);
  return { firebaseApp, auth, sdk };
}
