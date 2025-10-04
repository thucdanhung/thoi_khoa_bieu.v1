import { auth, db } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const urlParams = new URLSearchParams(window.location.search);
const boardId = urlParams.get("boardId");

const boardTitle = document.getElementById("boardTitle");
const timetableBody = document.getElementById("timetableBody");
const saveBtn = document.getElementById("saveBtn");

const days = ["Thứ 2","Thứ 3","Thứ 4","Thứ 5","Thứ 6"];
const periods = 5;

// Vẽ bảng
function renderEmptyTable(data={}) {
  timetableBody.innerHTML = "";
  days.forEach((day) => {
    let row = `<tr><td>${day}</td>`;
    for (let i=1;i<=periods;i++) {
      const val = data[day]?.[i] || "";
      row += `<td><input type="text" value="${val}" data-day="${day}" data-period="${i}"></td>`;
    }
    row += "</tr>";
    timetableBody.innerHTML += row;
  });
}

async function loadBoard() {
  const ref = doc(db, "boards", boardId);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    boardTitle.textContent = snap.data().name;
    renderEmptyTable(snap.data().timetable || {});
  }
}

if (saveBtn) {
  saveBtn.addEventListener("click", async () => {
    const inputs = document.querySelectorAll("#timetableBody input");
    const timetable = {};
    inputs.forEach(input => {
      const day = input.dataset.day;
      const period = input.dataset.period;
      if (!timetable[day]) timetable[day] = {};
      timetable[day][period] = input.value;
    });

    const ref = doc(db, "boards", boardId);
    await updateDoc(ref, {
      timetable,
      updatedAt: serverTimestamp()
    });
    alert("Đã lưu thời khóa biểu!");
  });
}

onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.href = "login.html";
  } else {
    loadBoard();
  }
});
