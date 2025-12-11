import { supabase } from "./lib/supabaseClient.js"

const transactionBody = document.getElementById("transactionBody");

// fetch all records
async function loadTransactions() {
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

  transactionBody.innerHTML = "";

  let totalBooks = data.length;
  let pendingReturns = 0;

  data.forEach(row => {
    const tr = document.createElement("tr");

    if (row.status === "borrowed") pendingReturns++;

    const borrow_date = row.borrow_date ? new Date(row.borrow_date).toLocaleDateString() : "";
    const return_date = row.return_date ? new Date(row.return_date).toLocaleDateString() : "Not Returned";
    const status = row.status === 'borrowed' ? "Borrowed" : "Returned";

    const tdId = document.createElement('td');
    tdId.textContent = row.transaction_id ?? '';

    const tdUser = document.createElement('td');
    const first = row.user_login?.first_name ?? '';
    const last = row.user_login?.last_name ?? '';
    tdUser.textContent = `${first} ${last}`.trim();

    const tdBook = document.createElement('td');
    tdBook.textContent = row.book?.title ?? '';

    const tdBorrow = document.createElement('td');
    tdBorrow.textContent = borrow_date;

    const tdReturn = document.createElement('td');
    tdReturn.textContent = return_date;

    const tdStatus = document.createElement('td');
    tdStatus.textContent = status;

    tr.append(tdId, tdUser, tdBook, tdBorrow, tdReturn, tdStatus);
    transactionBody.appendChild(tr);
  });

  document.getElementById("total-books-count").textContent = totalBooks;
  document.getElementById("pending-returns-count").textContent = pendingReturns;
}


loadTransactions();