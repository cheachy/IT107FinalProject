import { signOut, getCurrentUserProfile } from "../utils/auth.js";

const usernameElement = document.getElementById("username");
const usernameGreeting = document.getElementById("greeting");
const userEmail = document.getElementById("email_address");

async function populateAdminHeader() {
  const user = await getCurrentUserProfile();
  if (user && usernameElement) {
    usernameElement.textContent = `${user.first_name} ${user.last_name}`;
    usernameGreeting.textContent = `Welcome, ${user.nick_name}!`;
    userEmail.textContent = `${user.email}`;
  }
}

populateAdminHeader();

const logoutBtn = document.querySelector(".logout-btn");

logoutBtn.addEventListener("click", async () => {
  const { error } = await signOut();
  if (error) {
    alert("Failed to log out: " + error.message);
  } else {
    window.location.href = "login.html";
  }
});

