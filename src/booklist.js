import { borrowBook, getBooks } from "./utils/book.js";
import { sanitizeHTML } from "./utils/security.js";
import { requireAuth } from "./utils/authGuard.js";

const bookContainer = document.getElementById("booksContainer");

async function loadBooks () {
    const { data, error } = await getBooks();

    if(error) {
        console.error("Error fetching books: ", error.message);
        bookContainer.innerHTML = `<p>Failed to load books: ${error.message}</p>`;
    }

    if(!data || data.length === 0){
        bookContainer.innerHTML = "<p>No books to display.</p>";
    }

    bookContainer.innerHTML = "";

    data.forEach(book => {
        const card = document.createElement("div");

        card.className = "book-card";

        // Create elements safely to prevent XSS
        const titleEl = document.createElement("h3");
        titleEl.textContent = book.title;
        
        const authorEl = document.createElement("p");
        authorEl.innerHTML = `<strong>Author:</strong> ${sanitizeHTML(book.author || '')}`;
        
        const descEl = document.createElement("p");
        descEl.innerHTML = `<strong>Description:</strong> ${sanitizeHTML(book.description || '')}`;
        
        const dateEl = document.createElement("p");
        dateEl.innerHTML = `<strong>Published:</strong> ${sanitizeHTML(book.p_date || '')}`;
        
        const qtyEl = document.createElement("p");
        qtyEl.innerHTML = `<strong>Quantity:</strong> ${book.available_copies || 0}`;
        
        const statusEl = document.createElement("p");
        statusEl.innerHTML = `<strong>Status:</strong> ${sanitizeHTML(book.status || '')}`;
        
        const rentBtn = document.createElement("button");
        rentBtn.className = "rent-btn";
        rentBtn.textContent = book.available_copies > 0 ? "Borrow" : "Not Available";
        if (book.available_copies <= 0) {
          rentBtn.disabled = true;
        }
        
        card.appendChild(titleEl);
        card.appendChild(authorEl);
        card.appendChild(descEl);
        card.appendChild(dateEl);
        card.appendChild(qtyEl);
        card.appendChild(statusEl);
        card.appendChild(rentBtn);

            bookContainer.appendChild(card);

            rentBtn.addEventListener("click", async () => {
            // Verify authentication server-side
            const user = await requireAuth();

            if (!user) {
                alert("❌ You must be logged in to borrow a book.");
                window.location.href = "index.html";
                return;
            }

            const { error: borrowError } = await borrowBook(book.id, user.id);

            if (borrowError) {
                alert("❌ Could not borrow book: " + borrowError);
                console.error("Borrow error:", borrowError);
            } else {
                alert(`✅ You borrowed "${book.title}"`);
                loadBooks(); // refresh list so available_copies updates
            }
            });
            
    });
}

loadBooks();