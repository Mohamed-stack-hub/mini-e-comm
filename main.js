// Variables
const dom = {
  productsContainer: document.querySelector(".products .container"),

  searchInput: document.getElementById("search"),

  categorySelect: document.getElementById("category"),

  minPriceInput: document.getElementById("minPrice"),

  maxPriceInput: document.getElementById("maxPrice"),

  sortSelect: document.getElementById("sort"),

  cartCount: document.querySelector(".cart-count"),

  totalQuantity: document.getElementById("totalQuantity"),

  totalPrice: document.getElementById("totalPrice"),

  modal: document.querySelector(".modal"),

  modalImage: document.getElementById("modalImage"),

  modalTitle: document.getElementById("modalTitle"),

  modalCategory: document.getElementById("modalCategory"),

  modalDescription: document.getElementById("modalDescription"),

  modalPrice: document.getElementById("modalPrice"),

  modalAddToCartBtn: document.getElementById("modalAddToCartBtn"),

  closeBtn: document.querySelector(".close-btn"),

  pagination: document.getElementById("pagination"),

  cartItemsContainer: document.getElementById("cartItems"),

  clearCartBtn: document.getElementById("clearCartBtn"),

  checkoutBtn: document.getElementById("checkoutBtn"),

  cartIcon: document.querySelector(".cart-icon"),

  cartSection: document.getElementById("cartSection"),

  toast: document.getElementById("toast"),
};

// Arrays & State
let products = [];
let currentProducts = [];
let cart = [];

let currentPage = 1;
const itemsPerPage = 10;

// Close modal btn listener
dom.closeBtn.addEventListener("click", () => {
  dom.modal.style.display = "none";
});

// Header Cart Icon Scroll
dom.cartIcon.addEventListener("click", () => {
  dom.cartSection.scrollIntoView({ behavior: "smooth" });
});

// Clear Cart Button Listener
dom.clearCartBtn.addEventListener("click", () => {
  if (cart.length === 0) {
    showToast("Cart is already empty! 🛒");
    return;
  }
  clearCart();
});

// Checkout Button Listener
dom.checkoutBtn.addEventListener("click", () => {
  if (cart.length === 0) {
    showToast("Your cart is empty! Add items first. 🛍️");
    return;
  }
  showToast("Thank you for your order! 🎉");
  clearCart();
});

function init() {
  loadCart();
  getProducts();
  searchProducts();
  filterByCategory();
  sortProducts();
}

// LocalStorage Functions
function loadCart() {
  const savedCart = localStorage.getItem("cart");
  if (savedCart) {
    try {
      cart = JSON.parse(savedCart);
    } catch (e) {
      cart = [];
    }
  }
  updateCartUI();
}

function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

// Toast Notification
let toastTimeout;
function showToast(message) {
  dom.toast.textContent = message;
  dom.toast.classList.add("show");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    dom.toast.classList.remove("show");
  }, 3000);
}

// Cart System Logic
function addToCart(id) {
  const product = products.find((p) => p.id === id);
  if (!product) return;

  const existingIndex = cart.findIndex((item) => item.id === id);

  if (existingIndex > -1) {
    cart[existingIndex].quantity += 1;
  } else {
    cart.push({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.image,
      quantity: 1,
    });
  }

  saveCart();
  updateCartUI();
  showToast(`Added "${product.title.substring(0, 20)}..." to cart! 🛒`);
}

function updateQuantity(id, delta) {
  const itemIndex = cart.findIndex((item) => item.id === id);
  if (itemIndex === -1) return;

  cart[itemIndex].quantity += delta;

  if (cart[itemIndex].quantity <= 0) {
    cart.splice(itemIndex, 1);
  }

  saveCart();
  updateCartUI();
}

function removeFromCart(id) {
  const item = cart.find((i) => i.id === id);
  cart = cart.filter((item) => item.id !== id);
  saveCart();
  updateCartUI();
  if (item) {
    showToast(`Removed "${item.title.substring(0, 20)}..." from cart. 🗑️`);
  }
}

function clearCart() {
  cart = [];
  saveCart();
  updateCartUI();
  showToast("Cart cleared! 🧹");
}

function updateCartUI() {
  dom.cartItemsContainer.innerHTML = "";

  if (cart.length === 0) {
    dom.cartItemsContainer.innerHTML = `<p class="empty-cart-msg">Your cart is currently empty 🛒</p>`;
    dom.cartCount.textContent = "0";
    dom.totalQuantity.textContent = "0";
    dom.totalPrice.textContent = "$0.00";
    return;
  }

  let totalQty = 0;
  let totalPrice = 0;

  cart.forEach((item) => {
    const itemSubtotal = item.price * item.quantity;
    totalQty += item.quantity;
    totalPrice += itemSubtotal;

    dom.cartItemsContainer.innerHTML += `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.title}" class="cart-item-img" />
        
        <div class="cart-item-info">
          <h4>${item.title}</h4>
          <p>$${item.price.toFixed(2)}</p>
        </div>

        <div class="cart-item-qty">
          <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
          <span class="qty-count">${item.quantity}</span>
          <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
        </div>

        <div class="cart-item-total">$${itemSubtotal.toFixed(2)}</div>

        <button class="remove-item-btn" onclick="removeFromCart(${item.id})" title="Remove item">🗑️</button>
      </div>
    `;
  });

  dom.cartCount.textContent = totalQty;
  dom.totalQuantity.textContent = totalQty;
  dom.totalPrice.textContent = `$${totalPrice.toFixed(2)}`;
}

// Fetch Functions
async function getProducts() {
  try {
    const response = await fetch("https://fakestoreapi.com/products");

    const data = await response.json();

    products = data;
    currentProducts = [...products];
    displayCategories();
    renderPage();
  } catch (error) {
    console.log(error);
  }
}

function renderPage() {
  const totalPages = Math.max(1, Math.ceil(currentProducts.length / itemsPerPage));
  if (currentPage > totalPages) currentPage = totalPages;
  if (currentPage < 1) currentPage = 1;

  const start = (currentPage - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  const pageItems = currentProducts.slice(start, end);

  displayProducts(pageItems);
  renderPagination(totalPages);
}

function displayProducts(productsArray) {
  dom.productsContainer.innerHTML = "";

  if (productsArray.length === 0) {
    dom.productsContainer.innerHTML = `<p style="grid-column: 1/-1; text-align: center; font-size: 18px; color: #6b7280; margin: 40px 0;">No products found.</p>`;
    return;
  }

  productsArray.forEach((product) => {
    dom.productsContainer.innerHTML += `
    
    <div class="card">

        <div class="image">
            <img src="${product.image}" alt="${product.title}">
        </div>

        <div class="content">

            <p class="category">${product.category}</p>

            <div class="rating">
                ⭐ ${product.rating.rate}
                <span>(${product.rating.count} Reviews)</span>
            </div>

            <h2>${product.title}</h2>

            <p class="price">$${product.price}</p>

            <p class="description">
                ${product.description.substring(0, 100)}...
            </p>

            <div class="buttons">

                <button
                    class="details-btn"
                    onclick="showProductDetails(${product.id})">

                    View Details

                </button>

                <button class="cart-btn" onclick="addToCart(${product.id})">

                    Add To Cart

                </button>

            </div>

        </div>

    </div>

    `;
  });
}

function renderPagination(totalPages) {
  dom.pagination.innerHTML = "";

  if (totalPages <= 1) return;

  // Previous Button
  const prevBtn = document.createElement("button");
  prevBtn.className = "page-btn";
  prevBtn.innerHTML = "❮ Prev";
  prevBtn.disabled = currentPage === 1;
  prevBtn.addEventListener("click", () => {
    if (currentPage > 1) {
      currentPage--;
      renderPage();
      scrollToProducts();
    }
  });
  dom.pagination.appendChild(prevBtn);

  // Page Numbers (Page 1, Page 2, etc.)
  for (let i = 1; i <= totalPages; i++) {
    const pageBtn = document.createElement("button");
    pageBtn.className = `page-btn ${i === currentPage ? "active" : ""}`;
    pageBtn.textContent = `Page ${i}`;
    pageBtn.addEventListener("click", () => {
      currentPage = i;
      renderPage();
      scrollToProducts();
    });
    dom.pagination.appendChild(pageBtn);
  }

  // Next Button
  const nextBtn = document.createElement("button");
  nextBtn.className = "page-btn";
  nextBtn.innerHTML = "Next ❯";
  nextBtn.disabled = currentPage === totalPages;
  nextBtn.addEventListener("click", () => {
    if (currentPage < totalPages) {
      currentPage++;
      renderPage();
      scrollToProducts();
    }
  });
  dom.pagination.appendChild(nextBtn);
}

function scrollToProducts() {
  dom.productsContainer.scrollIntoView({ behavior: "smooth", block: "start" });
}

function showProductDetails(id) {
  const product = products.find((product) => product.id === id);
  if (!product) return;

  dom.modal.style.display = "flex";

  dom.modalImage.src = product.image;

  dom.modalTitle.textContent = product.title;

  dom.modalCategory.textContent = product.category;

  dom.modalDescription.textContent = product.description;

  dom.modalPrice.textContent = "$" + product.price;

  dom.modalAddToCartBtn.onclick = () => {
    addToCart(product.id);
  };
}

// Category ------
function displayCategories() {
  // استخراج الأقسام بدون تكرار
  const categories = [...new Set(products.map((product) => product.category))];

  // إعادة أول اختيار
  dom.categorySelect.innerHTML = `
    <option value="all">All Categories</option>
  `;

  // إضافة الأقسام
  categories.forEach((category) => {
    dom.categorySelect.innerHTML += `
      <option value="${category}">
        ${category}
      </option>
    `;
  });
}

function searchProducts() {
  dom.searchInput.addEventListener("input", () => {
    const searchValue = dom.searchInput.value.toLowerCase();

    currentProducts = products.filter((product) => {
      return product.title.toLowerCase().includes(searchValue);
    });

    currentPage = 1;
    renderPage();
  });
}

function filterByCategory() {
  dom.categorySelect.addEventListener("change", () => {
    const selectedCategory = dom.categorySelect.value;

    if (selectedCategory === "all") {
      currentProducts = [...products];
    } else {
      currentProducts = products.filter((product) => {
        return product.category === selectedCategory;
      });
    }

    currentPage = 1;
    renderPage();
  });
}

function filterByPrice() {}

// Sorting by Price
function sortProducts() {
  dom.sortSelect.addEventListener("change", () => {
    const sortValue = dom.sortSelect.value;

    if (sortValue === "lowToHigh") {
      currentProducts.sort((a, b) => a.price - b.price);
    } else if (sortValue === "highToLow") {
      currentProducts.sort((a, b) => b.price - a.price);
    } else {
      // Default order by ID
      currentProducts.sort((a, b) => a.id - b.id);
    }

    currentPage = 1;
    renderPage();
  });
}

// Run App
init();


