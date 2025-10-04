// ====== Đăng ký ======
function register() {
  const username = document.getElementById('newUsername').value;
  const password = document.getElementById('newPassword').value;

  if (!username || !password) return alert('Vui lòng nhập đủ thông tin!');

  const users = JSON.parse(localStorage.getItem('users') || '[]');
  if (users.find(u => u.username === username)) {
    alert('Tên tài khoản đã tồn tại!');
    return;
  }

  users.push({ username, password, boards: [] });
  localStorage.setItem('users', JSON.stringify(users));
  alert('Đăng ký thành công! Hãy đăng nhập.');
  window.location.href = 'index.html';
}

// ====== Đăng nhập ======
function login() {
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;

  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const user = users.find(u => u.username === username && u.password === password);

  if (user) {
    localStorage.setItem('loggedInUser', username);
    window.location.href = 'dashboard.html';
  } else {
    alert('Sai tài khoản hoặc mật khẩu!');
  }
}

// ====== Đăng xuất ======
function logout() {
  localStorage.removeItem('loggedInUser');
  window.location.href = 'index.html';
}

// ====== Hiển thị danh sách bảng ======
if (document.getElementById('board-list')) {
  const username = localStorage.getItem('loggedInUser');
  if (!username) window.location.href = 'index.html';

  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const user = users.find(u => u.username === username);

  const list = document.getElementById('board-list');
  list.innerHTML = '';

  user.boards.forEach(board => {
    const div = document.createElement('div');
    div.className = 'board-card';
    div.textContent = board.name;
    div.onclick = () => openBoard(board.name);
    list.appendChild(div);
  });

  const addBtn = document.createElement('div');
  addBtn.className = 'board-card add-card';
  addBtn.textContent = '+';
  addBtn.onclick = createBoard;
  list.appendChild(addBtn);
}

// ====== Tạo bảng ======
function createBoard() {
  const name = prompt('Nhập tên bảng:');
  if (!name) return;

  const username = localStorage.getItem('loggedInUser');
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const user = users.find(u => u.username === username);

  user.boards.push({ name, timetable: [] });
  localStorage.setItem('users', JSON.stringify(users));

  window.location.href = 'timetable.html?board=' + encodeURIComponent(name);
}

// ====== Mở bảng ======
function openBoard(name) {
  window.location.href = 'timetable.html?board=' + encodeURIComponent(name);
}

// ====== Tạo thời khóa biểu ======
if (document.getElementById('timetable')) {
  const params = new URLSearchParams(window.location.search);
  const boardName = params.get('board');
  document.getElementById('board-name').textContent = boardName;

  const tableBody = document.querySelector('#timetable tbody');
  for (let i = 1; i <= 10; i++) {
    const row = document.createElement('tr');
    const firstCell = document.createElement('td');
    firstCell.textContent = 'Tiết ' + i;
    row.appendChild(firstCell);
    for (let j = 0; j < 6; j++) {
      const cell = document.createElement('td');
      cell.contentEditable = true;
      row.appendChild(cell);
    }
    tableBody.appendChild(row);
  }
}

// ====== Chia sẻ bảng ======
function shareBoard() {
  const params = new URLSearchParams(window.location.search);
  const boardName = params.get('board');
  const username = localStorage.getItem('loggedInUser');

  const shareCode = btoa(username + '::' + boardName);
  prompt('Mã chia sẻ bảng của bạn:', shareCode);
}

// ====== Nhập bảng ======
function importBoard() {
  const code = prompt('Nhập mã chia sẻ:');
  if (!code) return;

  const decoded = atob(code).split('::');
  const [otherUser, boardName] = decoded;
  const users = JSON.parse(localStorage.getItem('users') || '[]');

  const sourceUser = users.find(u => u.username === otherUser);
  if (!sourceUser) return alert('Không tìm thấy người dùng nguồn!');

  const board = sourceUser.boards.find(b => b.name === boardName);
  if (!board) return alert('Không tìm thấy bảng!');

  const currentUser = users.find(u => u.username === localStorage.getItem('loggedInUser'));
  currentUser.boards.push(JSON.parse(JSON.stringify(board)));
  localStorage.setItem('users', JSON.stringify(users));

  alert('Đã nhập bảng thành công!');
  window.location.href = 'dashboard.html';
}

// ====== Quay lại ======
function backToDashboard() {
  window.location.href = 'dashboard.html';
}
