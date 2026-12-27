console.log("ShopEase JavaScript loaded");

// Shopping cart: restore saved items
let cart = [];

try {
    cart = JSON.parse(localStorage.getItem('shopease-cart')) || [];
    if (!Array.isArray(cart)) cart = [];
} catch (error) {
    cart = [];
}

// Save cart in browser storage
function saveCart() {
    localStorage.setItem('shopease-cart', JSON.stringify(cart));
}

// Product loading and search
let allProducts = [];

async function loadProducts() {
    try {
        const response = await fetch('/api/products');

        if (!response.ok) {
            throw new Error('Unable to load products');
        }

        allProducts = await response.json();

        console.log('Products loaded:', allProducts);

        applyProductFilters();

    } catch (error) {
        console.log('Error loading products:', error);

        document.getElementById('product-list').textContent =
            'Unable to load products. Please refresh.';
    }
}

// Display products safely
// Display products safely
function displayProducts(products) {
    const productList = document.getElementById('product-list');
    productList.innerHTML = '';

    if (products.length === 0) {
        productList.textContent = 'No products found.';
        return;
    }

    products.forEach(function(product) {
        const card = document.createElement('div');
        card.className = 'product';

        const name = document.createElement('h3');
        name.textContent = product.name;

        // Display category
        const category = document.createElement('p');
        category.textContent = 'Category: ' + (product.category || 'Uncategorized');

        const description = document.createElement('p');
        description.textContent = product.description || '';

        const price = document.createElement('p');
        price.textContent = 'Price: ₹' + product.price;

        const button = document.createElement('button');
        button.textContent = 'Add to Cart';

        button.addEventListener('click', function() {
            addToCart(product.name, product.price);
        });

        card.append(name, category, description, price, button);
        productList.appendChild(card);
    });
}
// Product search and sorting
const searchInput = document.getElementById('product-search');
const categoryInput = document.getElementById('filter-category');
const sortInput = document.getElementById('sort-products');

function applyProductFilters() {
    let filteredProducts = [...allProducts];
// Filter by category
if (categoryInput && categoryInput.value) {
    filteredProducts = filteredProducts.filter(function(product) {
        return product.category === categoryInput.value;
    });
}

    // Search products
    if (searchInput) {
        const searchText = searchInput.value.toLowerCase().trim();

        filteredProducts = filteredProducts.filter(function(product) {
            return product.name.toLowerCase().includes(searchText);
        });
    }

    // Sort products
    if (sortInput) {
        const sortValue = sortInput.value;

        if (sortValue === 'low-high') {
            filteredProducts.sort((a, b) => a.price - b.price);
        } else if (sortValue === 'high-low') {
            filteredProducts.sort((a, b) => b.price - a.price);
        } else if (sortValue === 'name') {
            filteredProducts.sort((a, b) =>
                a.name.localeCompare(b.name)
            );
        }
    }

    displayProducts(filteredProducts);
}

if (searchInput) {
    searchInput.addEventListener('input', applyProductFilters);
}

if (sortInput) {
    sortInput.addEventListener('change', applyProductFilters);
}
if (categoryInput) {
    categoryInput.addEventListener('change', applyProductFilters);
}

// Add product to cart
function addToCart(name, price) {
    const existingProduct = cart.find(item => item.name === name);

    if (existingProduct) {
        existingProduct.quantity++;
    } else {
        cart.push({ name, price, quantity: 1 });
    }

    updateCart();
}

// Increase quantity
function increaseQuantity(name) {
    const product = cart.find(item => item.name === name);

    if (product) {
        product.quantity++;
        updateCart();
    }
}

// Decrease quantity
function decreaseQuantity(name) {
    const product = cart.find(item => item.name === name);

    if (!product) return;

    if (product.quantity > 1) {
        product.quantity--;
    } else {
        removeFromCart(name);
        return;
    }

    updateCart();
}

// Remove product
function removeFromCart(name) {
    cart = cart.filter(item => item.name !== name);
    updateCart();
}

// Update cart
function updateCart() {
    const cartItems = document.getElementById('cart-items');
    cartItems.innerHTML = '';

    let total = 0;
    let count = 0;

    cart.forEach(function(item) {
        const li = document.createElement('li');

        const itemText = document.createElement('span');
        itemText.textContent =
            `${item.name} - ₹${item.price} `;

        const decreaseButton = document.createElement('button');
        decreaseButton.textContent = '−';
        decreaseButton.addEventListener('click', function() {
            decreaseQuantity(item.name);
        });

        const quantity = document.createElement('span');
        quantity.textContent = ' ' + item.quantity + ' ';

        const increaseButton = document.createElement('button');
        increaseButton.textContent = '+';
        increaseButton.addEventListener('click', function() {
            increaseQuantity(item.name);
        });

        const removeButton = document.createElement('button');
        removeButton.textContent = 'Remove';
        removeButton.addEventListener('click', function() {
            removeFromCart(item.name);
        });

        li.append(
            itemText,
            decreaseButton,
            quantity,
            increaseButton,
            removeButton
        );

        cartItems.appendChild(li);

        total += item.price * item.quantity;
        count += item.quantity;
    });

    document.getElementById('cart-count').textContent = count;
    document.getElementById('total').textContent = 'Total: ₹' + total;

    const orderTotal = document.getElementById('order-total');
    if (orderTotal) {
        orderTotal.textContent = 'Order Total: ₹' + total;
    }

    saveCart();
}

// Restore cart display
updateCart();

// Checkout
document.getElementById('checkout-form').addEventListener(
    'submit',
    async function(event) {
        event.preventDefault();

        if (cart.length === 0) {
            alert('Your cart is empty! Please add products first.');
            return;
        }

        const name = document.getElementById('customer-name').value;
        const email = document.getElementById('customer-email').value;
        const address = document.getElementById('customer-address').value;

        const orderItems = cart.map(item => ({
            name: item.name,
            quantity: item.quantity
        }));

        try {
            const response = await fetch('/api/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    customerName: name,
                    customerEmail: email,
                    customerAddress: address,
                    items: orderItems
                })
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || 'Unable to place order');
                return;
            }

            document.getElementById('order-message').textContent =
                'Order placed successfully! Order ID: ' +
                data.order.orderId;

            cart = [];
            updateCart();
            document.getElementById('checkout-form').reset();
        } catch (error) {
            alert('Something went wrong. Please try again.');
            console.log(error);
        }
    }
);

// Registration
document.getElementById('register-form').addEventListener(
    'submit',
    async function(event) {
        event.preventDefault();

        const name = document.getElementById('register-name').value;
        const email = document.getElementById('register-email').value;
        const password = document.getElementById('register-password').value;

        const message = document.getElementById('register-message');

        try {
            const response = await fetch('/api/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name, email, password })
            });

            const data = await response.json();

            message.textContent = data.message;
            message.style.color = response.ok ? 'green' : 'red';

            if (response.ok) {
                document.getElementById('register-form').reset();
            }
        } catch (error) {
            message.textContent = 'Registration failed. Please try again.';
            message.style.color = 'red';
        }
    }
);

// Display login status
function displayLoginStatus(name) {
    const status = document.getElementById('login-status');
    const logoutButton = document.getElementById('logout-button');

    if (status) {
        status.textContent = 'Logged in as ' + name;
    }

    if (logoutButton) {
        logoutButton.style.display = 'inline-block';
    }
}

// Login
document.getElementById('login-form').addEventListener(
    'submit',
    async function(event) {
        event.preventDefault();

        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const message = document.getElementById('login-message');

        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (response.ok) {
                message.textContent = data.message;
                message.style.color = 'green';

                displayLoginStatus(data.user.name);
                document.getElementById('login-form').reset();
            } else {
                message.textContent = data.message || 'Login failed.';
                message.style.color = 'red';
            }
        } catch (error) {
            message.textContent = 'Unable to connect to server.';
            message.style.color = 'red';
            console.log(error);
        }
    }
);

// Restore login status after page refresh
async function checkLoginStatus() {
    try {
        const response = await fetch('/api/me');
        const data = await response.json();

        if (data.loggedIn) {
            displayLoginStatus(data.user.name);
        }
    } catch (error) {
        console.log('Could not check login status:', error);
    }
}

checkLoginStatus();

// Logout
const logoutButton = document.getElementById('logout-button');

if (logoutButton) {
    logoutButton.addEventListener('click', async function() {
        try {
            const response = await fetch('/api/logout', {
                method: 'POST'
            });

            const data = await response.json();

            if (response.ok) {
                document.getElementById('login-status').textContent =
                    'You are logged out.';

                logoutButton.style.display = 'none';

                document.getElementById('login-message').textContent =
                    data.message;
            }
        } catch (error) {
            console.log('Logout error:', error);
        }
    });
}
// Back to Top Button
const backToTopButton = document.getElementById('back-to-top');

if (backToTopButton) {
    backToTopButton.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}
// Clear Shopping Cart
const clearCartButton = document.getElementById('clear-cart');

if (clearCartButton) {
    clearCartButton.addEventListener('click', function() {
        if (cart.length === 0) {
            alert('Your cart is already empty!');
            return;
        }

        cart = [];
        saveCart();
        updateCart();

        alert('Your cart has been cleared!');
    });
}
loadProducts();