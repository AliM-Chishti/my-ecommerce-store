// main.js - Core UI Logic for home FURNITURE STUDIO

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('countdownTimer')) initCountdown();
    if (document.getElementById('trendingGrid')) loadTrendingProducts();
    if (document.getElementById('shopGrid')) loadShopProducts();
    if (document.getElementById('faqAccordion')) loadFAQs();
    if (document.getElementById('reviewsGrid')) loadReviews();
    if (document.getElementById('salesPopup')) initSalesPopup();
    updateCartBadge();
});

function escapeHtml(value) {
    return String(value ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}

function updateCartBadge() {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const badge = document.getElementById('cartBadgeCount');
    if (badge) badge.innerText = cart.length;
    const badgeLg = document.getElementById('cartBadgeCountLg');
    if (badgeLg) badgeLg.innerText = cart.length;
}

// Mock/API Data Base structure for now to prove functionality 
// (assuming 1 product or a few variations of the Clogs)
const MOCK_PRODUCTS = [
    { _id: '1', name: 'Monster Clogs X', originalPrice: 3998, price: 1890, category: 'Clogs', imageUrl: 'https://picsum.photos/seed/clog1/400/400', rating: 4.8, numReviews: 8 },
    { _id: '2', name: 'Valor Clogs', originalPrice: 4200, price: 2100, category: 'Clogs', imageUrl: 'https://picsum.photos/seed/clog2/400/400', rating: 5.0, numReviews: 12 },
    { _id: '3', name: 'Thunder Slides', originalPrice: 2000, price: 999, category: 'Slippers', imageUrl: 'https://picsum.photos/seed/slip1/400/400', rating: 4.5, numReviews: 4 },
    { _id: '4', name: 'Premium Clogs Pro', originalPrice: 5000, price: 2500, category: 'Clogs', imageUrl: 'https://picsum.photos/seed/clog4/400/400', rating: 4.9, numReviews: 23 },
    { _id: '5', name: 'Comfort Slide Max', originalPrice: 1500, price: 850, category: 'Slippers', imageUrl: 'https://picsum.photos/seed/slip2/400/400', rating: 4.2, numReviews: 7 }
];

async function fetchProducts(limit = 4) {
    try {
        const res = await fetch('/api/products');
        if (!res.ok) throw new Error('API failed');
        const data = await res.json();
        return data.length ? data.slice(0, limit) : [...MOCK_PRODUCTS].sort(() => 0.5 - Math.random()).slice(0, limit);
    } catch {
        return [...MOCK_PRODUCTS].sort(() => 0.5 - Math.random()).slice(0, limit);
    }
}

// Render Helper
function createProductCard(p, colClass='col-lg-3 col-md-4 col-sm-6 mb-4') {
    const discount = p.originalPrice > p.price ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100) : 0;
    const badgeHtml = discount > 0 ? `<div class="card-badge">-${discount}%</div>` : '';
    const stars = `<i class="fas fa-star"></i>`.repeat(Math.round(p.rating)) + ` <span class="ms-1">${p.numReviews || 'No'} reviews</span>`;
    const safeName = escapeHtml(p.name);
    const safeImageUrl = escapeHtml(p.imageUrl);
    const safeId = encodeURIComponent(String(p._id ?? ''));
    
    return `
        <div class="${colClass}">
            <div class="product-card" onclick="location.href='product.html?id=${safeId}'">
                ${badgeHtml}
                <div class="img-wrapper">
                    <img src="${safeImageUrl}" alt="${safeName}">
                </div>
                <div class="product-info">
                    <h5 class="product-title">${safeName}</h5>
                    <div class="product-reviews">${stars}</div>
                    <div class="price-wrap">
                        ${p.originalPrice > p.price ? `<span class="original-price">Rs.${p.originalPrice}</span>` : ''}
                        <span class="sale-price">Rs.${p.price}</span>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Trending Dashboard
async function loadTrendingProducts() {
    const grid = document.getElementById('trendingGrid');
    const products = await fetchProducts(6); // 1 hero + 5 standard tiles for perfect grid fit
    
    let html = '';
    products.forEach((p, idx) => {
        const isHero = idx === 0;
        const discount = p.originalPrice > p.price ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100) : 0;
        const badgeHtml = discount > 0 ? `<div class="card-badge">-${discount}%</div>` : '';
        const statHtml = `<div class="stat-pill"><i class="fas ${isHero ? 'fa-fire text-warning' : 'fa-chart-line text-success'}"></i> ${Math.floor(Math.random()*50)+10} sold today</div>`;
        const stars = `<i class="fas fa-star"></i>`.repeat(Math.round(p.rating)) + ` <span class="ms-1">${p.numReviews || 'No'} reviews</span>`;
        const safeName = escapeHtml(p.name);
        const safeImageUrl = escapeHtml(p.imageUrl);
        const safeId = encodeURIComponent(String(p._id ?? ''));
        
        const cardClass = isHero ? 'hero-tile' : 'std-tile';
        
        html += `
            <div class="${cardClass}">
                <div class="product-card" onclick="location.href='product.html?id=${safeId}'">
                    ${badgeHtml}
                    ${statHtml}
                    <div class="img-wrapper">
                        <img src="${safeImageUrl}" alt="${safeName}">
                    </div>
                    <div class="product-info ${isHero ? 'p-4' : 'p-3'}">
                        <h5 class="product-title ${isHero ? 'fs-3 mb-2' : ''}">${safeName}</h5>
                        <div class="product-reviews ${isHero ? 'fs-6' : ''}">${stars}</div>
                        <div class="price-wrap">
                            ${p.originalPrice > p.price ? `<span class="original-price">Rs.${p.originalPrice}</span>` : ''}
                            <span class="sale-price ${isHero ? 'fs-1 text-primary' : ''}">Rs.${p.price}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    
    grid.innerHTML = html;
}

// Full Shop Listing
async function loadShopProducts() {
    const grid = document.getElementById('shopGrid');
    if (!grid) return;
    
    // Fetch a large number of products for the shop page
    const products = await fetchProducts(24); 
    grid.innerHTML = products.map(p => createProductCard(p, 'col-lg-3 col-md-4 col-sm-6 mb-4')).join('');
}


// FAQ Section
const fAQs = [
    { q: "Product quality", a: "We use premium EVA material to ensure maximum comfort and durability." },
    { q: "Free shipping policy", a: "Enjoy free shipping on all orders above Rs. 1000 nationwide." },
    { q: "Size selection guide", a: "Our sizes run true to standard US sizing. Refer to the size chart on the product page." },
    { q: "Return & exchange policy", a: "You can return or exchange any unworn item within 5 days of delivery." },
    { q: "Delivery time", a: "Orders are typically delivered within 3-5 business days via TCS/Leopards." },
    { q: "International shipping", a: "Currently, we only ship within Pakistan." },
    { q: "Order tracking", a: "You can track your order using the Tracker ID sent via SMS in our Order Tracking section." },
    { q: "Eco-friendly materials", a: "Our packaging and some material blends are designed to minimize environmental impact." }
];

function loadFAQs() {
    const accordion = document.getElementById('faqAccordion');
    accordion.innerHTML = fAQs.map((faq, i) => `
        <div class="accordion-item">
            <h2 class="accordion-header" id="faqH${i}">
                <button class="accordion-button ${i===0?'':'collapsed'}" type="button" data-bs-toggle="collapse" data-bs-target="#faqC${i}">
                    ${escapeHtml(faq.q)}
                </button>
            </h2>
            <div id="faqC${i}" class="accordion-collapse collapse ${i===0?'show':''}" data-bs-parent="#faqAccordion">
                <div class="accordion-body text-muted">${escapeHtml(faq.a)}</div>
            </div>
        </div>
    `).join('');
}

// Customer Reviews Section
const mockReviews = [
    { name: "Muhammad Yaseen", city: "Karachi", rating: 5, text: "Very comfortable and premium quality. Using it daily." },
    { name: "Ahmad Raza", city: "Lahore", rating: 4, text: "Good product, delivery took 1 day extra but satisfied." },
    { name: "Usman Ali", city: "Islamabad", rating: 5, text: "Best clogs in this price range. Value for money!" },
    { name: "Zainab B.", city: "Faisalabad", rating: 5, text: "So soft! Got it for my husband and he loved it." }
];

function loadReviews() {
    const grid = document.getElementById('reviewsGrid');
    grid.innerHTML = mockReviews.map(r => `
        <div class="p-3">
            <div class="card border-0 shadow-sm rounded-4 h-100 p-4" style="min-width: 300px;">
                <div class="d-flex align-items-center mb-3">
                    <div class="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold" style="width:50px; height:50px; font-size:1.2rem;">
                        ${escapeHtml(r.name.charAt(0))}
                    </div>
                    <div class="ms-3">
                        <h6 class="mb-0 fw-bold">${escapeHtml(r.name)}</h6>
                        <small class="text-muted"><i class="fas fa-map-marker-alt me-1"></i>${escapeHtml(r.city)}</small>
                    </div>
                </div>
                <div class="text-warning mb-2">${'<i class="fas fa-star"></i>'.repeat(r.rating)}</div>
                <p class="text-muted small mb-0">"${escapeHtml(r.text)}"</p>
                <div class="mt-3 text-end"><span class="badge bg-light text-success"><i class="fas fa-check-circle me-1"></i>Verified Buyer</span></div>
            </div>
        </div>
    `).join('');
}

// Sales Popup
function initSalesPopup() {
    const popup = document.getElementById('salesPopup');
    const names = ['Ali', 'Hamza', 'Umer', 'Sara', 'Ayesha', 'Bilal'];
    const cities = ['Karachi', 'Lahore', 'Islamabad', 'Multan'];
    const products = ['Monster Clogs', 'Thunder Slides', 'Valor Clogs'];
    
    setInterval(() => {
        document.getElementById('popupName').innerText = names[Math.floor(Math.random() * names.length)];
        document.getElementById('popupCity').innerText = cities[Math.floor(Math.random() * cities.length)];
        document.getElementById('popupProduct').innerText = products[Math.floor(Math.random() * products.length)];
        document.getElementById('popupImg').src = 'https://picsum.photos/100/100?random=' + Math.random();
        
        popup.classList.add('show');
        setTimeout(() => popup.classList.remove('show'), 5000);
    }, 15000); // 15 seconds logic
}

// Countdown Timer
function initCountdown() {
    const endDate = new Date().getTime() + (2 * 24 * 60 * 60 * 1000) + (10 * 60 * 60 * 1000);
    
    setInterval(() => {
        const now = new Date().getTime();
        const distance = endDate - now;
        
        if (distance < 0) return;
        
        document.getElementById('days').innerText = String(Math.floor(distance / (1000 * 60 * 60 * 24))).padStart(2, '0');
        document.getElementById('hours').innerText = String(Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))).padStart(2, '0');
        document.getElementById('minutes').innerText = String(Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60))).padStart(2, '0');
        document.getElementById('seconds').innerText = String(Math.floor((distance % (1000)) / 1000)).padStart(2, '0');
    }, 1000);
}
