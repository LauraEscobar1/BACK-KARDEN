import path from "path";

import swaggerJSDoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

const swaggerDefinition: swaggerJSDoc.Options["definition"] = {
  openapi: "3.0.3",
  info: {
    title: "Karden Music API",
    version: "1.0.0",
    description: "Phase 1 backend foundation for a web music application."
  },
  servers: [
    {
      url: "http://localhost:3000",
      description: "Local development server"
    }
  ]
};

const swaggerOptions: swaggerJSDoc.Options = {
  definition: swaggerDefinition,
  apis: [path.join(__dirname, "../modules/**/*.routes.{ts,js}")]
};

export const swaggerSpec = swaggerJSDoc(swaggerOptions);
export { swaggerUi };
