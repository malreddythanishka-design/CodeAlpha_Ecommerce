
const mongoose = require('mongoose');
require('dotenv').config();

const Product = require('./models/Product');

const products = [
    {
        name: 'Headphones',
        price: 999,
        description: 'High quality wireless headphones',
        image: ''
    },
    {
        name: 'Smart Watch',
        price: 1499,
        description: 'Stylish smart watch',
        image: ''
    },
    {
        name: 'Shoes',
        price: 1999,
        description: 'Comfortable everyday shoes',
        image: ''
    }
];

async function addProducts() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        await Product.deleteMany({});
        await Product.insertMany(products);

        console.log('Products added successfully!');

        await mongoose.disconnect();
    } catch (error) {
        console.log(error);
    }
}

addProducts();
