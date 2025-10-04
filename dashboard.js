// dashboard.js (module)
import { auth, db } from "./firebase.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  collection, addDoc, getDocs, query, where, orderBy, doc, updateDoc, arrayUnion, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const boardListEl = document.getElementById("boardList");
const createPopup = document.getElementById("createPopup");
const newBoardName = document.getElementById("newBoardName");
const createBtn = document.getElementById("createBtn");
const closeCreateBtn = document.getElementById("closeCreateBtn");
const joinBtn = document.getElementById("joinBtn");
const joinCodeInput = document.getElementById("joinCodeInput");
const btnLogout = document.getElementById("btn-logout");

// helper to generate 8-char code
function genCode() {
  return Math.random().toString(36).substring(2,10).toUpperCase();
}

let currentUser = null;

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    location.href = "login.html";
    return;
  }
  currentUser = user;
  await loadBoards();
});

// logout
if (btnLogout) {
  btnLogout.addEventListener("click", async ()=> {
    await signOut(auth);
    location.href = "login.html";
  });
}

// open popup by clicking add-card (we attach an "add" card inside render)
function openCreatePopup() {
  createPopup.style.display = "flex";
  newBoardName.value = "";
  newBoardName.focus();
}
function closePopup() {
  createPopup.style.display = "none";
}
if (closeCreateBtn) closeCreateBtn.addEventListener("click", closePopup);

// create board
if (createBtn) {
  createBtn.addEventListener("click", async () => {
    const name = newBoardName.value.trim();
    if (!name) return alert("Nhập tên bảng!");
    try {
      const code = genCode();
      const docRef = await addDoc(collection(db, "boards"), {
        name,
        code,
        owner: currentUser.uid,
        members: [currentUser.uid],
        activities: {}, // empty initially
        updatedAt: serverTimestamp()
      });
      // redirect to board editor
      location.href = `board.html?boardId=${docRef.id}`;
    } catch (e) {
      console.error(e);
      alert("Tạo bảng thất bại: " + e.message);
    }
  });
}

// join by code
if (joinBtn) {
  joinBtn.addEventListener("click", async () => {
    const code = (joinCodeInput.value || "").trim().toUpperCase();
    if (!code) return alert("Nhập mã bảng để tham gia!");
    try {
      const q = query(collection(db, "boards"), where("code", "==", code));
      const snap = await getDocs(q);
      if (snap.empty) return alert("Không tìm thấy bảng với mã này.");
      // take first doc
      const bDoc = snap.docs[0];
      await updateDoc(bDoc.ref, { members: arrayUnion(currentUser.uid), updatedAt: serverTimestamp() });
      // go to board page
      location.href = `board.html?boardId=${bDoc.id}`;
    } catch (e) {
      console.error(e);
      alert("Tham gia bảng thất bại: " + e.message);
    }
  });
}

// load boards where user is owner OR member
async function loadBoards() {
  boardListEl.innerHTML = "";
  // query owner boards
  const ownerQ = query(collection(db, "boards"), where("owner", "==", currentUser.uid), orderBy("updatedAt", "desc"));
  const ownerSnap = await getDocs(ownerQ);

  const memberQ = query(collection(db, "boards"), where("members", "array-contains", currentUser.uid), orderBy("updatedAt", "desc"));
  const memberSnap = await getDocs(memberQ);

  const seen = new Set();
  // render owner docs
  ownerSnap.forEach(docSnap => {
    seen.add(docSnap.id);
    appendBoardCard(docSnap.id, docSnap.data());
  });
  // render member docs (skip duplicates)
  memberSnap.forEach(docSnap => {
    if (!seen.has(docSnap.id)) {
      appendBoardCard(docSnap.id, docSnap.data());
    }
  });

  // always append add-card at end
  const addCard = document.createElement("div");
  addCard.className = "board-card add";
  addCard.innerHTML = "<div style='font-size:34px'>+</div><div style='font-size:13px;color:#6b7280'>Tạo bảng mới</div>";
  addCard.addEventListener("click", openCreatePopup);
  boardListEl.appendChild(addCard);
}

function appendBoardCard(id, data) {
  const card = document.createElement("div");
  card.className = "board-card";
  const updated = data.updatedAt && data.updatedAt.toDate ? data.updatedAt.toDate().toLocaleString() : (data.updatedAt? new Date(data.updatedAt.seconds*1000).toLocaleString() : "Chưa có");
  card.innerHTML = `<div class="name">${escapeHtml(data.name)}</div>
    <div class="meta"><span>Mã: ${data.code||''}</span><span style="font-size:12px">${updated}</span></div>
    <div style="display:flex;gap:8px; margin-top:8px; justify-content:flex-end;">
      <button class="btn secondary" data-copy="${data.code}">Share</button>
    </div>`;
  // click anywhere (except share button) -> open editor
  card.addEventListener("click", (e) => {
    if (e.target && e.target.tagName === "BUTTON") return; // ignore share button click
    location.href = `board.html?boardId=${id}`;
  });
  // share button copy
  card.querySelector("button[data-copy]").addEventListener("click", (ev) => {
    ev.stopPropagation();
    const code = ev.currentTarget.dataset.copy;
    navigator.clipboard.writeText(code).then(()=> {
      alert("Đã copy mã: " + code);
    });
  });

  boardListEl.appendChild(card);
}

// small safe escape
function escapeHtml(s){ return (s||'').toString().replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
