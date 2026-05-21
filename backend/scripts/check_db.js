const mongoose = require('mongoose');
const Product = require('./models/product');

mongoose.connect('mongodb://localhost:27017/ecommerce').then(async () => {
    const products = await Product.find();
    console.log(JSON.stringify(products, null, 2));
    process.exit(0);
}).catch(err => {
    console.error(err);
    process.exit(1);
});
