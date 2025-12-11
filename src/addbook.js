import { addBook } from "./utils/book.js";
import { verifyAdmin } from "./utils/security.js";
import { sanitizeInput, sanitizeFormData } from "./utils/security.js";

// Verify admin access on page load
const adminCheck = await verifyAdmin();
if (!adminCheck.isAdmin) {
    alert("Access denied. Admin privileges required.");
    window.location.href = "index.html";
}

const addBookbtn = document.getElementById("addBookbtn");
const modal = document.getElementById("modal-overlay");
const closeModal = document.getElementById("closeModal");
const bookForm = document.getElementById("bookForm");
const statusMsg = document.getElementById("statusMsg");

addBookbtn?.addEventListener("click", () => {
    // Re-verify admin before showing modal
    verifyAdmin().then(result => {
        if (!result.isAdmin) {
            alert("Access denied. Admin privileges required.");
            window.location.href = "index.html";
            return;
        }
        modal.classList.remove("hidden");
        modal.classList.add("visible");
    });
});

closeModal.addEventListener("click", () => {
    modal.classList.remove("visible");
    modal.classList.add("hidden");
    bookForm.reset();
    statusMsg.textContent = '';
});

bookForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Verify admin authorization before submitting
    const adminCheck = await verifyAdmin();
    if (!adminCheck.isAdmin) {
        statusMsg.textContent = "Error: Unauthorized access";
        return;
    }

    // Get and sanitize form inputs
    const formData = {
        title: document.getElementById("title").value.trim(),
        author: document.getElementById("author").value.trim(),
        description: document.getElementById("description").value.trim(),
        p_date: document.getElementById("p_date").value.trim(),
        quantity: document.getElementById("quantity").value
    };

    // Sanitize all inputs
    const sanitized = sanitizeFormData(formData);
    
    // Validate inputs
    if (!sanitized.title || sanitized.title.length < 1) {
        statusMsg.textContent = "Error: Title is required";
        return;
    }
    
    if (!sanitized.author || sanitized.author.length < 1) {
        statusMsg.textContent = "Error: Author is required";
        return;
    }
    
    const quantity = Number(sanitized.quantity);
    if (isNaN(quantity) || quantity < 1 || quantity > 10000) {
        statusMsg.textContent = "Error: Quantity must be between 1 and 10000";
        return;
    }

    const result = await addBook(
        sanitized.title, 
        sanitized.author, 
        sanitized.description, 
        sanitized.p_date, 
        quantity
    );

    if(result.error){
        statusMsg.textContent = `Error: ${result.error.message || result.error}`;
    } else {
        statusMsg.textContent = "Book added successfully!";
        bookForm.reset();
        // Reload page to show new book in admin records
        setTimeout(() => window.location.reload(), 1000);
    }
});