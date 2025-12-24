
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  
  name: String,
  price: Number,
  
}, {
  collection: 'shopping-cart'  
});

module.exports = mongoose.model('Product', productSchema);