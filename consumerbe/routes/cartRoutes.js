const express = require("express");
const CartRoute = express.Router();

const checkAuth = require("../middleware/checkAuth");

//Define Services/End points Maped to Contoller
const { 
  addCart,
  removeCart,
  decreaseCartQty,
  addCartQty,
  getUserCart,
  getCartNumber,
  getAllProducts
} = require("../controller/cartController");

//Define Routes mapped to Services/End Points

CartRoute.get("/getAllProducts", getAllProducts);
CartRoute.get("/get-user-cart-number", checkAuth, getCartNumber);
CartRoute.get("/get-user-cart", checkAuth, getUserCart);
CartRoute.post("/add-cart", checkAuth, addCart);
CartRoute.delete("/remove-cart", checkAuth, removeCart);
CartRoute.post("/add-qty", checkAuth, addCartQty);
CartRoute.post("/decrease-qty", checkAuth, decreaseCartQty);

module.exports = CartRoute;