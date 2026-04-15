import { Pool, QueryResult, QueryResultRow } from "pg";

import { env } from "./env";

type PoolClientLike = {
  query: <T extends QueryResultRow>(text: string, values?: unknown[]) => Promise<QueryResult<T>>;
  release: () => void;
};

const pool = new Pool({
  host: env.database.host,
  port: env.database.port,
  database: env.database.name,
  user: env.database.user,
  password: env.database.password
});

export const query = async <T extends QueryResultRow>(
  text: string,
  values?: unknown[]
): Promise<QueryResult<T>> => {
  return pool.query<T>(text, values);
};

export const withTransaction = async <T>(handler: (client: PoolClientLike) => Promise<T>): Promise<T> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const result = await handler(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const testDatabaseConnection = async (): Promise<void> => {
  await query("SELECT 1");
};

export const getDatabasePool = (): Pool => {
  return pool;
};
