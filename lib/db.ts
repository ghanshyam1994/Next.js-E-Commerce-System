import { MongoClient, Db } from "mongodb";

const uri = process.env.MONGODB_URI!;

if (!uri) {
  throw new Error(
    "MONGODB_URI is not defined"
  );
}

declare global {
  var _mongoClient:
    | MongoClient
    | undefined;
}

const client =
  global._mongoClient ??
  new MongoClient(uri);

if (process.env.NODE_ENV !== "production") {
  global._mongoClient = client;
}

export async function getDatabase(): Promise<Db> {
  await client.connect();

  return client.db(
    process.env.MONGODB_DB
  );
}

export { client };