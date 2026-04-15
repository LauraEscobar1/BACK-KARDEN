import dotenv from "dotenv";

dotenv.config();

const requireEnv = (name: string): string => {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is required.`);
  }

  return value;
};

const parseNumber = (name: string, value: string, defaultValue?: number): number => {
  const resolvedValue = value || String(defaultValue ?? "");
  const parsed = Number(resolvedValue);

  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error(`${name} must be a valid positive integer.`);
  }

  return parsed;
};

export const env = {
  port: parseNumber("PORT", process.env.PORT ?? "3000"),
  database: {
    host: requireEnv("DB_HOST"),
    port: parseNumber("DB_PORT", requireEnv("DB_PORT")),
    name: requireEnv("DB_NAME"),
    user: requireEnv("DB_USER"),
    password: requireEnv("DB_PASSWORD")
  }
};
