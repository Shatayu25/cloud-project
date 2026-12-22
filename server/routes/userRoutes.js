import express from "express";
import { writeFile } from "node:fs/promises";
import checkAuth from "../middlewares/auth.js";
import directoriesData from "../directoriesDB.json" with { type: "json" };
import usersData from "../usersDB.json" with { type: "json" };
import { Db } from "mongodb";

const router = express.Router();

// to get the logged in details of the user on the frontend
router.get("/", checkAuth, (req, res) => {
  res.status(200).json({
    name: req.user.name,
    email: req.user.email,
  });
});

router.post("/register", async (req, res, next) => {
  const { name, email, password } = req.body;
  const db = req.db;
  // guard clause
  if (!name || !email || !password) {
    return res
      .status(400)
      .json({ message: "Please provide required details!" });
  }
  // guard clause to keep unique email id in the usersDB.json
  const user = await db.collection("users").findOne({ email });
  if (user) {
    return res.status(409).json({ message: "User already exists!" });
  }
  try {
    // root directory referring to individual user; returns object with acknowledged true and the insertedId
    const dirCollection = db.collection("directories");
    const userRootDir = await dirCollection.insertOne({
      name: `root-${email}`,
      parentDirId: null,
      files: [],
      directories: [],
    });
    const rootDirId = userRootDir.insertedId;

    // user directory
    const createdUser = await db.collection("users").insertOne({
      name,
      email,
      password,
      rootDirId,
    });
    const userId = createdUser.insertedId;
    // to add the usedId to the directories collection
    await dirCollection.updateOne({ _id: rootDirId }, { $set: { userId } });
    return res.status(201).json({ message: "User registered successfully!" });
  } catch (err) {
    next(err);
  }
});

// as user is writing its credentials inside the form in client; data will be sent from the client to the server hence post request is used instead of get
router.post("/login", async (req, res, next) => {
  const db = req.db;
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Please provide required Details!" });
    }
    // to check whether the user is valid or not
    const userData = await db.collection("users").findOne({ email, password });
    // guard clause
    if (!userData) {
      return res.status(400).json({ message: "Invalid Credentials" });
    }
    // cookie based login
    // it is a buffer; hence toString() is used
    res.cookie("uid", userData._id.toString(), {
      // to avoid any attack by using javascript from the cross-origin to take the cookie using document.cookie() on the browser
      httpOnly: true,
      // cookie will auto-expire after 1 week
      maxAge: 60 * 60 * 1000 * 24 * 7,
    });
    res.json({ message: "Logged In" });
  } catch (err) {
    next(err);
  }
});

// to logout the user
router.post("/logout", (req, res) => {
  res.cookie("uid", "", {
    maxAge: 0,
  });
  // is it recommended to sent no content response and empty body as response
  res.status(204).end();
});

export default router;
