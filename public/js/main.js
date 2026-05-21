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
// (assuming 1 product: Sink Splash Guard)
const MOCK_PRODUCTS = [
    { 
        _id: '1', 
        name: 'Luxury Suction Sink Water Blocking Plate Premium Splash Guard', 
        originalPrice: 1399, 
        price: 999, 
        category: 'Kitchen Essentials', 
        imageUrl: 'https://loto.pk/cdn/shop/files/b745eead736936e83018cd5fb4aa2ad7.jpg?v=1769508723', 
        rating: 4.9, 
        numReviews: 142 
    }
];

async function fetchProducts(limit = 4) {
    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 1500); // 1.5s timeout so UI never hangs
        const res = await fetch('/api/products', { signal: controller.signal });
        clearTimeout(timeoutId);
        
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

// Trending Dashboard showing ONLY ONE PRODUCT
async function loadTrendingProducts() {
    const grid = document.getElementById('trendingGrid');
    const products = await fetchProducts(1);
    
    if (products.length === 0) return;
    
    const p = products[0];
    const discount = p.originalPrice > p.price ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100) : 0;
    const badgeHtml = discount > 0 ? `<div class="card-badge">-${discount}%</div>` : '';
    const statHtml = `<div class="stat-pill"><i class="fas fa-fire text-warning"></i> Trending Now in Pakistan!</div>`;
    const stars = `<i class="fas fa-star"></i>`.repeat(Math.round(p.rating)) + ` <span class="ms-1">${p.numReviews || 'No'} reviews</span>`;
    const safeName = escapeHtml(p.name);
    const safeImageUrl = escapeHtml(p.imageUrl);
    const safeId = encodeURIComponent(String(p._id ?? ''));
    
    const html = `
        <div class="hero-tile w-100 mb-4" style="grid-column: span 12;">
            <div class="product-card d-flex flex-column flex-md-row" onclick="location.href='product.html?id=${safeId}'" style="height: auto;">
                ${badgeHtml}
                ${statHtml}
                <div class="img-wrapper w-100 w-md-50" style="height: 400px;">
                    <img src="${safeImageUrl}" alt="${safeName}" style="object-fit: contain; background: #fafafa;">
                </div>
                <div class="product-info p-4 d-flex flex-column justify-content-center w-100 w-md-50">
                    <span class="text-secondary fw-bold mb-2 text-uppercase letter-spacing-1">Kitchen Essential</span>
                    <h5 class="product-title display-6 fw-bold mb-3">${safeName}</h5>
                    <div class="product-reviews fs-5 mb-4">${stars}</div>
                    <p class="text-muted mb-4 fs-5">Keep your clothes and floor completely dry! Featuring powerful suction cups to aggressively grip to wet countertops.</p>
                    <div class="price-wrap mb-4">
                        ${p.originalPrice > p.price ? `<span class="original-price fs-4 text-muted">Rs.${p.originalPrice}</span>` : ''}
                        <span class="sale-price display-5 text-primary fw-bold">Rs.${p.price}</span>
                    </div>
                    <button class="btn btn-primary-custom btn-lg w-100 py-3 fs-5" onclick="event.stopPropagation(); location.href='product.html?id=${safeId}'">
                        <i class="fas fa-shopping-cart me-2"></i> View Details & Buy Now
                    </button>
                </div>
            </div>
        </div>
    `;
    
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
    { q: "Will the suction cups attach to any sink?", a: "The powerful suction cups securely grip onto smooth, flat surfaces like granite, marble, quartz, stainless steel, and sealed tile countertops." },
    { q: "Is the material safe for kitchens?", a: "Yes, it is entirely made of food-grade, premium TPR silicone which is completely non-toxic and odor-free." },
    { q: "Can I wash it in the dishwasher?", a: "Absolutely! The splash guard is dishwasher safe. You can also easily rinse it under warm water with dish soap." },
    { q: "What are the dimensions?", a: "It provides a wide coverage area, making it perfect for both single and double basin sinks to block maximum water splash." },
    { q: "Delivery time and shipping cost?", a: "Orders are delivered within 3-5 business days via TCS/Leopards. We offer FREE shipping on all orders." },
    { q: "Return & exchange policy", a: "You can return or exchange any defective item within 5 days of delivery." }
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
    { name: "Muhammad Yaseen", city: "Karachi", rating: 5, text: "Very useful product! My clothes don't get wet anymore when washing dishes." },
    { name: "Ahmad Raza", city: "Lahore", rating: 4, text: "Good product, the suction is very strong. Fast delivery!" },
    { name: "Usman Ali", city: "Islamabad", rating: 5, text: "Best sink guard. Much better than the plastic ones I used before. Value for money!" },
    { name: "Zainab B.", city: "Faisalabad", rating: 5, text: "The silicone is soft so it doesn't hurt when I lean against it. Truly a lifesaver in the kitchen." }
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
    const names = ['Ali', 'Ayesha', 'Umer', 'Sara', 'Fatima', 'Bilal'];
    const cities = ['Karachi', 'Lahore', 'Islamabad', 'Multan'];
    const products = ['Splash Guard', 'Luxury Splash Guard'];
    
    setInterval(() => {
        document.getElementById('popupName').innerText = names[Math.floor(Math.random() * names.length)];
        document.getElementById('popupCity').innerText = cities[Math.floor(Math.random() * cities.length)];
        document.getElementById('popupProduct').innerText = products[Math.floor(Math.random() * products.length)];
        // Reuse the single product image
        document.getElementById('popupImg').src = 'https://homehatchpk.com/cdn/shop/files/LuxurySuctionSinkWaterBlockingPlate.jpg?v=1768564651';
        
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
// Override Featured Product with Splash Guard
document.addEventListener("DOMContentLoaded", function() {
    const trendingGrid = document.getElementById('trendingGrid');
    if (trendingGrid) {
        trendingGrid.innerHTML = `
            <div class="featured-card">
                <div class="product-card">
                    <div class="discount-badge">-29%</div>
                    <img src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600&q=80" 
                         class="product-image" 
                         alt="Luxury Splash Guard">
                    <div class="product-info">
                        <span class="category">KITCHEN ESSENTIAL</span>
                        <h3 class="product-title">Luxury Suction Sink Water Blocking Plate Premium Splash Guard</h3>
                        <div class="rating">★★★★★ <span class="review-count">(142 reviews)</span></div>
                        <div class="price">
                            <span class="current-price">Rs.999</span>
                            <span class="old-price">Rs.1399</span>
                        </div>
                        <a href="product.html?id=splash-guard" class="btn btn-dark w-100">
                            <i class="fas fa-shopping-cart"></i> View Details & Buy Now
                        </a>
                    </div>
                </div>
            </div>
        `;
    }
});