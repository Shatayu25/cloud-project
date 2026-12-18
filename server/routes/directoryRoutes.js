import express from "express";
import { rm, writeFile } from "node:fs/promises";
import directoriesData from "../directoriesDB.json" with { type: "json" };
import filesData from "../filesDB.json" with { type: "json" };
import path from "node:path";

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
router.patch("/:id?", async (req, res) => {
  const { id } = req.params;
  const directoryData = directoriesData.find(
    (directory) => directory.id === id,
  );
  if (!directoryData) {
    res.status(404).json({ message: "Directory Not Found!" });
  }
  try {
    directoryData.name = req.body.newDirname;
    await writeFile("./directoriesDB.json", JSON.stringify(directoriesData));
    res.json({ message: "Directory renamed successfully!" });
  } catch (err) {
    res.status(500).json({ err: err.message });
  }
});

//*****DELETE operation*****//
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // guard clause for checking whether the target directory exists or not
    const directoryData = directoriesData.find(
      (directory) => directory.id === id,
    );
    if (!directoryData) {
      return res.status(404).json({ message: "Directory Not Found!" });
    }
    // Edge-case: - To avoid deletion of root directory
    if (directoryData.parentDirId === null) {
      return res.status(400).json({ message: "Not Allowed!" });
    }

    // to delete the reference of the directory in the directories array of its parent directory
    const parentDirData = directoriesData.find(
      (directory) => directory.id === directoryData.parentDirId,
    );
    const parentDirIndex = parentDirData.directories.findIndex(
      (directoryId) => directoryId === id,
    );
    if (parentDirIndex !== -1) {
      parentDirData.directories.splice(parentDirIndex, 1);
    }

    // ---------------recursive directory delete functionality-----------//
    async function recursiveDelete(dirId) {
      // to find the index of the directory to be deleted
      const directoryIndex = directoriesData.findIndex(
        (directory) => directory.id === dirId,
      );
      if (directoryIndex === -1) {
        return;
      }
      const directoryData = directoriesData[directoryIndex];
      // to delete the directory from directoriesDB.json file
      // Edge-case: - need to keep it here to properly delete the parentDir and childDir based on their respective indexes
      directoriesData.splice(directoryIndex, 1);
      //  to delete the files present in the files array of the directoryData
      for (const fileId of directoryData.files) {
        const fileIndex = filesData.findIndex((file) => file.id === fileId);
        if (fileIndex !== -1) {
          const fileData = filesData[fileIndex];
          // to delete the files from the storage folder
          await rm(
            path.join("./storage", `${fileData.id}${fileData.extension}`),
            // will avoid crashing of server if the file is missing from storage folder
            { force: true },
          );
          // to delete the files from the filesDB.json file
          filesData.splice(fileIndex, 1);
        }
      }
      for (const directoryId of directoryData.directories) {
        // to delete recursively the files inside the files array and directories array of the directory inside the outer directory
        await recursiveDelete(directoryId);
      }
    }
    // initial call to the recursive function
    await recursiveDelete(id);
    await writeFile("./filesDB.json", JSON.stringify(filesData));
    await writeFile("./directoriesDB.json", JSON.stringify(directoriesData));
    res.json({ message: "Delete successful!" });
  } catch (err) {
    res.status(500).json({ err: err.message });
  }
});

export default router;
