import express from "express";
import { writeFile } from "node:fs/promises";
import directoriesData from "../directoriesDB.json" with { type: "json" };
import filesData from "../filesDB.json" with { type: "json" };

const router = express.Router();

//*****READ operation*****//
// id will be optional, as for root directory no id is required;
router.get("/:id?", async (req, res) => {
  const { id } = req.params;
  try {
    const directoryData = id
      ? directoriesData.find((directoryData) => directoryData.id === id)
      : directoriesData[0];
    const files = directoryData.files.map((fileId) =>
      filesData.find((file) => file.id === fileId),
    );
    const directories = directoryData.directories.map((dirId) =>
      directoriesData.find((directory) => directory.id === dirId),
    );
    res.json({ ...directoryData, files, directories });
  } catch (err) {
    res.json({ err: err.message });
  }
});

//*****CREATE operation*****//
router.post("/:parentDirId?", async (req, res) => {
  const parentDirId = req.params.parentDirId || directoriesData[0].id;
  const { dirname } = req.headers;
  const id = crypto.randomUUID();
  // const { 0: dirname } = req.params;
  // to solve the path vulnerability issue
  // const dirPath = path.join("/", req.params[0]);
  // to add the newly create directory's id to the directories array of root directory
  const parentDir = directoriesData.find(
    (directory) => directory.id === parentDirId,
  );
  parentDir.directories.push(id);
  // to push the details of the newly created directory in the directoriesDB.json
  directoriesData.push({
    id,
    name: dirname,
    parentDirId,
    files: [],
    directories: [],
  });
  try {
    await writeFile(`./directoriesDB.json`, JSON.stringify(directoriesData));
    res.json({ message: "Directory created successfully!" });
  } catch (err) {
    // to show the error message in the console tab of devtools.
    res.status(400).json({ err: err.message });
  }
});

//*****UPDATE operation*****//

//*****DELETE operation*****//

export default router;
