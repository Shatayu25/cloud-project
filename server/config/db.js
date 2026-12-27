import mongoose from "mongoose";

// to use the db object inside the routes
export async function connectDB() {
  try {
    await mongoose.connect("mongodb://127.0.0.1:27017/storageApp");
    console.log("Database Connected!");
  } catch (err) {
    console.log(err);
    console.log("Could not connect to the Database");
    process.exit(1);
  }
}

// to gracefully disconnect the server
process.on("SIGINT", async () => {
  await mongoose.disconnect();
  console.log("Client disconnected!");
  process.exit(0);
});
