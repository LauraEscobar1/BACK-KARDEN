import { createApp } from "./app";
import { env } from "./config/env";
import { testDatabaseConnection } from "./config/database";

const bootstrap = async (): Promise<void> => {
  await testDatabaseConnection();

  const app = createApp();

  app.listen(env.port, () => {
    console.log(`Server running on port ${env.port}`);
    console.log(`Swagger UI available at http://localhost:${env.port}/api-docs`);
  });
};

bootstrap().catch((error: unknown) => {
  console.error("Failed to start server", error);
  process.exit(1);
});
