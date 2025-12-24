const express = require("express");
const userRoutes = express.Router();
const checkAuth = require("../middleware/checkAuth");


//Define Services/End points Maped to Contoller
const {
  getUser,
  createUser,
  updateOrCreateUser,
  deleteUser,
  login,
  register,
  getProfile,
  logout,
  getUsers
} = require("../controller/userController");

//Define Routes mapped to Services/End Points
userRoutes.post("/register", register);
userRoutes.post("/login", login);
userRoutes.get("/profile", checkAuth, getProfile); 


userRoutes.post("/logout", logout);


//This will create New User
userRoutes.post(createUser);
//This will get user Ddetails
userRoutes.get("/:id",getUser);
//This will Create new Document if it does not exist and will update the Document if it exists.
 userRoutes.put("/:id",updateOrCreateUser); 
 //This will delete User
 userRoutes.delete("/:id",deleteUser);
 //This will get List of users
userRoutes.get("/",getUsers);


module.exports = userRoutes;
