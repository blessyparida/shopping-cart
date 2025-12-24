const swaggerJsdoc = require('swagger-jsdoc');

const options = {
     swaggerDefinition: 
     {
            openapi: '3.0.0',
            info: {
            title: 'My API Documentation',
            version: '1.0.0',
            description: 'A sample API for demonstration purposes',
    },
servers: [
 {
 url: 'http://localhost:2060/api', // Replace with your server URL
          },
        ],
      },

apis: ['./routes/*.js','./controller/*.js'], // Path to your API route files containing JSDoc comments
    };
const specs = swaggerJsdoc(options);

module.exports = specs;
