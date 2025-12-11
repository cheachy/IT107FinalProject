import { supabase } from "../lib/supabaseClient.js"
import { verifyAdmin } from "../utils/security.js";

const transactionBody = document.getElementById("transactionBody");

// fetch all records - admin only
async function loadTransactions() {
  // Verify admin authorization before loading
  const adminCheck = await verifyAdmin();
  if (!adminCheck.isAdmin) {
    console.error("Unauthorized access attempt");
    transactionBody.innerHTML = "<tr><td colspan='6'>Unauthorized access</td></tr>";
    return;
  }

  const { data, error } = await supabase
    .from("borrow_records")
    .select(`
      transaction_id,
      user_login: borrower_id ( 
        first_name,
        last_name ),
      book: book_id ( title ),
      borrow_date,
      return_date,
      status
    `);

  if (error) {
    console.error("Error loading transactions:", error);
    transactionBody.innerHTML = "<tr><td colspan='6'>Error loading transactions</td></tr>";
    return;
  }

  transactionBody.innerHTML = "";

  if (!data || data.length === 0) {
    transactionBody.innerHTML = "<tr><td colspan='6'>No transactions found</td></tr>";
    return;
  }

  let totalBooks = data.length;
  let pendingReturns = 0; 

  data.forEach(row => {
    const tr = document.createElement("tr");

    if (row.status === "borrowed") pendingReturns++;

    const borrow_date = new Date(row.borrow_date).toLocaleDateString();
    const return_date = row.return_date ? new Date(row.return_date).toLocaleDateString(): "Not Returned";
    const status = row.status === 'borrowed' ? "Borrowed": "Returned";

    // Create cells safely to prevent XSS
    const td1 = document.createElement("td");
    td1.textContent = row.transaction_id;
    
    const td2 = document.createElement("td");
    td2.textContent = `${row.user_login?.first_name || ''} ${row.user_login?.last_name || ''}`.trim();
    
    const td3 = document.createElement("td");
    td3.textContent = row.book?.title ?? "";
    
    const td4 = document.createElement("td");
    td4.textContent = borrow_date;
    
    const td5 = document.createElement("td");
    td5.textContent = return_date;
    
    const td6 = document.createElement("td");
    td6.textContent = status;

    tr.appendChild(td1);
    tr.appendChild(td2);
    tr.appendChild(td3);
    tr.appendChild(td4);
    tr.appendChild(td5);
    tr.appendChild(td6);

    transactionBody.appendChild(tr);
  });

  const totalBooksEl = document.getElementById("total-books-count");
  const pendingReturnsEl = document.getElementById("pending-returns-count");
  
  if (totalBooksEl) totalBooksEl.textContent = totalBooks;
  if (pendingReturnsEl) pendingReturnsEl.textContent = pendingReturns;
}


loadTransactions();