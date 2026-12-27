
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const bcrypt = require('bcryptjs');
const session = require('express-session');
require('dotenv').config();

const Product = require('./models/Product');
const Order = require('./models/Order');
const User = require('./models/User');

const app = express();

// Basic middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session middleware MUST come before API routes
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

// Serve frontend
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Get products
app.get('/api/products', async (req, res) => {
    try {
        const products = await Product.find();
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching products' });
    }
});

// Add product
app.post('/api/products', async (req, res) => {
    try {
        const newProduct = new Product({
            name: req.body.name,
            price: req.body.price,
            description: req.body.description,
            image: req.body.image,
            category: req.body.category
        });

        const savedProduct = await newProduct.save();
        res.status(201).json(savedProduct);
    } catch (error) {
        res.status(400).json({ message: 'Error adding product' });
    }
});

// Register user
app.post('/api/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password || password.length < 8) {
            return res.status(400).json({
                message: 'Enter all details. Password must be at least 8 characters.'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const existingUser = await User.findOne({ email: normalizedEmail });

        if (existingUser) {
            return res.status(400).json({
                message: 'Email already registered'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await new User({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword
        }).save();

        res.status(201).json({
            message: 'Registration successful!'
        });
    } catch (error) {
        res.status(500).json({ message: 'Registration failed' });
    }
});

// Login user
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Enter your email and password'
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        req.session.userId = user._id.toString();

        res.json({
            message: 'Login successful!',
            user: {
                name: user.name
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Login failed' });
    }
});

// Check current login status
app.get('/api/me', async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.json({ loggedIn: false });
        }

        const user = await User.findById(req.session.userId);

        if (!user) {
            return res.json({ loggedIn: false });
        }

        res.json({
            loggedIn: true,
            user: { name: user.name }
        });
    } catch (error) {
        res.status(500).json({ message: 'Unable to check login status' });
    }
});

// Logout user
app.post('/api/logout', (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                message: 'Logout failed'
            });
        }

        res.clearCookie('connect.sid');
        res.json({ message: 'Logged out successfully!' });
    });
});

// Place order
app.post('/api/orders', async (req, res) => {
    try {
        const {
            customerName,
            customerEmail,
            customerAddress,
            items
        } = req.body;

        if (!customerName || !customerEmail || !customerAddress ||
            !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                message: 'Please provide all order details'
            });
        }

        let totalAmount = 0;
        const orderItems = [];

        for (const item of items) {
            const product = await Product.findOne({ name: item.name });

            if (!product || !Number.isInteger(item.quantity) ||
                item.quantity < 1) {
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

        const savedOrder = await new Order({
            orderId: 'ORD' + Date.now(),
            customerName,
            customerEmail,
            customerAddress,
            items: orderItems,
            totalAmount
        }).save();

        res.status(201).json({
            message: 'Order placed successfully!',
            order: savedOrder
        });
    } catch (error) {
        res.status(500).json({ message: 'Error placing order' });
    }
});

// Connect database and start server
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
