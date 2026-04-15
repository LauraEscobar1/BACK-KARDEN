import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";

import { swaggerSpec, swaggerUi } from "./docs/swagger";
import { errorHandler } from "./middlewares/errorHandler";
import { notFoundHandler } from "./middlewares/notFoundHandler";
import { apiRouter } from "./routes";

export const createApp = (): express.Express => {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: "10mb" }));
  app.use(morgan("dev"));

  app.get("/", (_request, response) => {
    response.json({
      name: "Karden Music API",
      version: "1.0.0",
      documentation: "/api-docs"
    });
  });

  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  app.use("/api", apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
