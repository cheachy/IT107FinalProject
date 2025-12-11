// student.js


import { signOut, getCurrentUserProfile } from "../utils/auth.js";
import { getBorrowedBooks, returnBook } from "../utils/book.js";

const usernameElement = document.getElementById("username");
const usernameGreeting = document.getElementById("greeting");
const userEmail = document.getElementById("email_address");
const borrowedDisplay = document.getElementById("borrowed-count");
const returnedDisplay = document.getElementById("returned-count");
let borrowedCount;
let returnedCount;

async function populateUserHeader() {
  const user = await getCurrentUserProfile();
  if (user && usernameElement) {
    usernameElement.textContent = `${user.first_name} ${user.last_name}`;
    usernameGreeting.textContent = `Welcome, ${user.nick_name}!`;
    userEmail.textContent = `${user.email}`;
  }
}

populateUserHeader();

document.getElementById("getBooksBtn").addEventListener("click", () => {
  window.location.href = "booklist.html";
});

const logoutBtn = document.querySelector(".logout-btn");
logoutBtn.addEventListener("click", async () => {
  const { error } = await signOut();
  if (error) {
    alert("Failed to log out: " + (error.message || error));
  } else {
    window.location.href = "login.html";
  }
});

// Move loadBorrowedBooks to top-level scope so it can be called from anywhere
async function loadBorrowedBooks() {
  const container = document.getElementById("borrowedBooksContainer");

  returnedCount = 0;
  borrowedCount = 0;

  const user = await getCurrentUserProfile();

  // Safety check for unlogged user
  if (!user) {
    container.innerHTML = "";
    const p = document.createElement('p');
    p.textContent = '❌ You must be logged in to see your borrowed books.';
    container.appendChild(p);
    borrowedDisplay.textContent = '0';
    returnedDisplay.textContent = '0';
    return;
  }

  const { data, error } = await getBorrowedBooks();

  if (error) {
    container.innerHTML = "";
    const p = document.createElement('p');
    p.textContent = 'Failed to load borrowed books.';
    container.appendChild(p);
    borrowedDisplay.textContent = '0';
    returnedDisplay.textContent = '0';
    console.error(error);
    return;
  }

  if (!data || data.length === 0) {
    container.innerHTML = "";
    const p = document.createElement('p');
    p.textContent = 'You have no borrowed books.';
    container.appendChild(p);
    borrowedDisplay.textContent = '0';
    returnedDisplay.textContent = '0';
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

    const card = document.createElement("div");
    card.className = "borrow-card";

    const title = document.createElement('h3');
    title.textContent = record.book?.title ?? '';

    const authorP = document.createElement('p');
    const authorStrong = document.createElement('strong');
    authorStrong.textContent = 'Author:';
    const authorSpan = document.createElement('span');
    authorSpan.textContent = ` ${record.book?.author ?? ''}`;
    authorP.appendChild(authorStrong);
    authorP.appendChild(authorSpan);

    const descP = document.createElement('p');
    descP.textContent = record.book?.description ?? '';

    const borrowedOn = document.createElement('p');
    borrowedOn.textContent = `Borrowed On: ${record.borrow_date ? new Date(record.borrow_date).toLocaleDateString() : ''}`;

    const statusP = document.createElement('p');
    statusP.textContent = `Status: ${record.status}`;

    const btn = document.createElement('button');
    btn.className = 'return-btn';
    btn.dataset.tid = record.transaction_id;
    btn.dataset.bid = record.book?.id ?? '';
    btn.disabled = record.status === 'returned';
    btn.textContent = record.status === 'borrowed' ? 'Return' : 'Returned';

    card.append(title, authorP, descP, borrowedOn, statusP, btn);
    container.appendChild(card);

    if (record.status === 'borrowed') {
      btn.addEventListener('click', async () => {
        const transactionId = parseInt(btn.dataset.tid, 10);
        const bookId = parseInt(btn.dataset.bid, 10);

        const { error } = await returnBook(transactionId, bookId);

        if (error) {
          alert('❌ Failed to return');
          console.error('Return error:', error);
        } else {
          alert('✅ Returned successfully!');
          loadBorrowedBooks();
        }
      });
    }
  });

  borrowedDisplay.textContent = `${borrowedCount}`;
  returnedDisplay.textContent = `${returnedCount}`;
}




loadBorrowedBooks();
