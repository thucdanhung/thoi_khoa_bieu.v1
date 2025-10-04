
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig = {
 apiKey: "AIzaSyDhIeVCAAgvZuHEx2rH4jOaTT-ZvaLfCbw",
  authDomain: "thoikhoabieu-35184.firebaseapp.com",
  projectId: "thoikhoabieu-35184",
  storageBucket: "thoikhoabieu-35184.firebasestorage.app",
  messagingSenderId: "297656416825",
  appId: "1:297656416825:web:1733821a264d72c9636be8",
  measurementId: "G-MCG787ZG09"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };
