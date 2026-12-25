const Order = require('./models/Order');
const bcrypt = require('bcryptjs');
const session = require('express-session');
const User = require('./models/User');
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config();

const Product = require('./models/Product');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend
app.use(express.static(path.join(__dirname, 'public')));

// Home page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Get all products
app.get('/api/products', async (req, res) => {
    try {
        const products = await Product.find();
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching products' });
    }
});

// Add a product
app.post('/api/products', async (req, res) => {
    try {
        const newProduct = new Product({
            name: req.body.name,
            price: req.body.price,
            description: req.body.description,
            image: req.body.image
        });

        const savedProduct = await newProduct.save();

        res.status(201).json(savedProduct);
    } catch (error) {
        res.status(400).json({ message: 'Error adding product' });
    }
});

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log('MongoDB Connected Successfully!');

        app.listen(3000, () => {
            console.log('Server running at http://localhost:3000');
        });
    })
    .catch((error) => {
        console.log('MongoDB Connection Error:', error.message);
    });

app.post('/api/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password || password.length < 8) {
            return res.status(400).json({
                message: 'Enter all details. Password must be at least 8 characters.'
            });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                message: 'Email already registered'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name,
            email,
            password: hashedPassword
        });

        await newUser.save();

        res.status(201).json({
            message: 'Registration successful!'
        });

    } catch (error) {
        res.status(500).json({
            message: 'Registration failed'
        });
    }
});

// Place an order
app.post('/api/orders', async (req, res) => {
    try {
        const { customerName, customerEmail, customerAddress, items } = req.body;

        if (!customerName || !customerEmail || !customerAddress ||
            !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                message: 'Please provide all order details'
            });
        }

        let totalAmount = 0;
        let orderItems = [];

        for (const item of items) {
            const product = await Product.findOne({ name: item.name });

            if (!product || !Number.isInteger(item.quantity) || item.quantity < 1) {
                return res.status(400).json({
                    message: 'Invalid product or quantity'
                });
            }

            orderItems.push({
                name: product.name,
                price: product.price,
                quantity: item.quantity
            });

            totalAmount += product.price * item.quantity;
        }

        const newOrder = new Order({
            orderId: 'ORD' + Date.now(),
            customerName,
            customerEmail,
            customerAddress,
            items: orderItems,
            totalAmount
        });

        const savedOrder = await newOrder.save();

        res.status(201).json({
            message: 'Order placed successfully!',
            order: savedOrder
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error placing order'
        });
    }
});
// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000,
        sameSite: 'lax'
    }
}));

app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        req.session.userId = user._id;

        res.json({
            message: 'Login successful!',
            name: user.name
        });

    } catch (error) {
        res.status(500).json({
            message: 'Login failed'
        });
    }
});
