// student.js


import { signOut } from "../utils/auth.js";
import { getBorrowedBooks ,returnBook} from "../utils/book.js";
import { protectUserPage } from "../utils/authGuard.js";
import { sanitizeHTML, verifyAuth } from "../utils/security.js";

// Protect user page - verify authentication
let user = null;

async function initUser() {
  const authCheck = await protectUserPage();
  if (!authCheck) {
    // Redirect will happen in protectUserPage
    return;
  }

  // Get verified user from auth check
  const authResult = await verifyAuth();
  user = authResult.user;
  
  updateUI();
  loadBorrowedBooks();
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

  document.getElementById("getBooksBtn")?.addEventListener("click", () => {
    window.location.href = "booklist.html";
  });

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

async function loadBorrowedBooks() {
  // Use the verified user from initUser()
  if (!user) {
    const container = document.getElementById("borrowedBooksContainer");
    if (container) {
      container.innerHTML = "<p>❌ You must be logged in to see your borrowed books.</p>";
    }
    return;
  }
  
  const container = document.getElementById("borrowedBooksContainer");
  const borrowedDisplay = document.getElementById("borrowed-count");
  const returnedDisplay = document.getElementById("returned-count");
  
  let returnedCount = 0;
  let borrowedCount = 0;

  const { data, error } = await getBorrowedBooks(user.id);

  if (error) {
    container.innerHTML = `<p>Error: ${error.message}</p>`;
    return;
  }

  if (!data || data.length === 0) {
    container.innerHTML = "<p>You have no borrowed books.</p>";
    return;
  }

  container.innerHTML = ""; // clear loading text

  data.forEach(record => {

   
    if (record.status === "returned"){
      returnedCount += 1;
    }

    if(record.status === "borrowed"){
      borrowedCount += 1; 
    }
    
    

    returnedDisplay.innerText = `${returnedCount}`;
    borrowedDisplay.innerText = `${borrowedCount}`;

    const card = document.createElement("div");
    card.className = "borrow-card";

    // Use textContent for text and create elements safely to prevent XSS
    const titleEl = document.createElement("h3");
    titleEl.textContent = record.book.title;
    
    const authorEl = document.createElement("p");
    authorEl.innerHTML = `<strong>Author:</strong> ${sanitizeHTML(record.book.author)}`;
    
    const descEl = document.createElement("p");
    descEl.innerHTML = `<strong>Description:</strong> ${sanitizeHTML(record.book.description)}`;
    
    const dateEl = document.createElement("p");
    dateEl.innerHTML = `<strong>Borrowed On:</strong> ${new Date(record.borrow_date).toLocaleDateString()}`;
    
    const statusEl = document.createElement("p");
    statusEl.innerHTML = `<strong>Status:</strong> ${sanitizeHTML(record.status)}`;
    
    const returnBtn = document.createElement("button");
    returnBtn.className = "return-btn";
    returnBtn.setAttribute("data-tid", record.transaction_id);
    returnBtn.setAttribute("data-bid", record.book.id);
    returnBtn.textContent = record.status === "borrowed" ? "Return" : "Returned";
    if (record.status === "returned") {
      returnBtn.disabled = true;
    }
    
    card.appendChild(titleEl);
    card.appendChild(authorEl);
    card.appendChild(descEl);
    card.appendChild(dateEl);
    card.appendChild(statusEl);
    card.appendChild(returnBtn);

    container.appendChild(card);

    // attach event handler if still borrowed
    if (record.status === "borrowed") { 
      const returnBtn = card.querySelector(".return-btn");
      returnBtn.addEventListener("click", async () => {
        const transactionId = parseInt(returnBtn.dataset.tid,10)
        const bookId = parseInt(returnBtn.dataset.bid,10);

        const {error } = await returnBook(transactionId,bookId);

        if (error) {
          alert("❌ Failed to return: " + error);
        } else {
          alert("✅ Returned successfully!");
          loadBorrowedBooks(); // refresh UI
        }
      });
    }
  });
}

// Initialize on page load
initUser();
