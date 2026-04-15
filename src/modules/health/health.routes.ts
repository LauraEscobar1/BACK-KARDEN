import { Router } from "express";

import { asyncHandler } from "../../common/utils/asyncHandler";
import { HealthController } from "./health.controller";

const healthController = new HealthController();

export const healthRouter = Router();

/**
 * @swagger
 * tags:
 *   - name: Health
 *     description: API and database health endpoints
 */

/**
 * @swagger
 * /api/health:
 *   get:
 *     summary: Check if the API is running
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: API is running correctly
 */
healthRouter.get("/", (request, response) => {
  healthController.getApiHealth(request, response);
});

/**
 * @swagger
 * /api/health/db:
 *   get:
 *     summary: Check if the database connection is working
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Database connection is working
 */
healthRouter.get(
  "/db",
  asyncHandler(async (request, response) => {
    await healthController.getDatabaseHealth(request, response);
  })
);
