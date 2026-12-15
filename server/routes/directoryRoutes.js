import express from "express";
import { mkdir, readdir, stat } from "fs/promises";
import path from "path";

const router = express.Router();

//*****READ operation*****//
// to serve directory
// ? is for optional routing; when dirname will not exists; it ll still run for /directory
// app.get("/directory/:dirname?", async (req, res) => {
// optional wildcard routing ; will work for both cases; /directory as well as /directory/anything
router.get("/?*", async (req, res) => {
  // const { 0: dirname } = req.params;
  // to solve the path vulnerability issue
  const dirPath = path.join("/", req.params[0]);
  // in the case when on root page the dirname will not exist
  try {
    const fullDirPath = `./storage/${dirPath ? dirPath : ""}`;
    const filesList = await readdir(fullDirPath);
    // to check whether a item in the storage folder is a file or directory
    const resData = [];
    for (const item of filesList) {
      const stats = await stat(`${fullDirPath}/${item}`);
      resData.push({ name: item, isDirectory: stats.isDirectory() });
    }
    // console.log(resData);
    res.json(resData);
  } catch (err) {
    res.json({ err: err.message });
  }
});

//*****CREATE operation*****//
router.post("/?*", async (req, res) => {
  // const { 0: dirname } = req.params;
  // to solve the path vulnerability issue
  const dirPath = path.join("/", req.params[0]);
  try {
    await mkdir(path.join("./storage", dirPath));
    res.json({ message: "Directory created Successfully!" });
  } catch (err) {
    // to show the error message in the console tab of devtools.
    res.status(400).json({ err: err.message });
  }
});

export default router;
