const productsDatabase = [
    { id: 1, name: "Golden Watch", price: 400, category: "Watches", img: "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=400&q=80" },
    { id: 2, name: "Silver Necklace", price: 150, category: "Necklace", img: "https://images.unsplash.com/photo-1599643478524-fb66f7248766?auto=format&fit=crop&w=400&q=80" },
    { id: 3, name: "Golden Earrings", price: 200, category: "Earrings", img: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=400&q=80" },
    { id: 4, name: "Black Chrono", price: 350, category: "Watches", img: "https://images.unsplash.com/photo-1524592094714-a57dc2095f00?auto=format&fit=crop&w=400&q=80" },
    { id: 5, name: "Silver Set Rings", price: 580, category: "Rings", img: "https://images.unsplash.com/photo-1605100804763-247f6612d48e?auto=format&fit=crop&w=400&q=80" },
    { id: 6, name: "Onyx Bracelet", price: 100, category: "Bracelet", img: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=400&q=80" },
    { id: 7, name: "Set Necklace", price: 500, category: "Necklace", img: "https://images.unsplash.com/photo-1531995811006-35cb42e1a022?auto=format&fit=crop&w=400&q=80" },
    { id: 8, name: "Golden Cuff", price: 300, category: "Bracelet", img: "https://images.unsplash.com/photo-1573408301145-b98c465448bc?auto=format&fit=crop&w=400&q=80" }
];

let currentUser = null;
let cart = [];
let favorites = [];

// DOM Elements
const views = {
    products: document.getElementById('view-products'),
    login: document.getElementById('view-login'),
    register: document.getElementById('view-register'),
    cart: document.getElementById('view-cart')
};

function init() {
    updateHeaderUI();
    renderProducts();
    setupListeners();
}

function switchView(viewName) {
    Object.values(views).forEach(v => v.classList.remove('active'));
    views[viewName].classList.add('active');
    if(viewName === 'cart') renderCart();
}

function updateHeaderUI() {
    const container = document.getElementById('headerActions');
    if (currentUser) {
        const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
        container.innerHTML = `
            <span class="user-greeting">Hi, ${currentUser.firstName}</span>
            <div class="cart-icon-container" onclick="switchView('cart')">
                <i class="fas fa-shopping-bag"></i>
                ${totalQty > 0 ? `<span class="cart-badge">${totalQty}</span>` : ''}
            </div>
            <button class="btn-cart remove" onclick="logout()">Logout</button>
        `;
    } else {
        container.innerHTML = `<button class="btn-cart" onclick="switchView('login')">Login</button>`;
    }
}

function renderProducts(filter = "") {
    const grid = document.getElementById('productGrid');
    grid.innerHTML = "";
    
    const filtered = productsDatabase.filter(p => p.name.toLowerCase().includes(filter.toLowerCase()));

    filtered.forEach(p => {
        const inCart = cart.some(item => item.productId === p.id);
        const isFav = favorites.includes(p.id);
        grid.innerHTML += `
            <div class="product-card">
                <img src="${p.img}" class="product-image">
                <div class="product-info">
                    <h3 class="product-title">${p.name}</h3>
                    <p class="product-price">$${p.price}</p>
                    <div class="product-actions">
                        <button class="btn-fav ${isFav ? 'active' : ''}" onclick="toggleFavorite(${p.id})">
                            <i class="fas fa-heart"></i>
                        </button>
                        <button class="btn-cart ${inCart ? 'remove' : ''}" onclick="toggleCart(${p.id})">
                            ${inCart ? 'Remove' : 'Add to Cart'}
                        </button>
                    </div>
                </div>
            </div>`;
    });
}

function renderCart() {
    const container = document.getElementById('cartItemsContainer');
    const favGrid = document.getElementById('favoritesGrid');
    container.innerHTML = cart.length ? "" : "<p>Bag is empty.</p>";
    favGrid.innerHTML = "";
    let total = 0;

    cart.forEach(item => {
        const p = productsDatabase.find(prod => prod.id === item.productId);
        total += p.price * item.quantity;
        container.innerHTML += `
            <div class="cart-item">
                <img src="${p.img}">
                <div class="cart-item-details">
                    <div class="product-title">${p.name}</div>
                    <div class="product-price">$${p.price}</div>
                    <div class="qty-controls">
                        <button class="qty-btn" onclick="updateQty(${p.id}, -1)">-</button>
                        <span>${item.quantity}</span>
                        <button class="qty-btn" onclick="updateQty(${p.id}, 1)">+</button>
                    </div>
                </div>
                <i class="fas fa-trash" style="cursor:pointer; color:#ccc" onclick="toggleCart(${p.id})"></i>
            </div>`;
    });

    document.getElementById('totalPrice').innerText = total.toFixed(2);

    favorites.forEach(id => {
        const p = productsDatabase.find(prod => prod.id === id);
        favGrid.innerHTML += `
            <div class="product-card">
                <img src="${p.img}" class="product-image">
                <div class="product-info">
                    <h3 class="product-title">${p.name}</h3>
                    <button class="btn-fav active" onclick="toggleFavorite(${p.id})"><i class="fas fa-heart"></i></button>
                </div>
            </div>`;
    });
}

// Logic Functions
function toggleCart(id) {
    if(!currentUser) return showToast("Please login first");
    const idx = cart.findIndex(i => i.productId === id);
    if(idx > -1) cart.splice(idx, 1);
    else cart.push({productId: id, quantity: 1});
    updateHeaderUI();
    views.cart.classList.contains('active') ? renderCart() : renderProducts();
}

function updateQty(id, change) {
    const item = cart.find(i => i.productId === id);
    if(item) {
        item.quantity += change;
        if(item.quantity <= 0) toggleCart(id);
        else renderCart();
        updateHeaderUI();
    }
}

function toggleFavorite(id) {
    if(!currentUser) return showToast("Please login first");
    const idx = favorites.indexOf(id);
    idx > -1 ? favorites.splice(idx, 1) : favorites.push(id);
    views.cart.classList.contains('active') ? renderCart() : renderProducts();
}

function setupListeners() {
    document.getElementById('searchInput').addEventListener('input', (e) => renderProducts(e.target.value));
    document.getElementById('logoBtn').addEventListener('click', () => switchView('products'));
    document.getElementById('linkToRegister').addEventListener('click', () => switchView('register'));
    document.getElementById('linkToLogin').addEventListener('click', () => switchView('login'));
    
    document.getElementById('loginForm').addEventListener('submit', (e) => {
        e.preventDefault();
        currentUser = { firstName: document.getElementById('loginEmail').value.split('@')[0] };
        showToast("Welcome back!");
        updateHeaderUI();
        switchView('products');
    });

    document.getElementById('registerForm').addEventListener('submit', (e) => {
        e.preventDefault();
        currentUser = { firstName: document.getElementById('regFName').value };
        showToast("Account created!");
        updateHeaderUI();
        switchView('products');
    });
}

function logout() {
    currentUser = null; cart = []; favorites = [];
    updateHeaderUI(); renderProducts(); switchView('products');
}

function showToast(msg) {
    const t = document.getElementById('toast');
    t.innerText = msg; t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 3000);
}

init();