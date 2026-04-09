// js.js - To'liq va mukammal JavaScript fayli

/* ============================================
   GLOBAL FUNCTIONS & VARIABLES
   ============================================ */

// Savat funksiyalari
function getCart() {
    return JSON.parse(localStorage.getItem('watchCart') || '[]');
}

function saveCart(cart) {
    localStorage.setItem('watchCart', JSON.stringify(cart));
    updateCartCount();
    updateCartTotals();
}

function addToCart(product) {
    let cart = getCart();
    let existing = cart.find(item => item.id === product.id);
    
    if (existing) {
        existing.quantity = (existing.quantity || 1) + 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    
    saveCart(cart);
    showToast(`${product.name} savatga qo'shildi! ✅`);
    return true;
}

function removeFromCart(index) {
    let cart = getCart();
    cart.splice(index, 1);
    saveCart(cart);
    showToast('Mahsulot savatdan o\'chirildi! 🗑️');
    if (typeof renderCart === 'function') renderCart();
}

function updateQuantity(index, change) {
    let cart = getCart();
    if (cart[index]) {
        let newQty = (cart[index].quantity || 1) + change;
        if (newQty < 1) newQty = 1;
        if (newQty > 99) newQty = 99;
        cart[index].quantity = newQty;
        saveCart(cart);
        if (typeof renderCart === 'function') renderCart();
    }
}

function clearCart() {
    if (confirm('Savatingizni butunlay tozalamoqchimisiz?')) {
        localStorage.setItem('watchCart', '[]');
        updateCartCount();
        showToast('Savat tozalandi! 🧹');
        if (typeof renderCart === 'function') renderCart();
    }
}

function updateCartCount() {
    let cart = getCart();
    let count = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
    let cartCountElems = document.querySelectorAll('#cartCount');
    cartCountElems.forEach(elem => {
        if (elem) elem.innerText = count;
    });
}

function updateCartTotals() {
    let cart = getCart();
    let totalItems = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
    let totalPrice = cart.reduce((sum, item) => sum + ((item.price || 0) * (item.quantity || 1)), 0);
    
    let totalItemsElem = document.getElementById('totalItemsCount');
    let totalPriceElem = document.getElementById('totalPrice');
    
    if (totalItemsElem) totalItemsElem.innerText = totalItems;
    if (totalPriceElem) totalPriceElem.innerText = '$' + totalPrice.toLocaleString();
    
    return { totalItems, totalPrice };
}

// Checkout funksiyasi
function checkout() {
    let cart = getCart();
    if (cart.length === 0) {
        showToast('Savatingiz bo\'sh! Avval mahsulot qo\'shing ⚠️', 'error');
        return false;
    }
    
    let orderNum = Math.floor(Math.random() * 900000) + 100000;
    let orderDate = new Date().toLocaleString('uz-UZ');
    
    let order = {
        orderNumber: orderNum,
        date: orderDate,
        items: cart,
        total: cart.reduce((sum, item) => sum + ((item.price || 0) * (item.quantity || 1)), 0)
    };
    
    // Buyurtmalarni saqlash
    let orders = JSON.parse(localStorage.getItem('watchOrders') || '[]');
    orders.push(order);
    localStorage.setItem('watchOrders', JSON.stringify(orders));
    
    // Savatni tozalash
    localStorage.setItem('watchCart', '[]');
    updateCartCount();
    
    showToast(`Buyurtma qabul qilindi! №${orderNum} 📦`, 'success');
    
    // Modal ko'rsatish
    let orderModal = document.getElementById('orderModal');
    if (orderModal) {
        document.getElementById('orderNumber').innerText = orderNum;
        new bootstrap.Modal(orderModal).show();
    }
    
    if (typeof renderCart === 'function') renderCart();
    return true;
}

// Toast notification
function showToast(message, type = 'success') {
    let toast = document.createElement('div');
    toast.className = 'toast-notification';
    
    let icon = type === 'success' ? '✅' : '⚠️';
    if (type === 'error') icon = '❌';
    if (type === 'info') icon = 'ℹ️';
    
    toast.innerHTML = `${icon} ${message}`;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 2500);
}

// Mahsulot detallarini ko'rsatish
function showProductDetail(product) {
    if (!product) return;
    
    let modal = document.getElementById('productModal');
    if (!modal) return;
    
    document.getElementById('modalTitle').innerHTML = `<i class="fas fa-info-circle me-2" style="color:#ffd700"></i>${product.name}`;
    document.getElementById('modalImg').src = product.img || 'https://via.placeholder.com/400x300?text=Watch';
    document.getElementById('modalProductName').innerText = product.name;
    document.getElementById('modalPrice').innerHTML = `$${(product.price || 0).toLocaleString()}`;
    document.getElementById('modalDescription').innerText = product.description || `${product.name} - sifatli va zamonaviy soat.`;
    
    let specsHtml = '';
    let specs = product.specs || ['Mexanizm: Avtomatik', 'Kafolat: 2 yil', 'Original mahsulot'];
    specs.forEach(spec => {
        specsHtml += `<li><i class="fas fa-check-circle me-2" style="color:#ffd700"></i>${spec}</li>`;
    });
    document.getElementById('modalSpecs').innerHTML = specsHtml;
    
    // Modalga mahsulot ma'lumotlarini saqlash
    modal.setAttribute('data-current-product', JSON.stringify(product));
    
    let modalInstance = new bootstrap.Modal(modal);
    modalInstance.show();
}

// Modal orqali savatga qo'shish
document.addEventListener('DOMContentLoaded', function() {
    let modalAddBtn = document.getElementById('modalAddToCart');
    if (modalAddBtn) {
        modalAddBtn.addEventListener('click', function() {
            let modal = document.getElementById('productModal');
            let productData = modal?.getAttribute('data-current-product');
            if (productData) {
                let product = JSON.parse(productData);
                addToCart(product);
                bootstrap.Modal.getInstance(modal)?.hide();
            }
        });
    }
});

/* ============================================
   FILTER FUNCTIONS
   ============================================ */

function filterProducts(products, filterValue, filterKey = 'category') {
    if (filterValue === 'all') return products;
    return products.filter(p => p[filterKey] === filterValue);
}

function setupFilters(products, renderFunction) {
    let filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            let filterValue = this.getAttribute('data-filter');
            let filtered = filterProducts(products, filterValue);
            if (typeof renderFunction === 'function') {
                renderFunction(filtered);
            }
        });
    });
}

/* ============================================
   ANIMATION & SCROLL EFFECTS
   ============================================ */

// Navbar scroll effekti
function initNavbarScroll() {
    window.addEventListener('scroll', function() {
        let navbar = document.querySelector('.navbar');
        if (navbar) {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        }
    });
}

// AOS (Animate On Scroll) - qo'lda animatsiya
function initScrollAnimations() {
    const animatedElements = document.querySelectorAll('[data-aos]');
    if (animatedElements.length === 0) return;
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('aos-animate');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
    
    animatedElements.forEach(el => observer.observe(el));
}

// Tugmalarga pulse animatsiyasi
function initButtonAnimations() {
    let buttons = document.querySelectorAll('.btn, .btn-add-cart, .btn-smart, .btn-mech');
    buttons.forEach(btn => {
        btn.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-3px)';
        });
        btn.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
}

/* ============================================
   COUNTDOWN TIMER
   ============================================ */

function startCountdown(targetDate = null) {
    let target;
    if (targetDate) {
        target = new Date(targetDate);
    } else {
        target = new Date();
        target.setHours(23, 59, 59, 999);
    }
    
    function updateCountdown() {
        let now = new Date();
        let diff = target - now;
        
        if (diff <= 0) {
            let elements = ['days', 'hours', 'minutes', 'seconds'];
            elements.forEach(id => {
                let el = document.getElementById(id);
                if (el) el.innerText = '00';
            });
            return;
        }
        
        let days = Math.floor(diff / (1000 * 60 * 60 * 24));
        let hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        let minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        let seconds = Math.floor((diff % (1000 * 60)) / 1000);
        
        let dayElem = document.getElementById('days');
        let hourElem = document.getElementById('hours');
        let minuteElem = document.getElementById('minutes');
        let secondElem = document.getElementById('seconds');
        
        if (dayElem) dayElem.innerText = String(days).padStart(2, '0');
        if (hourElem) hourElem.innerText = String(hours).padStart(2, '0');
        if (minuteElem) minuteElem.innerText = String(minutes).padStart(2, '0');
        if (secondElem) secondElem.innerText = String(seconds).padStart(2, '0');
    }
    
    updateCountdown();
    setInterval(updateCountdown, 1000);
}

/* ============================================
   ADMIN FUNCTIONS
   ============================================ */

function adminLogin() {
    let user = document.getElementById('adminUser')?.value;
    let pass = document.getElementById('adminPass')?.value;
    
    if (pass === 'admin123') {
        localStorage.setItem('isAdminLoggedIn', 'true');
        document.getElementById('loginSection').style.display = 'none';
        document.getElementById('panelSection').style.display = 'block';
        if (typeof loadProductsList === 'function') loadProductsList();
        showToast('Admin panelga xush kelibsiz! 👑');
    } else {
        showToast('Parol xato! Parol: admin123', 'error');
    }
}

function adminLogout() {
    localStorage.removeItem('isAdminLoggedIn');
    location.reload();
}

function addProduct() {
    let name = document.getElementById('prodName')?.value;
    let category = document.getElementById('prodCategory')?.value;
    let price = parseFloat(document.getElementById('prodPrice')?.value);
    let image = document.getElementById('prodImage')?.value;
    let desc = document.getElementById('prodDesc')?.value;
    let specsText = document.getElementById('prodSpecs')?.value;
    
    if (!name || !price || !image) {
        showToast('Iltimos, nom, narx va rasm URL manzilini to\'ldiring!', 'error');
        return;
    }
    
    let specs = specsText ? specsText.split('\n').filter(s => s.trim()) : ['Mexanizm: Avtomatik', 'Kafolat: 2 yil'];
    let products = JSON.parse(localStorage.getItem('customProducts') || '[]');
    let newProduct = {
        id: Date.now(),
        name: name,
        category: category,
        price: price,
        img: image,
        description: desc || `${name} - sifatli va zamonaviy soat.`,
        specs: specs
    };
    
    products.push(newProduct);
    localStorage.setItem('customProducts', JSON.stringify(products));
    
    // Formani tozalash
    if (document.getElementById('prodName')) document.getElementById('prodName').value = '';
    if (document.getElementById('prodPrice')) document.getElementById('prodPrice').value = '';
    if (document.getElementById('prodImage')) document.getElementById('prodImage').value = '';
    if (document.getElementById('prodDesc')) document.getElementById('prodDesc').value = '';
    if (document.getElementById('prodSpecs')) document.getElementById('prodSpecs').value = '';
    
    showToast(`✅ "${name}" muvaffaqiyatli qo'shildi!`);
    if (typeof loadProductsList === 'function') loadProductsList();
}

function importFromUrl() {
    let url = document.getElementById('urlImage')?.value;
    let name = document.getElementById('urlName')?.value;
    let price = parseFloat(document.getElementById('urlPrice')?.value);
    
    if (!url) {
        showToast('Iltimos, rasm URL manzilini kiriting!', 'error');
        return;
    }
    if (!name) {
        showToast('Iltimos, soat nomini kiriting!', 'error');
        return;
    }
    if (!price || isNaN(price)) {
        showToast('Iltimos, narxni kiriting!', 'error');
        return;
    }
    
    let products = JSON.parse(localStorage.getItem('customProducts') || '[]');
    let newProduct = {
        id: Date.now(),
        name: name,
        category: 'Import',
        price: price,
        img: url,
        description: `URL orqali qo'shilgan soat: ${name}`,
        specs: ['URL manzilidan import qilingan', 'Sifatli rasm', 'Cheklangan taklif']
    };
    
    products.push(newProduct);
    localStorage.setItem('customProducts', JSON.stringify(products));
    
    if (document.getElementById('urlImage')) document.getElementById('urlImage').value = '';
    if (document.getElementById('urlName')) document.getElementById('urlName').value = '';
    if (document.getElementById('urlPrice')) document.getElementById('urlPrice').value = '';
    
    showToast(`✅ "${name}" URL orqali qo'shildi!`);
    if (typeof loadProductsList === 'function') loadProductsList();
}

function deleteProduct(index) {
    if (confirm('Ushbu soatni o\'chirmoqchimisiz?')) {
        let products = JSON.parse(localStorage.getItem('customProducts') || '[]');
        products.splice(index, 1);
        localStorage.setItem('customProducts', JSON.stringify(products));
        if (typeof loadProductsList === 'function') loadProductsList();
        showToast('Mahsulot o\'chirildi! 🗑️');
    }
}

function loadProductsList() {
    let products = JSON.parse(localStorage.getItem('customProducts') || '[]');
    let tbody = document.getElementById('productsList');
    if (!tbody) return;
    
    if (products.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">Hozircha qo\'shilgan mahsulot yo\'q</td></tr>';
        return;
    }
    
    tbody.innerHTML = '';
    products.forEach((prod, index) => {
        let row = tbody.insertRow();
        row.innerHTML = `
            <td><img src="${prod.img}" onerror="this.src='https://via.placeholder.com/50?text=No+Image'" alt="" style="width:50px;height:50px;object-fit:cover;border-radius:8px;"></td>
            <td><strong>${prod.name}</strong></td>
            <td><span class="badge-category">${prod.category}</span></td>
            <td class="text-warning">$${prod.price.toLocaleString()}</td>
            <td><button class="btn-danger-custom" onclick="deleteProduct(${index})" style="background:#ff4444;color:white;border:none;padding:5px 12px;border-radius:8px;cursor:pointer;"><i class="fas fa-trash"></i> O'chirish</button></td>
        `;
    });
}

/* ============================================
   IMAGE PREVIEW FUNCTIONS
   ============================================ */

function initImagePreview(inputId, previewId) {
    let input = document.getElementById(inputId);
    let preview = document.getElementById(previewId);
    if (input && preview) {
        input.addEventListener('input', function() {
            if (this.value) {
                preview.src = this.value;
                preview.style.display = 'block';
            } else {
                preview.style.display = 'none';
            }
        });
    }
}

/* ============================================
   CART PAGE RENDER FUNCTION
   ============================================ */

function renderCartPage() {
    let container = document.getElementById('cartItemsContainer');
    if (!container) return;
    
    let cart = getCart();
    
    if (cart.length === 0) {
        container.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart"></i>
                <h3 class="mb-3">Savatingiz bo'sh</h3>
                <p class="text-muted mb-4">Hozircha hech qanday mahsulot qo'shilmagan</p>
                <a href="index.html" class="shop-now-btn" style="background:linear-gradient(135deg,#ffd700,#ffb347);color:#000;padding:12px 35px;border-radius:50px;text-decoration:none;font-weight:700;"><i class="fas fa-store me-2"></i>Xarid qilishni boshlash</a>
            </div>
        `;
        updateCartCount();
        return;
    }
    
    let html = '';
    cart.forEach((item, index) => {
        let itemTotal = (item.price || 0) * (item.quantity || 1);
        html += `
            <div class="cart-item">
                <div class="row align-items-center">
                    <div class="col-md-2 col-4">
                        <img src="${item.img}" onerror="this.src='https://via.placeholder.com/100?text=Watch'" alt="${item.name}">
                    </div>
                    <div class="col-md-4 col-8">
                        <h5 class="mb-1">${item.name}</h5>
                        <p class="text-muted small mb-0">Mahsulot kodi: #${item.id}</p>
                        <p class="text-warning mb-0 mt-1">$${(item.price || 0).toLocaleString()} / dona</p>
                    </div>
                    <div class="col-md-3 col-6 mt-3 mt-md-0">
                        <div class="d-flex align-items-center">
                            <button class="quantity-btn" onclick="updateQuantity(${index}, -1)">−</button>
                            <input type="text" class="quantity-input" value="${item.quantity || 1}" readonly>
                            <button class="quantity-btn" onclick="updateQuantity(${index}, 1)">+</button>
                        </div>
                    </div>
                    <div class="col-md-2 col-6 mt-3 mt-md-0">
                        <h5 class="text-warning mb-0">$${itemTotal.toLocaleString()}</h5>
                    </div>
                    <div class="col-md-1 col-12 mt-3 mt-md-0 text-end">
                        <button class="remove-btn" onclick="removeFromCart(${index})"><i class="fas fa-trash me-1"></i> O'chirish</button>
                    </div>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
    updateCartTotals();
    updateCartCount();
}

/* ============================================
   SUGGESTIONS / RECOMMENDATIONS
   ============================================ */

const defaultSuggestions = [
    { id: 201, name: "Rolex Submariner", price: 12500, img: "https://i.ytimg.com/vi/Xo9ZabYdCFQ/maxresdefault.jpg" },
    { id: 202, name: "Apple Watch Ultra", price: 799, img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500" },
    { id: 203, name: "Omega Seamaster", price: 5800, img: "https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=500" },
    { id: 204, name: "Samsung Galaxy Watch", price: 499, img: "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=500" }
];

function renderSuggestions(containerId, suggestions = defaultSuggestions) {
    let container = document.getElementById(containerId);
    if (!container) return;
    
    let html = '';
    suggestions.forEach(product => {
        html += `
            <div class="col-md-3 col-6 mb-3">
                <div class="suggestion-card" style="background:rgba(26,26,46,0.8);border-radius:15px;overflow:hidden;transition:all0.3s;border:1px solid rgba(255,215,0,0.1);">
                    <img src="${product.img}" onerror="this.src='https://via.placeholder.com/300x150?text=Watch'" alt="${product.name}" style="height:150px;object-fit:cover;width:100%;">
                    <div class="p-3">
                        <h6 class="text-white mb-1">${product.name}</h6>
                        <div class="suggestion-price" style="color:#ffd700;font-weight:700;">$${product.price.toLocaleString()}</div>
                        <button class="btn-add-cart w-100 mt-2" style="padding:8px;font-size:0.85rem;background:linear-gradient(135deg,#ffd700,#ffb347);border:none;border-radius:50px;font-weight:600;" onclick="addToCart(${JSON.stringify(product).replace(/"/g, '&quot;')})"><i class="fas fa-cart-plus me-1"></i>Qo'shish</button>
                    </div>
                </div>
            </div>
        `;
    });
    container.innerHTML = html;
}

/* ============================================
   PAGE INITIALIZATION
   ============================================ */

document.addEventListener('DOMContentLoaded', function() {
    // Navbar scroll effekti
    initNavbarScroll();
    
    // Scroll animatsiyalari
    initScrollAnimations();
    
    // Tugma animatsiyalari
    initButtonAnimations();
    
    // Rasm preview (admin panel uchun)
    initImagePreview('prodImage', 'imagePreview');
    initImagePreview('urlImage', 'urlPreview');
    
    // Savat sonini yangilash
    updateCartCount();
    
    // Admin login tekshiruvi
    if (localStorage.getItem('isAdminLoggedIn') === 'true') {
        let loginSection = document.getElementById('loginSection');
        let panelSection = document.getElementById('panelSection');
        if (loginSection) loginSection.style.display = 'none';
        if (panelSection) panelSection.style.display = 'block';
        if (typeof loadProductsList === 'function') loadProductsList();
    }
    
    // Countdown timer (chegirmalar sahifasi uchun)
    let countdownContainer = document.querySelector('.countdown-timer');
    if (countdownContainer) {
        startCountdown();
    }
    
    // Modal add to cart
    let modalAddBtn = document.getElementById('modalAddToCart');
    if (modalAddBtn && !modalAddBtn.hasListener) {
        modalAddBtn.hasListener = true;
        modalAddBtn.addEventListener('click', function() {
            let modal = document.getElementById('productModal');
            let productData = modal?.getAttribute('data-current-product');
            if (productData) {
                let product = JSON.parse(productData);
                addToCart(product);
                bootstrap.Modal.getInstance(modal)?.hide();
            }
        });
    }
});

// CSS animatsiya qo'shimchasi
const styleSheet = document.createElement('style');
styleSheet.textContent = `
    @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    .btn-danger-custom:hover { background: #cc0000 !important; transform: translateY(-2px); }
    .suggestion-card:hover { transform: translateY(-5px); border-color: #ffd700 !important; }
    .shop-now-btn:hover { transform: translateY(-3px); box-shadow: 0 5px 20px rgba(255,215,0,0.3); }
    [data-aos] { opacity: 0; transform: translateY(20px); transition: all 0.6s ease; }
    [data-aos].aos-animate { opacity: 1; transform: translateY(0); }
`;
document.head.appendChild(styleSheet);
// js.js - Interaktivlik
document.addEventListener('DOMContentLoaded', function() {
    // Savatdagi sonni yangilash
    function updateCount() {
        let cart = JSON.parse(localStorage.getItem('watchCart') || '[]');
        let count = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
        let el = document.getElementById('cartCount');
        if(el) el.innerText = count;
    }

    // Har bir sahifa yuklanganda ishlasin
    updateCount();

    // Animatsiyalar (AOS kabi)
    const cards = document.querySelectorAll('.card');
    cards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.1}s`;
        card.classList.add('animate__animated', 'animate__fadeInUp');
    });
});
// O'zingiz xohlagan foydalanuvchi va parolni sozlash
const ALLOWED_USERS = [
    { username: "admin", password: "admin" },
    { username: "john", password: "12345" },
    { username: "alice", password: "alice123" },
    { username: "bekzod", password: "bek123" },
    { username: "yourname", password: "yourpass" }  // O'zingizni qo'shing!
];

document.getElementById('adminForm').addEventListener('submit', function(e) {
    e.preventDefault();
    let username = document.getElementById('username').value;
    let password = document.getElementById('password').value;
    let msg = document.getElementById('msg');

    // Tekshirish
    let validUser = ALLOWED_USERS.find(user => user.username === username && user.password === password);
    
    if (validUser) {
        localStorage.setItem('isAdmin', 'true');
        localStorage.setItem('adminUsername', username);
        window.location.href = "adminpanel.html";
    } else {
        msg.innerText = "❌ Xato! Noto'g'ri foydalanuvchi yoki parol";
        msg.style.display = "block";
        setTimeout(() => msg.style.display = "none", 2500);
    }
});