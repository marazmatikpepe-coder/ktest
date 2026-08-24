// js/firebase-config.js
// Firebase (client-side) config. apiKey etc. are safe to ship in client JS —
// Firebase security relies on Realtime Database Rules, not on secrecy of this object.
// The FCM *server* key is intentionally NOT used here — server keys must never
// live in client code. Push sending should go through a Cloud Function later.

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  updateProfile,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getDatabase,
  ref, set, get, update, remove, push,
  onValue, off, query, orderByChild, orderByKey,
  equalTo, limitToLast, serverTimestamp, runTransaction,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyBYNJPhbs8YaNAhdjSUIdj1Ok433N19GJM",
  authDomain: "kukumber-messenger.firebaseapp.com",
  databaseURL: "https://kukumber-messenger-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "kukumber-messenger",
  storageBucket: "kukumber-messenger.firebasestorage.app",
  messagingSenderId: "738635892211",
  appId: "1:738635892211:web:4bf2a45b562d22e41b3e86",
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);

export {
  createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut,
  sendPasswordResetEmail, onAuthStateChanged, updateProfile,
  ref, set, get, update, remove, push, onValue, off, query,
  orderByChild, orderByKey, equalTo, limitToLast, serverTimestamp, runTransaction,
};

// ---- Media upload helpers ----

const IMGBB_API_KEY = "ec0a0f24ab99ee5dbb0efab97e127310";

// Images -> ImgBB
export async function uploadImage(file, onProgress) {
  const base64 = await fileToBase64(file);
  const form = new FormData();
  form.append("key", IMGBB_API_KEY);
  form.append("image", base64);
  const res = await fetch("https://api.imgbb.com/1/upload", { method: "POST", body: form });
  if (onProgress) onProgress(100);
  const data = await res.json();
  if (!data.success) throw new Error("Не удалось загрузить изображение");
  return data.data.url;
}

// Files / video / audio -> Catbox (anonymous)
export async function uploadFile(file, onProgress) {
  const form = new FormData();
  form.append("reqtype", "fileupload");
  form.append("fileToUpload", file);
  const res = await fetch("https://catbox.moe/user/api.php", { method: "POST", body: form });
  if (onProgress) onProgress(100);
  const url = (await res.text()).trim();
  if (!url.startsWith("http")) throw new Error("Не удалось загрузить файл");
  return url;
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
