import { MongoClient } from "mongodb";

export const client = new MongoClient("mongodb://127.0.0.1:27017/storageApp");

// to use the db object inside the routes
export async function connectDB() {
  await client.connect();
  const db = client.db();
  console.log("Database connected");
  return db;
}

// to gracefully disconnect the server
process.on("SIGINT", async () => {
  await client.close();
  console.log("Client disconnected!");
  process.exit(0);
});
