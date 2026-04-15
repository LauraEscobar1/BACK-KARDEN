import { Request, Response } from "express";

import { query } from "../../config/database";

export class HealthController {
  public getApiHealth(_request: Request, response: Response): void {
    response.json({
      status: "ok",
      service: "api"
    });
  }

  public async getDatabaseHealth(_request: Request, response: Response): Promise<void> {
    await query("SELECT 1 AS connection_status");

    response.json({
      status: "ok",
      service: "database"
    });
  }
}
