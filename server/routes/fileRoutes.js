import express from "express";
import { createWriteStream } from "fs";
import { rename, rm } from "fs/promises";
import path from "path";

const router = express.Router();

// to serve file
// app.get("/files/:filename", (req, res) => {
// * is the wild card routing for deep level nesting
router.get("/*", (req, res) => {
  // const { 0: filePath } = req.params;
  // to solve the path vulnerability issue
  const filePath = path.join("/", req.params[0]);
  // to enable the download feature
  if (req.query.action === "download") {
    res.set("Content-Disposition", "attachment");
  }
  // res.sendFile() requires an absolute path; import.meta.dirname gives the absolute path of this file's directory
  // res.sendFile(`${import.meta.dirname}/storage/${filePath}`, (err) => {
  res.sendFile(path.join(process.cwd(), "storage", filePath), (err) => {
    if (err) {
      res.json({ err: err.message });
    }
  });
});

router.post("/*", (req, res) => {
  // const { 0: filename } = req.params;
  // to solve the path vulnerability issue
  const filePath = path.join("/", req.params[0]);
  try {
    const writeStream = createWriteStream(path.join("./storage", filePath));
    req.pipe(writeStream);
    writeStream.on("finish", () => {
      res.json({ message: "File Uploaded successfully" });
    });
  } catch (err) {
    res.status(400).json({ err: err.message });
  }
});

//*****UPDATE operation*****//
router.patch("/*", async (req, res) => {
  // const { 0: filename } = req.params;
  // to solve the path vulnerability issue
  const filePath = path.join("/", req.params[0]);
  // path.dirname() keeps the dirname and remove the basename
  const parentDirName = path.dirname(filePath);
  try {
    await rename(
      path.join("./storage", filePath),
      path.join(
        "./storage",
        parentDirName,
        path.basename(req.body.newFilename),
      ),
    );
    res.json({ message: "File renamed Successfully!" });
  } catch (err) {
    console.log(err);
    res.status(400).json({ err: err.message });
  }
});

//*****DELETE operation*****//
router.delete("/*", async (req, res) => {
  // const { 0: filename } = req.params;
  // to solve the path vulnerability issue
  const filePath = path.join("/", req.params[0]);
  try {
    // to delete the directories as well, add recursive: true option
    await rm(path.join("./storage", filePath), { recursive: true });
    res.status(204).json({ message: "File deleted successfully!" });
  } catch (err) {
    console.log(err);
    res.end("File not found!");
  }
});

export default router;
