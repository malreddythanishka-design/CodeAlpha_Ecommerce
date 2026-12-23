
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
document.getElementById('checkout-form').addEventListener('submit', function(event) {
    event.preventDefault();

    if (cart.length === 0) {
        alert('Your cart is empty! Please add products first.');
        return;
    }

    let name = document.getElementById('customer-name').value;
    let email = document.getElementById('customer-email').value;
    let address = document.getElementById('customer-address').value;

    let total = 0;

    cart.forEach(function(item) {
        total += item.price * item.quantity;
    });

    let orderId = 'ORD' + Date.now();

    document.getElementById('order-message').innerHTML = `
        <h3>Order Placed Successfully!</h3>
        <p>Thank you, ${name}!</p>
        <p>Order ID: ${orderId}</p>
        <p>Email: ${email}</p>
        <p>Delivery Address: ${address}</p>
        <p>Total Amount: ₹${total}</p>
    `;

    cart = [];
    updateCart();

    document.getElementById('checkout-form').reset();
});
