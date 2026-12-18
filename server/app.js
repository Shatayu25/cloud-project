import express from "express";
import cors from "cors";
import directoryRoutes from "./routes/directoryRoutes.js";
import fileRoutes from "./routes/fileRoutes.js";
import userRoutes from "./routes/userRoutes.js";

// app is a function of express
const app = express();
const port = 5000;

// express.json() middleware does the parsing thing on the server side of the json data coming from client side
app.use(express.json());

// middleware to solve the cors issue
app.use(cors());


// organizing routes using express.router(); [middlewares for handling routes]
app.use("/directory", directoryRoutes);
app.use("/file", fileRoutes);
app.use("/user", userRoutes);

// global middleware to handle the errors
app.use((err, req, res, next) => {
  res.status(err.status || 500).json({ err: err.message });
});


// equivalent to server.listen() of http module
app.listen(port, () => {
  console.log(`Server is listening on port ${port}`);
});
