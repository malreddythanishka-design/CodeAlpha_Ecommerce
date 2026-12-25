console.log("ShopEase JavaScript loaded");
// Load products from MongoDB
async function loadProducts() {
    try {
        const response = await fetch('/api/products');
        const products = await response.json();

        const productList = document.getElementById('product-list');

        productList.innerHTML = '';

        products.forEach(function(product) {
            const card = document.createElement('div');

            card.className = 'product';

            card.innerHTML = `
                <h3>${product.name}</h3>
                <p>${product.description || ''}</p>
                <p>Price: ₹${product.price}</p>
                <button onclick="addToCart('${product.name}', ${product.price})">
                    Add to Cart
                </button>
            `;

            productList.appendChild(card);
        });

    } catch (error) {
        console.log('Error loading products:', error);
    }
}

loadProducts();

let cart = [];

// Add product to cart
function addToCart(name, price) {
    let existingProduct = cart.find(item => item.name === name);

    if (existingProduct) {
        existingProduct.quantity++;
    } else {
        cart.push({
            name: name,
            price: price,
            quantity: 1
        });
    }

    updateCart();
}

// Increase quantity
function increaseQuantity(name) {
    let product = cart.find(item => item.name === name);
    product.quantity++;
    updateCart();
}

// Decrease quantity
function decreaseQuantity(name) {
    let product = cart.find(item => item.name === name);

    if (product.quantity > 1) {
        product.quantity--;
    } else {
        removeFromCart(name);
        return;
    }

    updateCart();
}

// Remove product completely
function removeFromCart(name) {
    cart = cart.filter(item => item.name !== name);
    updateCart();
}

// Update cart display
function updateCart() {
    const cartItems = document.getElementById('cart-items');
    cartItems.innerHTML = '';

    let total = 0;
    let count = 0;

    cart.forEach(function(item) {
        let li = document.createElement('li');

        li.innerHTML = `
            ${item.name} - ₹${item.price}
            <button onclick="decreaseQuantity('${item.name}')">−</button>
            <span>${item.quantity}</span>
            <button onclick="increaseQuantity('${item.name}')">+</button>
            <button onclick="removeFromCart('${item.name}')">Remove</button>
        `;

        cartItems.appendChild(li);

        total += item.price * item.quantity;
        count += item.quantity;
    });

    document.getElementById('cart-count').textContent = count;

    document.getElementById('total').textContent =
        'Total: ₹' + total;
}

// Checkout form

document.getElementById('checkout-form').addEventListener('submit', async function(event) {
    event.preventDefault();

    if (cart.length === 0) {
        alert('Your cart is empty! Please add products first.');
        return;
    }

    let name = document.getElementById('customer-name').value;
    let email = document.getElementById('customer-email').value;
    let address = document.getElementById('customer-address').value;

    let orderItems = cart.map(function(item) {
        return {
            name: item.name,
            quantity: item.quantity
        };
    });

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
            'Order placed successfully! Order ID: ' + data.order.orderId;

        cart = [];
        updateCart();
        document.getElementById('checkout-form').reset();

    } catch (error) {
        alert('Something went wrong. Please try again.');
        console.log(error);
    }
});

// User Registration
document.getElementById('register-form').addEventListener('submit', async function(event) {
    event.preventDefault();

    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;

    try {
        const response = await fetch('/api/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name: name,
                email: email,
                password: password
            })
        });

        const data = await response.json();

        document.getElementById('register-message').textContent =
            data.message;
        console.log("Registration response:", data);
        if (response.ok) {
            document.getElementById('register-form').reset();
        }

    } catch (error) {
        document.getElementById('register-message').textContent =
            'Registration failed. Please try again.';
    }
});


// User Login
document.getElementById('login-form').addEventListener('submit', async function(event) {
    event.preventDefault();

    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const data = await response.json();

        document.getElementById('login-message').textContent =
            data.message;

        if (response.ok) {
            document.getElementById('login-form').reset();
        }

    } catch (error) {
        document.getElementById('login-message').textContent =
            'Login failed. Please try again.';
    }
});
