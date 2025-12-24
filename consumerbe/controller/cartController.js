const asyncHandler = require("../middleware/asyncHandler");
const productModel = require("../model/productModel"); 
const cartModel = require("../model/cartModel");
const axios = require("axios");
const bcrypt = require("bcrypt");
const sendToken = require("../utils/jwt");

const appRoot = require('app-root-path');

const winston = require('winston');

var morgan = require('morgan')


const options = {
  file: {
    level: "debug",
    filename: `${appRoot}/logs/app.log`,
    handleExceptions: true,
    maxsize: 5242880, // 5MB
    maxFiles: 5,
    format: winston.format.combine(
      winston.format.timestamp(),
      winston.format.json()
    ),
  },
  console: {
    level: "debug",
    handleExceptions: true,
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    ),
  },
};
// instantiate a new Winston Logger with the settings defined above
const logger = winston.createLogger({
  transports: [
    new winston.transports.File(options.file),
    new winston.transports.Console(options.console),
  ],
  exitOnError: false, // do not exit on handled exceptions
});

const getAllProducts = async (req, res) => {

logger.log({
  level: 'info',
  message: 'Hello distributed log files!'
});

logger.info('Hello again distributed logs');

 morgan(':method :url :status :res[content-length] - :response-time ms') 
 
  try {
    
    const internalProducts = await productModel.find();    
    const externalResponse = await axios.get(
      "https://ecommerce-backend-new.vercel.app/api/products"
    );


    const externalProducts =  Array.isArray(externalResponse.data) ? externalResponse.data : [];

    console.log("External products fetched:", externalProducts.length);

    // Merge both arrays
    const allProducts = [...internalProducts, ...externalProducts];

    res.status(200).json(allProducts);
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ message: "Failed to fetch products." });
  }
};

/**
 * @swagger
 * /api/setAllProducts:
 *   get:
 *     summary: Retrieve a list of users
 *     description: Retrieve a list of users from the database.
 *     tags:
 *       - Users
 *     produces:
 *       - application/json
 *     responses:
 *       200:
 *         description: An array of user objects.
 *         content:
 *           application/json:
 *             schema:
 *               type: array 
 *       500:
 *         description: Server error.
 */
const setAllProducts = async (req, res) => {
 
  try {
    const usersData = [1,2,3];
    res.status(200).json(usersData);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


const addCart = asyncHandler(async (req, res) => {
  const { userId } = req;
  const { id } = req.body.product;
  const cart = await cartModel.findOne({ user: userId });
  if (cart) {
    const productExist = cart.cartItems.findIndex(
      (item) => item.product.id == id
    );
    if (productExist !== -1) {
      await cartModel.findOneAndUpdate(
        { user: userId, "cartItems.product.id": id },
        { $inc: { "cartItems.$.quantity": 1 } },
        { new: true }
      );
      const updatedProduct = await cartModel.findOne({ user: userId });
      res.status(200).json({
        message: "Added Cart",
        total: updatedProduct?.cartItems?.length,
      });
    } else {
      const addNewProduct = await cartModel.findOneAndUpdate(
        { user: userId },
        { $push: { cartItems: { product: { ...req.body.product } } } },
        { new: true }
      );
      res.status(200).json({
        message: "Added Cart",
        total: addNewProduct?.cartItems?.length,
      });
    }
  } else {
    const product = await cartModel.create({
      user: userId,
      cartItems: [{ product: { ...req.body.product } }],
    });
    res.status(200).json({
      message: "Added Cart",
      total: product?.cartItems?.length,
    });
  }
});

const removeCart = asyncHandler(async (req, res) => {
  const { userId } = req;
  const { id } = req.body;
  const cart = await cartModel.findOne({
    user: userId,
    "cartItems.product.id": id,
  });
  if (cart) {
    const response = await cartModel.findOneAndUpdate(
      {
        user: userId,
        "cartItems.product.id": id,
      },
      { $pull: { cartItems: { "product.id": id } } },
      { new: true }
    );
    res.status(200).json({
      message: "Item removed from cart",
      total: response?.cartItems?.length,
    });
  } else {
    res.status(404);
    throw new Error("item not found");
  }
});

const addCartQty = asyncHandler(async (req, res) => {
  const { userId } = req;
  const { productId } = req.body;
  const cart = await cartModel.findOne({
    user: userId,
    "cartItems.product.id": productId,
  });
  if (cart) {
    await cartModel.findOneAndUpdate(
      { "cartItems.product.id": productId },
      { $inc: { "cartItems.$.quantity": 1 } },
      { new: true }
    );
    res.status(200).json({ message: "Added qty" });
  } else {
    res.status(404);
    throw new Error("Item not found");
  }
});

const decreaseCartQty = asyncHandler(async (req, res) => {
  const { userId } = req;
  const { productId } = req.body;
  const cart = await cartModel.findOne({
    user: userId,
    "cartItems.product.id": productId,
  });
  if (cart) {
    await cartModel.findOneAndUpdate(
      { "cartItems.product.id": productId },
      { $inc: { "cartItems.$.quantity": -1 } },
      { new: true }
    );
    res.status(200).json({ message: "Decreased qty" });
  } else {
    res.status(404);
    throw new Error("Item not found");
  }
});

const getUserCart = asyncHandler(async (req, res) => {
  const { userId } = req;
  const cart = await cartModel.findOne({ user: userId });
  if (!cart) {
    res.status(404);
    throw new Error("Item not found");
  } else {
    res.status(200).json(cart);
  }
});

const getCartNumber = asyncHandler(async (req, res) => {
  const { userId } = req;
  const resPonse = await cartModel.findOne({ user: userId });
  if (resPonse) {
    res.status(200).json(resPonse?.cartItems.length);
  } else res.status(200).json(0);
});

module.exports = {
  addCart,
  removeCart,
  decreaseCartQty,
  addCartQty,
  getUserCart,
  getCartNumber,
  getAllProducts, 
  setAllProducts
  
};
