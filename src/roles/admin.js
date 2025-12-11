import { signOut } from "../utils/auth.js";
import { protectAdminPage } from "../utils/authGuard.js";
import { sanitizeHTML, verifyAdmin } from "../utils/security.js";

// Protect admin page - verify authentication and admin role
let user = null;

async function initAdmin() {
  const authCheck = await protectAdminPage();
  if (!authCheck) {
    // Redirect will happen in protectAdminPage
    return;
  }

  // Get verified user from auth check
  const authResult = await verifyAdmin();
  user = authResult.user;
  
  updateUI();
}

function updateUI() {

  const usernameElement = document.getElementById("username");
  const usernameGreeting = document.getElementById("greeting");
  const userEmail = document.getElementById("email_address");

  // Update the text content with sanitized values
  if (user && usernameElement) {
    usernameElement.textContent = sanitizeHTML(`${user.first_name} ${user.last_name}`);
    usernameGreeting.textContent = `Welcome, ${sanitizeHTML(user.nick_name)}!`;
    userEmail.textContent = sanitizeHTML(user.email);
  }

  const logoutBtn = document.querySelector(".logout-btn");

  logoutBtn?.addEventListener("click", async () => {
    const {error} = await signOut();
    if(error) {
      alert("Failed to log out: " + error.message)
    } else {
      window.location.href = "index.html";
    }
  });
}

// Initialize on page load
initAdmin();

