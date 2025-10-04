async function signup() {
  const email = document.getElementById("signup-email").value;
  const password = document.getElementById("signup-password").value;

  try {
    await firebase.auth().createUserWithEmailAndPassword(email, password);
    alert("Đăng ký thành công!");
    window.location.href = "dashboard.html";
  } catch (err) {
    alert("Lỗi: " + err.message);
  }
}