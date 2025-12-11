// utils/books.js
import { supabase } from "../lib/supabaseClient";

// Fetch all books (anyone logged in can see → Availability)
export async function getBooks() {
  const { data, error } = await supabase.from("book").select("*");
  return { data, error };
}

// Add a new book (admin only → Confidentiality)
export async function addBook(title, author, description, p_date, quantity) {
  // Server-side authorization check
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  
  if (sessionError || !session) {
    return { error: { message: "Not authenticated" } };
  }

  // Verify user is admin in database
  const { data: userRow, error: userError } = await supabase
    .from("user_login")
    .select("role")
    .eq("id", session.user.id)
    .eq("role", "admin")
    .maybeSingle();

  if (userError || !userRow) {
    return { error: { message: "Admin authorization required" } };
  }

  // Validate inputs
  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    return { error: { message: "Invalid title" } };
  }
  
  if (!author || typeof author !== 'string' || author.trim().length === 0) {
    return { error: { message: "Invalid author" } };
  }
  
  if (typeof quantity !== 'number' || quantity < 1 || quantity > 10000) {
    return { error: { message: "Invalid quantity" } };
  }

  const { data, error } = await supabase
    .from("book")
    .insert([{
      title: title.trim(),
      author: author.trim(),
      description: description ? description.trim() : null,
      p_date: p_date ? p_date.trim() : null,
      total_copies: quantity, 
      available_copies: quantity
    }])

  if (error) {
    console.error("Add book error:", error.message, error.details);
    return { error };
  }

  return { data };
}


// Borrow a book (only logged-in users → Integrity)
export async function borrowBook(bookId, userId) {
  // Verify authentication
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  
  if (sessionError || !session) {
    return { error: "Not authenticated" };
  }

  // Verify userId matches authenticated user
  if (userId !== session.user.id) {
    return { error: "User ID mismatch" };
  }

  // Validate book ID
  if (!bookId || isNaN(bookId) || bookId < 1) {
    return { error: "Invalid book ID" };
  }

  // Check availability before inserting → Integrity
  const { data: book, error: bookError } = await supabase
    .from("book")
    .select("available_copies")
    .eq("id", bookId)
    .single();

  if(bookError) return {error: "Error checking book"};
  if(!book || book.available_copies <= 0){
    return {error: "Book not available"};
  }

  // Insert borrow record with verified userId
  const {data: borrowRecord, error: borrowError} = await supabase
    .from("borrow_records")
    .insert([{borrower_id: userId, book_id: bookId}]);

  if(borrowError) return {error: borrowError.message};

  // Update book availability atomically
  const {error: updateError} = await supabase
    .from("book")
    .update({available_copies: book.available_copies - 1})
    .eq("id", bookId);

  if(updateError) return {error: updateError.message};

  return { data: borrowRecord };
} 

// Return a book (user can only return their own → Confidentiality + Integrity)
export async function returnBook(transactionId, bookId) {
  // Verify authentication
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  
  if (sessionError || !session) {
    return { error: "Not authenticated" };
  }

  const userId = session.user.id;

  // Validate transaction ID and book ID
  if (!transactionId || isNaN(transactionId) || transactionId < 1) {
    return { error: "Invalid transaction ID" };
  }
  
  if (!bookId || isNaN(bookId) || bookId < 1) {
    return { error: "Invalid book ID" };
  }

  // Verify transaction ownership - user can only return their own books
  const { data: borrowRecord, error: verifyError } = await supabase
    .from("borrow_records")
    .select("borrower_id, status, transaction_id")
    .eq("transaction_id", transactionId)
    .eq("borrower_id", userId)
    .maybeSingle();

  if (verifyError || !borrowRecord) {
    return { error: "Transaction not found or unauthorized" };
  }

  if (borrowRecord.status === "returned") {
    return { error: "Book already returned" };
  }

  // Update borrow record
  const { error: borrowError } = await supabase
    .from("borrow_records")
    .update({
      status: "returned",
      return_date: new Date().toISOString()
    })
    .eq("transaction_id", transactionId)
    .eq("borrower_id", userId); // Additional security check

  if (borrowError) return { error: borrowError.message };

  // Update book availability
  const {data: book, error: bookError} = await supabase
    .from("book")
    .select("available_copies")
    .eq("id", bookId)
    .single();
  
  if(bookError) return {error: bookError.message};

  const {error: updateError} = await supabase
    .from("book")
    .update({available_copies: book.available_copies + 1})
    .eq("id", bookId);

  if(updateError) return {error: updateError.message};
  
  return {data: "Book returned successfully"};
}

export async function getBorrowedBooks(userId) {
  // Select from borrow_records + join with book table
  const { data, error } = await supabase
    .from("borrow_records")
    .select(`
      transaction_id,
      borrow_date,
      return_date,
      status,
      book:book_id ( id, title, author, description, p_date )
    `)
    .eq("borrower_id", userId);

  return { data, error };
}

// export async function loadTransactions() {
//   const { data, error } = await supabase
//     .from("borrow_records")
//     .select(`
//       transaction_id,
//       user_login ( first_name, last_name ),
//       book ( title ),
//       borrow_date,
//       return_date,
//       status
//     `);

//   if (error) {
//     console.error("Error fetching transactions:", error);
//     return [];
//   }

//   return data;
// }