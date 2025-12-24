const mongoose = require("mongoose");
const userModel = require('./model/userModel');
const { faker } = require('@faker-js/faker');
mongoose.set("strictQuery", true);


const PopulateFakeData = async () => {
    try {
    const { connection } = await mongoose.connect("mongodb://127.0.0.1:27017/shopping-cart");
    console.log(`connected with `, connection.host, connection.port);
    } catch (error) {
      console.error(error);
    }

    const users = [];
    const allowedRole = ["user", "admin"];
  
    for (let i = 0; i < 100; i++) {
      const name = faker.internet.username();      
      const password = faker.internet.password();
      const email = faker.internet.email();
      const role = faker.helpers.arrayElement(allowedRole);

      users.push({
        name,
        email,        
        password,        
        email,
        role
      });
    }

    userModel.insertMany(users)
      .then(docs => console.log(`${docs.length} users have been inserted into the database.`))
      .catch(err => {
        console.error(err);
        console.error(`${err.writeErrors?.length ?? 0} errors occurred during the insertMany operation.`);
      });
  
  };


  const insertUsers = (users) => {
    
    };
PopulateFakeData()


