const asyncHandler = require("../middleware/asyncHandler");
const userModel = require("../model/userModel");
//const cartModel = require("../model/cartModel");
const bcrypt = require("bcrypt");
const sendToken = require("../utils/jwt");
const logger = require("../utils/logger"); // Winston logger


/**
 * @swagger
 * /user/login:
 *   post:
 *     summary: Login an User.
 *     description: Login an User.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 description: The user's unique email
 *               password:
 *                 type: string
 *                 format: password
 *                 description: The user's password
 *     tags:
 *       - Users
 *     produces:
 *       - application/json
 *     responses:
 *       200:
 *         description: User Logged in sucessfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: array 
 *       500:
 *         description: Server error.
 */

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    logger.warn(`Login failed - missing credentials`);
    return res.status(401).json({ success: false, message: "Invalid Credential" });
  }

  const isExist = await userModel.findOne({ email });

  if (!isExist) {
    logger.warn(`Login failed - user not found: ${email}`);
    return res.status(401).json({ success: false, message: "Invalid Credential" });
  }
  const ip = req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress;
const userAgent = req.headers['user-agent'];

logger.info(`Login attempt - email: ${email}, IP: ${ip}, Agent: ${userAgent}`);


  const checkPassword = await isExist.verifyPassword(password);

  if (checkPassword) {
    logger.info(`Login successful for: ${email}`);
    sendToken(isExist, res);
  } else {
    logger.warn(`Login failed - wrong password for: ${email}`);
    return res.status(400).json({ success: false, message: "Invalid Credential" });
  }
});


const register = asyncHandler(async (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password || !name) {
    res.status(401).json({ success: false, message: "Invalid credential" });
  }
  const isExist = await userModel.findOne({ email });
  if (!isExist) {
    const newUser = await userModel.create(req.body);
    sendToken(newUser, res);
  } else {
    res.status(400).json({ success: false, message: "Mail already exists" });
  }
});
const getProfile = async (req, res) => {
  try {
    const user = await userModel.findById(req.userId).select("-password"); 
    if (!user) return res.status(404).json({ message: "User not found" });

    res.status(200).json(user);
  } catch (err) {
    console.error("Error fetching profile:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};
const updateOrCreateUser = async (req, res) => {
    //Id to be passed as part of url
    const id = req.params.id;
		
		//Complete list of parameers to be passed as Body Parameters
    const userData = req.body;
  try {
   
   const updatedUserModel = await userModel.findByIdAndUpdate(
            id,
            userData,
			      // 'new: true' returns the updated doc
			     //'runValidators: true' runs schema validators
			    //upsert: If true, creates the document if it doesn’t exist. Defaults to false
            { new: true, runValidators: true,upsert: true } 
        );
       res.status(200).json(updatedUserModel);
  } catch (err) {

     if (err.code === 11000) 
     {
        const errorMessage = handleError(err);
        res.status(500).json({ message: errorMessage,code:err.code });
     }
    
}
};

const getUser = async (req, res) => {
  //Id to be passed as part of url
  const id = req.params.id;
  //console.log(id);
  
try {
  
     const userData = await userModel.findById(id);
     if(!userData)
      return res.status(404).json({ message: 'User not found' });
    else
     res.status(200).json(userData);
} catch (err) {

  res.status(400).json({ success: false, message: "user Does not Exist" });
  
}
};
const getUsers = async (req, res) => {
   
try {
      const page = parseInt(req.body.page) || 1;
      //console.log(page);
      const limit = parseInt(req.body.limit) || 10;
      const searchTerm = req.body.search || '';
     // const skip = (page - 1) * limit;

     const skip = 10;

      // Build search query
      const query = {};
    if (searchTerm) {
        query.fieldName = { $regex: new RegExp(searchTerm, 'i') }; // Case-insensitive search
    }
      //const searchQuery = searchTerm ? { name: { $regex: searchTerm, $options: 'i' } } : {};     
      // Find Users with search and pagination
      const tUsers = await userModel.find().limit(limit).skip(skip);
    
     // Get total count for pagination metadata
      const totalUsers = await userModel.find().countDocuments();
     
  res.status(200).json({
    tUsers,
    pagination: {
        total_results: totalUsers,
        current_page: page,
        limit: limit,
        total_pages: Math.ceil(totalUsers / limit)
    }
});
     
} catch (err) {

  res.status(400).json({ success: false, message: "user Does not Exist" });  
}
};
const createUser = asyncHandler(async (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password || !name) {
    res.status(401).json({ success: false, message: "Invalid Data"});
  }
  const isExist = await userModel.findOne({ email });
  if (!isExist) {
    const newUser = await userModel.create(req.body);    
  } else {
    res.status(400).json({ success: false, message: "Email already exists" });
  }
});
const deleteUser = asyncHandler(async (req, res) => {
  //Id to be passed as part of url
  const id = req.params.id;

  if (!id) {
    res.status(401).json({ success: false, message: "Invalid ID"});
  }
  const deletedUser = await userModel.findById(id);
  if (!deletedUser) {
    res.status(400).json({ success: false, message: "User Does Not Exist: ",deletedUser }); 
  } 
  else 
  {    
    res.status(400).json({ success: false, message: "User deleted successfully: ",deletedUser });
  }
});

function handleError(error)
{
     const regex = /index: (.+?) dup key:/;
    const match = error.message.match(regex);
    if (match && match[1]) {
      // The index name is usually fieldName_1 for single-field unique indexes
      const indexName = match[1];
      const fieldName = indexName.replace(/_1$/, ''); // Remove _1 to get the field name
      console.error(`Duplicate key error on field: ${fieldName}`);
      return `Duplicate key error on field: ${fieldName}`;
    }
}
const logout = asyncHandler(async (req, res) => {
  res.cookie("token", "", { httpOnly: true, expires: new Date(0) });
  res.status(200).json({ message: "Logout successfully" });
});


module.exports = {
  login,
  register,
  logout,
  getProfile,
  updateOrCreateUser,
  getUser,
  createUser,
  deleteUser,
  getUsers
};
