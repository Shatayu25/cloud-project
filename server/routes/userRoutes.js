import express from "express";
import { writeFile } from "node:fs/promises";
import directoriesData from "../directoriesDB.json" with { type: "json" };
import usersData from "../usersDB.json" with { type: "json" };

const router = express.Router();

router.post("/register", async (req, res, next) => {
  const userId = crypto.randomUUID();
  const { name, email, password } = req.body;

  // guard clause to keep unique email id in the usersDB.json
  const foundIndex = usersData.findIndex((user) => user.email === email);
  if (foundIndex !== -1) {
    return res.status(409).json({ message: "User already exists!" });
  }

  const dirId = crypto.randomUUID();
  // root directory referring to individual user
  directoriesData.push({
    id: dirId,
    name: `root-${email}`,
    userId,
    parentDirId: null,
    files: [],
    directories: [],
  });
  // user directory
  usersData.push({
    id: userId,
    name,
    email,
    password,
    rootDirId: dirId,
  });
  try {
    await writeFile("./directoriesDB.json", JSON.stringify(directoriesData));
    await writeFile("./usersDB.json", JSON.stringify(usersData));
    return res.status(201).json({ message: "User registered successfully!" });
  } catch (err) {
    next(err);
  }
});

export default router;
