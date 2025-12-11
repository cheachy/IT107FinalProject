import { borrowBook, getBooks } from "./utils/book.js";
import { getCurrentUserProfile } from "./utils/auth.js";

const bookContainer = document.getElementById("booksContainer");

async function loadBooks () {
    const { data, error } = await getBooks();

    if(error) {
        console.error("Error fetching books: ", error);
        const p = document.createElement('p');
        p.textContent = "Failed to load books.";
        bookContainer.innerHTML = "";
        bookContainer.appendChild(p);
        return;
    }

    if(!data || data.length === 0){
        bookContainer.innerHTML = "<p id=loading-message >No books to display.</p>";
        return;
    }

    bookContainer.innerHTML = "";

        data.forEach(book => {
                const card = document.createElement("div");
                card.className = "book-card";

                const title = document.createElement('h3');
                title.textContent = book.title ?? "";

                const authorP = document.createElement('p');
                const authorStrong = document.createElement('strong');
                authorStrong.textContent = 'Author:';
                const authorSpan = document.createElement('span');
                authorSpan.textContent = ` ${book.author ?? ''}`;
                authorP.appendChild(authorStrong);
                authorP.appendChild(authorSpan);

                const descP = document.createElement('p');
                descP.textContent = book.description ?? '';

                const pubP = document.createElement('p');
                pubP.textContent = `Published: ${book.p_date ?? ''}`;

                const qtyP = document.createElement('p');
                qtyP.textContent = `Quantity: ${book.available_copies ?? 0}`;

                const statusP = document.createElement('p');
                statusP.textContent = `Status: ${book.status ?? ''}`;

                const btn = document.createElement('button');
                btn.className = 'rent-btn';
                btn.disabled = (book.available_copies <= 0);
                btn.textContent = book.available_copies > 0 ? 'Borrow' : 'Not Available';

                card.append(title, authorP, descP, pubP, qtyP, statusP, btn);
                bookContainer.appendChild(card);

                btn.addEventListener('click', async () => {
                    const profile = await getCurrentUserProfile();
                    if (!profile) {
                        alert('❌ You must be logged in to borrow a book.');
                        return;
                    }

                    const { error: borrowError } = await borrowBook(book.id);

                    if (borrowError) {
                        alert('❌ Could not borrow book');
                        console.error('Borrow error:', borrowError);
                    } else {
                        alert(`✅ You borrowed "${book.title}"`);
                        loadBooks(); // refresh list so available_copies updates
                    }
                });
        });


}

loadBooks();