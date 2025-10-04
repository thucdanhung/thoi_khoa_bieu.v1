const board = JSON.parse(localStorage.getItem("currentBoard"));
document.getElementById("boardTitle").innerText = "Thời khóa biểu: " + board.name;

const scheduleContainer = document.getElementById("scheduleContainer");

function renderSchedule() {
  scheduleContainer.innerHTML = `
    <table border="1" cellpadding="10" cellspacing="0">
      <tr>
        <th>Thứ</th>
        <th>Tiết 1</th>
        <th>Tiết 2</th>
        <th>Tiết 3</th>
        <th>Tiết 4</th>
      </tr>
      <tr>
        <td>Thứ 2</td>
        <td contenteditable="true"></td>
        <td contenteditable="true"></td>
        <td contenteditable="true"></td>
        <td contenteditable="true"></td>
      </tr>
      <tr>
        <td>Thứ 3</td>
        <td contenteditable="true"></td>
        <td contenteditable="true"></td>
        <td contenteditable="true"></td>
        <td contenteditable="true"></td>
      </tr>
    `;
}

renderSchedule();