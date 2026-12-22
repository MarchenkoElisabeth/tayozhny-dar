/* =========================================================
   ПРАКТИКА 12. МАГАЗИН ОДЕЖДЫ
   ========================================================= */

// Магазин растений
const PRODUCTS = [
    { id: 1, title: "Эхеверия",      category: "Суккуленты и кактусы", price: 850,  image: "assets/images/product-1.jpg" },
    { id: 2, title: "Маммиллярия",   category: "Суккуленты и кактусы", price: 950,  image: "assets/images/product-2.jpg" },
    { id: 3, title: "Монстера",      category: "Лиственные",           price: 2900, image: "assets/images/product-3.jpg" },
    { id: 4, title: "Фикус",         category: "Лиственные",           price: 2400, image: "assets/images/product-4.jpg" },
    { id: 5, title: "Орхидея",       category: "Цветущие",             price: 1800, image: "assets/images/product-5.jpg" },
    { id: 6, title: "Гибискус",      category: "Цветущие",             price: 2200, image: "assets/images/product-6.jpg" },
    { id: 7, title: "Хойя",          category: "Ампельные",            price: 1300, image: "assets/images/product-7.jpg" },
    { id: 8, title: "Традесканция",  category: "Ампельные",            price: 900,  image: "assets/images/product-8.jpg" }
];

// Состояние
let currentFilter = "all"; // "all" | "favorite" | категория
let searchValue = "";
let cart = [];             // [{ id, title, price, quantity }]
let currentProductId = null;

// ===== DOM-элементы =====
const gallery = document.getElementById("gallery");
const searchInput = document.getElementById("searchInput");
const tabsContainer = document.getElementById("tabsContainer");
const counterEl = document.getElementById("counter");
const totalEl = document.getElementById("total");
const cartBtn = document.getElementById("cartBtn");
const cartCount = document.getElementById("cartCount");
const themeBtn = document.getElementById("themeBtn");
const cartModal = document.getElementById("cartModal");
const cartItemsEl = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const checkoutBtn = document.getElementById("checkoutBtn");
const productModal = document.getElementById("productModal");
const productModalImg = document.getElementById("productModalImg");
const productModalTitle = document.getElementById("productModalTitle");
const productModalCategory = document.getElementById("productModalCategory");
const productModalPrice = document.getElementById("productModalPrice");
const modalAddToCart = document.getElementById("modalAddToCart");
const orderForm = document.getElementById("orderForm");
const submitBtn = document.getElementById("submitBtn");
const formMessage = document.getElementById("formMessage");
const cartHint = document.getElementById("cartHint");
const fieldsHint = document.getElementById("fieldsHint");

// =========================================================
// 1. ГЕНЕРАЦИЯ ВКЛАДОК КАТЕГОРИЙ
// =========================================================
function initTabs() {
    const categories = [...new Set(PRODUCTS.map(p => p.category))];
    categories.forEach(cat => {
        const tab = document.createElement("button");
        tab.type = "button";
        tab.classList.add("tab");
        tab.dataset.category = cat.toLowerCase();
        tab.textContent = cat;
        tabsContainer.append(tab);
    });
}

// =========================================================
// 2. ОТРИСОВКА КАТАЛОГА
// =========================================================
function renderCatalog() {
    gallery.innerHTML = "";

    const filtered = PRODUCTS.filter(product => {
        const matchesSearch =
            product.title.toLowerCase().includes(searchValue) ||
            product.category.toLowerCase().includes(searchValue);

        let matchesFilter = false;
        if (currentFilter === "all") {
            matchesFilter = true;
        } else if (currentFilter === "favorite") {
            matchesFilter = product.favorite === true;
        } else {
            matchesFilter = product.category.toLowerCase() === currentFilter;
        }

        return matchesSearch && matchesFilter;
    });

    filtered.forEach(product => gallery.append(createProductCard(product)));

    counterEl.textContent = filtered.length;
    totalEl.textContent = PRODUCTS.length;
}

function createProductCard(product) {
    const card = document.createElement("article");
    card.classList.add("card");
    card.dataset.id = product.id;
    card.dataset.category = product.category.toLowerCase();
    card.dataset.title = product.title.toLowerCase();

    // Обёртка изображения + оверлей
    const imgWrap = document.createElement("div");
    imgWrap.classList.add("card-img-wrap");

    const img = document.createElement("img");
    img.src = product.image;
    img.alt = product.title;
    img.loading = "lazy";
    imgWrap.append(img);

    const overlay = document.createElement("div");
    overlay.classList.add("card-overlay");
    overlay.textContent = "Подробнее";
    imgWrap.append(overlay);

    card.append(imgWrap);

    // Название
    const title = document.createElement("h3");
    title.textContent = product.title;
    card.append(title);

    // Категория
    const category = document.createElement("p");
    category.classList.add("card-category");
    category.textContent = product.category;
    card.append(category);

    // Цена
    const price = document.createElement("p");
    price.classList.add("card-price");
    price.textContent = product.price + " ₽";
    card.append(price);

    // Кнопки
    const actions = document.createElement("div");
    actions.classList.add("card-actions");

    const favBtn = document.createElement("button");
    favBtn.type = "button";
    favBtn.classList.add("btn", "fav-btn");
    favBtn.textContent = product.favorite ? "★" : "☆";
    if (product.favorite) favBtn.classList.add("active");
    favBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleFavorite(product.id);
    });

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.classList.add("btn", "btn-primary");
    addBtn.textContent = "В корзину";
    addBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        addToCart(product.id);
    });

    actions.append(favBtn, addBtn);
    card.append(actions);

    // Событие mouseover — подсветка + оверлей
    card.addEventListener("mouseover", () => {
        card.classList.add("hovered");
        overlay.classList.add("visible");
    });
    card.addEventListener("mouseout", () => {
        card.classList.remove("hovered");
        overlay.classList.remove("visible");
    });

    // Клик по карточке — открыть модалку
    card.addEventListener("click", () => openProductModal(product));

    return card;
}

// =========================================================
// 3. ФИЛЬТРАЦИЯ
// =========================================================
searchInput.addEventListener("input", () => {
    searchValue = searchInput.value.toLowerCase().trim();
    renderCatalog();
});

tabsContainer.addEventListener("click", (e) => {
    if (!e.target.classList.contains("tab")) return;

    document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
    e.target.classList.add("active");

    currentFilter = e.target.dataset.category;
    renderCatalog();
});

// =========================================================
// 4. ИЗБРАННОЕ
// =========================================================
function toggleFavorite(productId) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return;
    product.favorite = !product.favorite;
    renderCatalog();
}

// =========================================================
// 5. МОДАЛЬНОЕ ОКНО ТОВАРА
// =========================================================
function openProductModal(product) {
    currentProductId = product.id;
    productModalImg.src = product.image;
    productModalImg.alt = product.title;
    productModalTitle.textContent = product.title;
    productModalCategory.textContent = "Категория: " + product.category;
    productModalPrice.textContent = product.price + " ₽";
    productModal.classList.remove("hidden");
}

modalAddToCart.addEventListener("click", () => {
    if (currentProductId) {
        addToCart(currentProductId);
        closeModal("productModal");
    }
});

// =========================================================
// 6. КОРЗИНА
// =========================================================
function addToCart(productId) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return;

    const item = cart.find(i => i.id === productId);
    if (item) {
        item.quantity++;
    } else {
        cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            quantity: 1
        });
    }

    updateCartCount();
    renderCart();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartCount();
    renderCart();
}

function changeQuantity(productId, delta) {
    const item = cart.find(i => i.id === productId);
    if (!item) return;

    item.quantity += delta;

    if (item.quantity <= 0) {
        removeFromCart(productId);
    } else {
        updateCartCount();
        renderCart();
    }
}

function updateCartCount() {
    const total = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = total;
    validateForm();
}

function renderCart() {
    cartItemsEl.innerHTML = "";

    if (cart.length === 0) {
        const empty = document.createElement("p");
        empty.classList.add("cart-empty");
        empty.textContent = "Корзина пуста";
        cartItemsEl.append(empty);
        cartTotal.textContent = "0";
        checkoutBtn.disabled = true;
        return;
    }

    cart.forEach(item => {
        const row = document.createElement("div");
        row.classList.add("cart-item");

        const title = document.createElement("span");
        title.classList.add("cart-item-title");
        title.textContent = item.title;

        const price = document.createElement("span");
        price.classList.add("cart-item-price");
        price.textContent = (item.price * item.quantity) + " ₽";

        const controls = document.createElement("div");
        controls.classList.add("cart-item-controls");

        const minusBtn = document.createElement("button");
        minusBtn.type = "button";
        minusBtn.classList.add("qty-btn");
        minusBtn.textContent = "−";
        minusBtn.addEventListener("click", () => changeQuantity(item.id, -1));

        const qty = document.createElement("span");
        qty.classList.add("qty");
        qty.textContent = item.quantity;

        const plusBtn = document.createElement("button");
        plusBtn.type = "button";
        plusBtn.classList.add("qty-btn");
        plusBtn.textContent = "+";
        plusBtn.addEventListener("click", () => changeQuantity(item.id, 1));

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.classList.add("remove-btn");
        removeBtn.textContent = "Удалить";
        removeBtn.addEventListener("click", () => removeFromCart(item.id));

        controls.append(minusBtn, qty, plusBtn, removeBtn);
        row.append(title, price, controls);
        cartItemsEl.append(row);
    });

    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    cartTotal.textContent = total;
    checkoutBtn.disabled = false;
}

cartBtn.addEventListener("click", () => {
    renderCart();
    cartModal.classList.remove("hidden");
});

checkoutBtn.addEventListener("click", () => {
    closeModal("cartModal");
    document.getElementById("order").scrollIntoView({ behavior: "smooth" });
});

// =========================================================
// 7. ЗАКРЫТИЕ МОДАЛОК
// =========================================================
function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.add("hidden");
}

document.querySelectorAll("[data-close]").forEach(btn => {
    btn.addEventListener("click", () => closeModal(btn.dataset.close));
});

document.querySelectorAll(".modal").forEach(modal => {
    modal.addEventListener("click", (e) => {
        if (e.target === modal) closeModal(modal.id);
    });
});

// Закрытие по Escape
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        closeModal("cartModal");
        closeModal("productModal");
    }
});

// =========================================================
// 8. ТЕМА
// =========================================================
function applySavedTheme() {
    if (localStorage.getItem("shop-theme") === "dark") {
        document.body.classList.add("dark-theme");
        themeBtn.textContent = "☀️";
    }
}

themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark-theme");

    if (document.body.classList.contains("dark-theme")) {
        localStorage.setItem("shop-theme", "dark");
        themeBtn.textContent = "☀️";
    } else {
        localStorage.setItem("shop-theme", "light");
        themeBtn.textContent = "🌙";
    }
});

// =========================================================
// 9. ТАБЛИЦА: ВЫДЕЛЕНИЕ СТРОКИ
// =========================================================
document.querySelectorAll(".size-table tbody tr").forEach(row => {
    row.addEventListener("click", () => {
        row.classList.toggle("selected");
        updateRowspanSelection();
    });

    row.addEventListener("mouseover", () => {
        row.classList.add("hovered");
        updateRowspanHover();
    });

    row.addEventListener("mouseout", () => {
        row.classList.remove("hovered");
        updateRowspanHover();
    });
});

function updateRowspanSelection() {
    const table = document.querySelector(".size-table");
    const rows = Array.from(table.querySelectorAll("tbody tr"));
    const rowspanCells = table.querySelectorAll("tbody td[rowspan]");

    rowspanCells.forEach(cell => cell.classList.remove("selected"));

    rowspanCells.forEach(cell => {
        const span = parseInt(cell.getAttribute("rowspan"), 10);
        const startRow = rows.indexOf(cell.parentElement);
        const groupRows = rows.slice(startRow, startRow + span);
        const hasSelected = groupRows.some(r => r.classList.contains("selected"));
        if (hasSelected) cell.classList.add("selected");
    });
}

function updateRowspanHover() {
    const table = document.querySelector(".size-table");
    const rows = Array.from(table.querySelectorAll("tbody tr"));
    const rowspanCells = table.querySelectorAll("tbody td[rowspan]");

    rowspanCells.forEach(cell => cell.classList.remove("hovered"));

    rowspanCells.forEach(cell => {
        const span = parseInt(cell.getAttribute("rowspan"), 10);
        const startRow = rows.indexOf(cell.parentElement);
        const groupRows = rows.slice(startRow, startRow + span);
        const hasHovered = groupRows.some(r => r.classList.contains("hovered"));
        if (hasHovered) cell.classList.add("hovered");
    });
}


// =========================================================
// 10. ФОРМА: ВАЛИДАЦИЯ
// =========================================================
function validateForm() {
    const requiredFields = orderForm.querySelectorAll("[required]");
    let allFilled = true;

    requiredFields.forEach(field => {
        if (field.type === "checkbox") {
            if (!field.checked) allFilled = false;
        } else {
            if (!field.value.trim()) allFilled = false;
        }
    });

    const cartNotEmpty = cart.length > 0;

    // Подсказки под кнопкой
    cartHint.classList.toggle("hidden", cartNotEmpty);
    fieldsHint.classList.toggle("hidden", allFilled);

    submitBtn.disabled = !allFilled || !cartNotEmpty;
    return allFilled && cartNotEmpty;
}

orderForm.addEventListener("input", validateForm);
orderForm.addEventListener("change", validateForm);

orderForm.addEventListener("submit", (e) => {
    e.preventDefault();

    if (cart.length === 0) {
        showFormMessage("Корзина пуста. Добавьте товары перед оформлением заказа.", "error");
        return;
    }

    if (!validateForm()) {
        showFormMessage("Пожалуйста, заполните все обязательные поля.", "error");
        return;
    }

    showFormMessage("Заказ успешно оформлен! Спасибо!", "success");
    orderForm.reset();
    cart = [];
    updateCartCount();
    renderCart();
    cartHint.classList.add("hidden");
    fieldsHint.classList.add("hidden");
});

function showFormMessage(text, type) {
    formMessage.textContent = text;
    formMessage.classList.remove("hidden", "success", "error");
    formMessage.classList.add(type);
}

// =========================================================
// 11. ИНИЦИАЛИЗАЦИЯ
// =========================================================
initTabs();
renderCatalog();
updateCartCount();
applySavedTheme();