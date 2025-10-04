async function login() {
  const email = document.getElementById("login-email").value;
  const password = document.getElementById("login-password").value;

  try {
    await firebase.auth().signInWithEmailAndPassword(email, password);
    alert("Đăng nhập thành công!");
    window.location.href = "dashboard.html";
  } catch (err) {
    alert("Lỗi: " + err.message);
  }
}