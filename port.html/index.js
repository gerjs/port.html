// Темна/світла тема (без змін)
const themeToggle = document.getElementById('themeToggle');
const body = document.body;
themeToggle.addEventListener('click', () => {
    body.classList.toggle('light-theme');
    const icon = themeToggle.querySelector('i');
    icon.classList.toggle('fa-moon');
    icon.classList.toggle('fa-sun');
    localStorage.setItem('theme', body.classList.contains('light-theme') ? 'light' : 'dark');
});

if (localStorage.getItem('theme') === 'light') {
    body.classList.add('light-theme');
    themeToggle.querySelector('i').classList.replace('fa-moon', 'fa-sun');
}

// Розширений список популярних книг (топи 2026 + класика + українська література) [web:18][web:16][web:19]
const sampleBooks = [
    { title: '1984', author: 'George Orwell', olid: 'OL45804W' },
    { title: 'To Kill a Mockingbird', author: 'Harper Lee', olid: 'OL27247370M' },
    { title: 'Pride and Prejudice', author: 'Jane Austen', olid: 'OL11711123M' },
    { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', olid: 'OL24355790M' },
    { title: 'Brave New World', author: 'Aldous Huxley', olid: 'OL35134W' },
    { title: 'The Catcher in the Rye', author: 'J.D. Salinger', olid: 'OL26935748M' },
    { title: 'Harry Potter and the Sorcerer\'s Stone', author: 'J.K. Rowling', olid: 'OL81589W' },
    { title: 'The Hobbit', author: 'J.R.R. Tolkien', olid: 'OL26417184M' },
    { title: 'The Alchemist', author: 'Paulo Coelho', olid: 'OL783441M' },
    { title: 'The Da Vinci Code', author: 'Dan Brown', olid: 'OL91104W' },
    { title: 'The Hunger Games', author: 'Suzanne Collins', olid: 'OL26480881M' },
    { title: 'Fahrenheit 451', author: 'Ray Bradbury', olid: 'OL55160W' },
    { title: 'Animal Farm', author: 'George Orwell', olid: 'OL26721552M' },
    { title: 'Jane Eyre', author: 'Charlotte Brontë', olid: 'OL24471538M' },
    { title: 'The Fellowship of the Ring', author: 'J.R.R. Tolkien', olid: 'OL26704186M' },
    { title: 'The Odyssey', author: 'Homer', olid: 'OL235301W' },
    { title: 'Лісова пісня', author: 'Леся Українка', olid: 'OL13509604W' }, // Українська класика
    { title: 'Тіні забутих предків', author: 'Михайло Коцюбинський', olid: 'OL23376023M' },
    { title: 'Кобзар', author: 'Тарас Шевченко', olid: 'OL23376024M' },
    { title: 'Great Black Hope', author: 'Rob Franklin', olid: 'OL999999M' }, // 2026 бестселер (placeholder ID)
    { title: 'Guatemalan Rhapsody', author: 'Jared Lemus', olid: 'OL999998M' },
    { title: 'The Viper: A Zig & Nola Novel', author: 'Brad Meltzer', olid: 'OL999997M' }
];

// Відображення книг (показуємо 12 за раз)
function displayBooks(books) {
    const container = document.getElementById('booksContainer');
    container.innerHTML = '';
    books.slice(0, 12).forEach((book, index) => {
        const card = document.createElement('div');
        card.className = 'book-card';
        card.style.animationDelay = `${index * 0.1}s`; // Анімація появи
        card.innerHTML = `
            <img class="book-cover" 
                 src="https://covers.openlibrary.org/b/olid/${book.olid}-L.jpg" 
                 alt="${book.title} by ${book.author}" 
                 loading="lazy" 
                 onerror="this.onerror=null; this.src='https://via.placeholder.com/280x400/667eea/ffffff?text=${encodeURIComponent(book.title.slice(0,20))}'">
            <div class="book-info">
                <h3 class="book-title">${book.title}</h3>
                <p class="book-author">${book.author}</p>
            </div>
            <button class="favorite" onclick="toggleFavorite(this, '${book.title}')">♥</button>
        `;
        container.appendChild(card);
    });
}

// Покращений пошук (до 12 книг)
async function searchBooks(query) {
    if (!query.trim()) {
        displayBooks(sampleBooks);
        return;
    }
    try {
        const response = await fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=12&fields=title,author_name,key`);
        const data = await response.json();
        const books = data.docs.map(doc => ({
            title: doc.title,
            author: doc.author_name ? doc.author_name.join(', ') : 'Unknown',
            olid: doc.key ? doc.key.split('/')[2] : 'unknown'
        })).filter(book => book.title && book.olid !== 'unknown');
        displayBooks(books.length ? books : sampleBooks);
    } catch (e) {
        console.error('Search error:', e);
        displayBooks(sampleBooks);
    }
}

// Улюблені з localStorage
function toggleFavorite(btn, title) {
    btn.textContent = btn.textContent === '♥' ? '💔' : '♥';
    btn.style.background = btn.textContent === '♥' ? 'rgba(255, 0, 0, 0.8)' : 'rgba(100,100,100,0.8)';
    
    let favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    if (btn.textContent === '💔') {
        favorites = favorites.filter(f => f !== title);
    } else {
        favorites.push(title);
    }
    localStorage.setItem('favorites', JSON.stringify(favorites));
}

// Елементи пошуку
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
searchBtn.addEventListener('click', () => searchBooks(searchInput.value));
searchInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') searchBooks(searchInput.value); });
searchInput.addEventListener('input', (e) => {
    if (e.target.value.length > 2) searchBooks(e.target.value);
});

// Початкове завантаження з анімацією
displayBooks(sampleBooks);
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.book-card').forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        setTimeout(() => {
            card.style.transition = 'all 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 100);
    });
});