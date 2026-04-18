// main.js - Versión con API Key directa (sin .env)

const API_KEY = "03a7cf6456954414b80f3bd23d212191";   // ←←← CAMBIA ESTO con tu clave real de NewsAPI.org

const BASE_URL = 'https://newsapi.org/v2/top-headlines';
const COUNTRY = 'us';        // Cambia a 'es' si quieres noticias en español
const PAGE_SIZE = 20;
const DEFAULT_IMAGE = 'https://picsum.photos/id/1015/640/360';

let currentArticles = [];

function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function renderCards(articles) {
    const container = document.getElementById('news-container');
    container.innerHTML = '';

    if (articles.length === 0) {
        container.innerHTML = `<div class="col-12 text-center py-5"><h5>No se encontraron noticias</h5></div>`;
        return;
    }

    articles.forEach(article => {
        const cardHTML = `
        <div class="col">
            <div class="card h-100">
                <img src="${article.urlToImage || DEFAULT_IMAGE}" 
                     class="card-img-top" 
                     alt="${article.title}"
                     onerror="this.src='${DEFAULT_IMAGE}'">
                
                <div class="card-body d-flex flex-column">
                    <div class="d-flex justify-content-between mb-2">
                        <span class="badge bg-warning text-dark">
                            ${article.category === 'technology' ? '🔧 Tecnología' : '🧪 Ciencia'}
                        </span>
                        <small class="text-light-50">${formatDate(article.publishedAt)}</small>
                    </div>
                    
                    <h5 class="card-title fw-bold">${article.title}</h5>
                    <p class="card-text text-light-50 flex-grow-1">
                        ${article.description ? article.description.substring(0, 130) + '...' : 'Sin descripción disponible.'}
                    </p>
                    
                    <div class="text-light-50 small mb-3">
                        <i class="fa-solid fa-newspaper"></i> ${article.source.name}
                    </div>
                    
                    <a href="${article.url}" target="_blank" class="btn btn-warning mt-auto">
                        Leer completo <i class="fa-solid fa-external-link-alt ms-2"></i>
                    </a>
                </div>
            </div>
        </div>`;

        container.innerHTML += cardHTML;
    });
}

async function fetchCategory(category) {
    if (!API_KEY || API_KEY === "PON_TU_API_KEY_AQUI") {
        alert('❌ Por favor, reemplaza "PON_TU_API_KEY_AQUI" con tu clave real de NewsAPI.org en main.js');
        return [];
    }

    const url = `${BASE_URL}?category=${category}&country=${COUNTRY}&pageSize=${PAGE_SIZE}&apiKey=${API_KEY}`;

    try {
        const res = await fetch(url);
        if (!res.ok) throw new Error('Error en NewsAPI');
        const data = await res.json();
        
        return data.articles.map(article => ({
            ...article,
            category: category
        }));
    } catch (err) {
        console.error(err);
        alert('Error al cargar las noticias. Verifica tu API Key.');
        return [];
    }
}

async function loadTechnologyNews() {
    document.getElementById('empty-state').classList.remove('d-none');
    const articles = await fetchCategory('technology');
    currentArticles = articles;
    renderCards(articles);
    document.getElementById('empty-state').classList.add('d-none');
}

async function loadScienceNews() {
    document.getElementById('empty-state').classList.remove('d-none');
    const articles = await fetchCategory('science');
    currentArticles = articles;
    renderCards(articles);
    document.getElementById('empty-state').classList.add('d-none');
}

async function getTop10() {
    if (!API_KEY || API_KEY === "PON_TU_API_KEY_AQUI") {
        alert('❌ Configura tu API Key en main.js primero');
        return [];
    }

    const [tech, science] = await Promise.all([
        fetchCategory('technology'),
        fetchCategory('science')
    ]);

    let combined = [...tech, ...science];
    combined.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
    return combined.slice(0, 10);
}

async function downloadTop10() {
    const top10 = await getTop10();
    if (top10.length === 0) return;

    let content = `TOP 10 NOTICIAS DE TECNOLOGÍA Y CIENCIA\n`;
    content += `══════════════════════════════════════════════\n`;
    content += `Generado: ${new Date().toLocaleString('es-ES')}\n\n`;

    top10.forEach((article, i) => {
        const fecha = new Date(article.publishedAt).toLocaleDateString('es-ES', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        });

        const contexto = article.description || `${article.title} - Noticia reciente publicada por ${article.source.name}.`;

        const relevantes = `Esta noticia destaca en el ámbito de ${article.category === 'technology' ? 'tecnología' : 'ciencia'}. 
Publicada el ${fecha} por ${article.source.name}. 
Enlace directo: ${article.url}`;

        content += `${i + 1}. ${article.title}\n\n`;
        content += `CONTEXTO:\n${contexto}\n\n`;
        content += `CARACTERÍSTICAS RELEVANTES:\n${relevantes}\n\n`;
        content += `────────────────────────────────────────────\n\n`;
    });

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Top10_Tech_Science_${new Date().toISOString().slice(0,10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    // Toast de confirmación
    const toast = new bootstrap.Toast(document.getElementById('download-toast'));
    document.getElementById('toast-message').textContent = '¡Top 10 descargado exitosamente!';
    toast.show();
}

// Inicialización automática
window.onload = () => {
    console.log('%c✅ Página cargada - Recuerda poner tu API Key en main.js', 'color: #ffc107; font-weight: bold');
    loadTechnologyNews();   // Carga inicial de Tecnología
};