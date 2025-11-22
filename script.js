// Elementos del DOM
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const resultsContainer = document.getElementById('resultsContainer');
const resultsCount = document.getElementById('resultsCount');
const loadingSpinner = document.getElementById('loadingSpinner');
const noResults = document.getElementById('noResults');

// URL base de la API de OpenLibrary
const API_BASE_URL = 'https://openlibrary.org';

// Event listeners
searchBtn.addEventListener('click', searchBooks);
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchBooks();
    }
});

// Función principal de búsqueda
async function searchBooks() {
    const query = searchInput.value.trim();
    
    if (query === '') {
        alert('Por favor, ingresa un término de búsqueda');
        return;
    }
    
    // Limpiar resultados anteriores
    resultsContainer.innerHTML = '';
    resultsCount.innerHTML = '';
    noResults.classList.add('d-none');
    
    // Mostrar spinner de carga
    loadingSpinner.classList.remove('d-none');
    
    try {
        // Llamada a la API de OpenLibrary
        const response = await fetch(`${API_BASE_URL}/search.json?q=${encodeURIComponent(query)}&limit=20`);
        
        if (!response.ok) {
            throw new Error('Error en la búsqueda');
        }
        
        const data = await response.json();
        
        // Ocultar spinner
        loadingSpinner.classList.add('d-none');
        
        if (data.docs && data.docs.length > 0) {
            displayResults(data.docs, data.numFound);
        } else {
            noResults.classList.remove('d-none');
        }
        
    } catch (error) {
        console.error('Error:', error);
        loadingSpinner.classList.add('d-none');
        alert('Hubo un error al buscar los libros. Por favor, intenta de nuevo.');
    }
}

// Función para mostrar los resultados
function displayResults(books, totalFound) {
    // Mostrar contador de resultados
    resultsCount.innerHTML = `
        <h4>Se encontraron <strong>${totalFound.toLocaleString()}</strong> resultados. Mostrando los primeros <strong>${books.length}</strong></h4>
    `;
    
    // Crear tarjetas para cada libro
    books.forEach(book => {
        const bookCard = createBookCard(book);
        resultsContainer.appendChild(bookCard);
    });
}

// Función para crear una tarjeta de libro
function createBookCard(book) {
    const col = document.createElement('div');
    col.className = 'col-md-6 col-lg-4 col-xl-3';
    
    // Extraer información del libro
    const title = book.title || 'Título no disponible';
    const author = book.author_name ? book.author_name.join(', ') : 'Autor desconocido';
    const firstPublishYear = book.first_publish_year || 'N/A';
    const coverId = book.cover_i;
    const isbn = book.isbn ? book.isbn[0] : null;
    const key = book.key;
    
    // URL de la portada
    const coverUrl = coverId 
        ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`
        : null;
    
    // Construir HTML de la tarjeta
    col.innerHTML = `
        <div class="card book-card">
            ${coverUrl 
                ? `<img src="${coverUrl}" class="book-cover" alt="${title}" onerror="this.onerror=null; this.parentElement.innerHTML='<div class=\\'book-cover-placeholder\\'><i class=\\'fas fa-book\\'></i></div>' + this.parentElement.innerHTML.replace(this.outerHTML, '');">`
                : `<div class="book-cover-placeholder"><i class="fas fa-book"></i></div>`
            }
            <div class="card-body">
                <h5 class="book-title" title="${title}">${title}</h5>
                <p class="book-author">
                    <i class="fas fa-user me-1"></i>
                    ${author}
                </p>
                <div class="book-info mb-2">
                    <span class="badge bg-primary">
                        <i class="fas fa-calendar me-1"></i>
                        ${firstPublishYear}
                    </span>
                </div>
                <a href="${API_BASE_URL}${key}" target="_blank" class="btn btn-sm btn-outline-primary w-100">
                    <i class="fas fa-external-link-alt me-1"></i>
                    Ver detalles
                </a>
            </div>
        </div>
    `;
    
    return col;
}

// Función para formatear autores
function formatAuthors(authors) {
    if (!authors || authors.length === 0) {
        return 'Autor desconocido';
    }
    
    if (authors.length > 2) {
        return `${authors.slice(0, 2).join(', ')} y otros`;
    }
    
    return authors.join(', ');
}
