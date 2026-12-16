import express from "express";
import { mkdir } from "fs/promises";
import path from "path";
import directoriesData from "../directoriesDB.json" with { type: "json" };
import filesData from "../filesDB.json" with { type: "json" };

const router = express.Router();

//*****READ operation*****//
// id will be optional, as for root directory no id is required;
router.get("/:id?", async (req, res) => {
  const { id } = req.params;
  // to handle when the user is on the root page
  if (!id) {
    const directoryData = directoriesData[0];
    const files = directoryData.files.map((fileId) =>
      filesData.find((file) => file.id === fileId),
    );
    res.json({ ...directoryData, files });
  } else {
    const directoryData = directoriesData.find(
      (directoryData) => directoryData.id === id,
    );
    res.json(directoryData);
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
