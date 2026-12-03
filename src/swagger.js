const path = require('path');
const swaggerJsdoc = require('swagger-jsdoc');
const routesPath = path.join(__dirname, 'routes').split(path.sep).join('/');

const options = {
    definition: {
        openapi: '3.0.0',

        info: {
            title: 'Tyrimas REST API',
            version: '1.0.0',
            description: 'REST API apklausų, klausimų ir atsakymų valdymui'
        },

        servers: [
            {
                url: process.env.RENDER_EXTERNAL_URL || `http://localhost:${process.env.PORT || 3000}`,
                description: process.env.RENDER_EXTERNAL_URL ? 'Publikuotas serveris' : 'Lokalus serveris'
            }
        ],

        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT'
                }
            }
        }
    },

    apis: [`${routesPath}/*.js`]
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;