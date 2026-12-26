import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import directoryRoutes from "./routes/directoryRoutes.js";
import fileRoutes from "./routes/fileRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import checkAuth from "./middlewares/auth.js";
import { connectDB } from "./config/db.js";
import mongoose from "./config/mongoose.js";

try {
  // to connect the app with the database
  const db = await connectDB();

  // app is a function of express
  const app = express();
  const port = 5000;

  // middleware used to parse the cookies coming from client
  app.use(cookieParser());

  // express.json() middleware does the parsing thing on the server side of the json data coming from client side
  app.use(express.json());

  // middleware to solve the cors issue
  app.use(
    cors({
      // to allow the mentioned origin and cookie coming from the origin along the request
      origin: "http://localhost:5173",
      credentials: true,
    }),
  );

  // Middleware to provide the db to all the routes
  app.use((req, res, next) => {
    req.db = db;
    next();
  });

  // organizing routes using express.router(); [middlewares for handling routes]
  // checkAuth is a middleware added to check whether is user is valid or not
  app.use("/directory", checkAuth, directoryRoutes);
  app.use("/file", checkAuth, fileRoutes);
  app.use("/user", userRoutes);

  // global middleware to handle the errors
  app.use((err, req, res, next) => {
    res.status(err.status || 500).json({ err: err.message });
  });

  // equivalent to server.listen() of http module
  app.listen(port, () => {
    console.log(`Server is listening on port ${port}`);
  });
} catch (err) {
  console.log(err.message);
}
