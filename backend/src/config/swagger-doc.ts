import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { config } from './env.js';

const options: swaggerJsdoc.Options = {
    definition: {
        openapi: '3.1.1',
        info: {
            title: 'EventHub Backend API',
            version: '1.0.0',
            description:
                'Backend API for EventHub, the event registration and digital ticketing platform',
            contact: {
                name: "EventHub Backend Team (Team Echo)"
            }
        },
        servers: [
            {
                url: `http://localhost:${config.port}`,
                description: 'Development server',
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                },
            },
        },
    },
    // Document endpoints with @swagger JSDoc comments inside each module's routes file
    apis: ['./src/modules/**/*.routes.ts'],
};

export const specs = swaggerJsdoc(options);
export { swaggerUi };
