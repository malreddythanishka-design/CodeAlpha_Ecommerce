
const mongoose = require('mongoose');
require('dotenv').config();

const Product = require('./models/Product');

const products = [
    {
        name: 'Headphones',
        price: 999,
        description: 'High quality wireless headphones',
        image: '',
        category: 'Electronics'
    },
    {
        name: 'Smart Watch',
        price: 1499,
        description: 'Stylish smart watch',
        image: '',
        category: 'Electronics'
    },
    {
        name: 'Shoes',
        price: 1999,
        description: 'Comfortable everyday shoes',
        image: '',
        category: 'Footwear'
    }
];

async function addProducts() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        for (const product of products) {
    await Product.updateOne(
        { name: product.name },
        { $set: product },
        { upsert: true }
    );
}

        console.log('Products added successfully!');

        await mongoose.disconnect();
    } catch (error) {
        console.log(error);
    }
}

addProducts();
