const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Nidaa API',
      version: '1.0.0',
      description: 'RESTful API for preserving and exposing Tunisia\'s Islamic intangible heritage',
      contact: {
        name: 'Nidaa API Support',
        url: 'https://github.com/chafikhajji/nidaa-API'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server'
      },
      {
        url: 'https://nidaa-api.onrender.com',
        description: 'Production server'
      }
    ],
    components: {
      securitySchemes: {
        ApiKeyAuth: {
          type: 'apiKey',
          in: 'header',
          name: 'x-api-key',
          description: 'API key for authentication'
        }
      }
    },
    tags: [
      { name: 'Health', description: 'Health check endpoints' },
      { name: 'Mosques', description: 'Mosque resources' },
      { name: 'Adhan', description: 'Adhan (call to prayer) archive' },
      { name: 'Intangible', description: 'Intangible heritage practices' },
      { name: 'Temporal', description: 'Temporal patterns and rhythms' },
      { name: 'Transmission', description: 'Knowledge transmission chains' }
    ]
  },
  apis: ['./src/routes/*.js', './src/app.js'] // Path to API docs
};

module.exports = swaggerJsdoc(options);