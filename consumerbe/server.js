//import morgan from 'morgan';
const morgan = require("morgan");
const express = require("express");

const logger = require('./utils/logger'); // import Winston logger



const pathToSwaggerUi = require('swagger-ui-dist').absolutePath()
const cors = require("cors");
require("dotenv").config();
const connectDB = require("./config/db");
console.log("PORT from env:", process.env.PORT);
//const parseJson = require("./config/errorhandler");
const userRoutes = require("./routes/userRoutes");
const cartRoutes = require('./routes/cartRoutes');

const cookieParser = require("cookie-parser");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const fs = require('fs');
const path = require('path');
const swaggerUi = require('swagger-ui-express');
const swaggerSpecs = require('./swaggerOptions'); // Import your swagger options




const accessLogStream = fs.createWriteStream(path.join(__dirname, 'access.log'), { flags: 'a' });

connectDB();

const app = express();

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
  methods: "GET,POST,PUT,DELETE,PATCH,OPTIONS",
}));

app.options("*", cors({
  origin: "http://localhost:5173",
  credentials: true
}));

// const SwaggerUI = require('swagger-ui')

// SwaggerUI({
//   dom_id: '#myDomId'
// })


// morgan.token('host', function(req, res) {
// return req.hostname;
// });

   

morgan.token('res-content-type', (req, res) => res.getHeader('Content-Type') || 'none');
morgan.token('req-content-type', (req) => req.headers['content-type'] || 'none');
 app.use(
   // Serve Swagger UI
  '/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpecs),
  //express.static(pathToSwaggerUi),
  //morgan('tiny'),
  //morgan(':method :host :status :res[content-length] - :response-time ms'),
  //morgan(':method :host :status :param[id] :res[content-length] - :response-time ms'),
//   morgan(':method :url :status :res[content-length] - :response-time ms | res-type=:res-content-type | req-type=:req-content-type',
//     {
//     stream: accessLogStream}),

//   cors({
//     origin: "http://localhost:5173",
//     credentials: true,
//     methods: "PUT,POST,GET,DELETE,PATCH,HEAD",
//   })
 );

// morgan.token('param', function(req, res, param) {
// return req.params[param];
// });

// app.use(function(req, res, next) {
//   res.header("Access-Control-Allow-Origin", "*");
//   res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
//   next();
// });

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use('/api/user/login', morgan(':method :url :status :res[content-length] - :response-time ms', {
  stream: {
    write: (message) => logger.info(message.trim())
  }
}));

app.use("/api/user", userRoutes);
app.use("/api/cart", cartRoutes);
app.get("/ping", (req, res) => {
  res.send("pong");
});

app.use(notFound);
app.use(errorHandler);




app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});
