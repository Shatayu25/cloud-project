import express from "express";
import { rm, writeFile } from "node:fs/promises";
import directoriesData from "../directoriesDB.json" with { type: "json" };
import filesData from "../filesDB.json" with { type: "json" };
import usersData from "../usersDB.json" with { type: "json" };
import path from "node:path";

const router = express.Router();

//*****READ operation*****//
router.get("/:id?", async (req, res, next) => {
  const { id } = req.params;
  const userId = req.cookies.uid;
  try {
    // guard clause to check whether the user exists or not
    const user = usersData.find((user) => user.id === userId);
    if (!user) {
      return res.status(404).json({ message: "User does not exist" });
    }
    //  to show the desired directory to user
    const targetId = id ? id : user.rootDirId;
    const directoryData = directoriesData.find(
      (directoryData) =>
        // also to check that the directory data belongs to the logged in user or not
        directoryData.id === targetId && directoryData.userId === userId,
    );
    // guard clause to check the existence of the directory
    if (!directoryData) {
      return res.status(404).json({ message: "Directory Not Found!" });
    }
    const files = directoryData.files.map((fileId) =>
      filesData.find((file) => file.id === fileId),
    );
    const directories = directoryData.directories.map((dirId) =>
      directoriesData.find((directory) => directory.id === dirId),
    );
    return res.status(200).json({ ...directoryData, directories, files });
  } catch (err) {
    next(err);
  }
});

//*****CREATE operation*****//
router.post("/:parentDirId?", async (req, res, next) => {
  const { parentDirId } = req.params;
  const userId = req.cookies.uid;
  const { dirname } = req.headers;
  if (!dirname) {
    return res.status(400).json({ message: "Please provide a directory name" });
  }
  const id = crypto.randomUUID();
  const user = usersData.find((user) => user.id === userId);
  // guard clause
  if (!user) {
    return res.status(404).json({ message: "User does not exist!" });
  }
  const targetId = parentDirId ? parentDirId : user.rootDirId;
  const parentDirData = directoriesData.find(
    // additional check to prevent a user to add a directory to another user's directory
    (directory) => directory.id === targetId && directory.userId === userId,
  );
  // guard clause
  if (!parentDirData) {
    return res.status(404).json({ message: "Operation not allowed!" });
  }
  parentDirData.directories.push(id);
  // to push the details of the newly created directory in the directoriesDB.json
  directoriesData.push({
    id,
    name: dirname,
    parentDirId: targetId,
    userId,
    files: [],
    directories: [],
  });
  try {
    await writeFile(`./directoriesDB.json`, JSON.stringify(directoriesData));
    return res.status(200).json({ message: "Directory created successfully!" });
  } catch (err) {
    // to show the error message in the console tab of devtools.
    next(err);
  }
});

//*****UPDATE operation*****//
router.patch("/:id", async (req, res, next) => {
  const userId = req.cookies.uid;
  const { id } = req.params;
  const directoryData = directoriesData.find(
    (directory) => directory.id === id && directory.userId === userId,
  );
  // guard clause
  if (!directoryData) {
    return res.status(404).json({ message: "Directory Not Found!" });
  }
  try {
    //  guard clause
    if (!req.body.newDirname) {
      return res.status(400).json({ message: "Please rename the directory" });
    }
    directoryData.name = req.body.newDirname;
    await writeFile("./directoriesDB.json", JSON.stringify(directoriesData));
    return res.status(200).json({ message: "Directory renamed successfully!" });
  } catch (err) {
    next(err);
  }
});

//*****DELETE operation*****//
router.delete("/:id", async (req, res, next) => {
  const userId = req.cookies.uid;
  try {
    const { id } = req.params;

    // guard clause for checking whether the target directory exists or not; also the user's authenticity
    const directoryData = directoriesData.find(
      (directory) => directory.id === id && directory.userId === userId,
    );
    // guard clause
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
    if (parentDirData) {
      const parentDirIndex = parentDirData.directories.findIndex(
        (directoryId) => directoryId === id,
      );
      if (parentDirIndex !== -1) {
        parentDirData.directories.splice(parentDirIndex, 1);
      }
    }
    // ---------------recursive directory delete functionality-----------//
    async function recursiveDelete(dirId) {
      // to find the index of the directory to be deleted
      const directoryIndex = directoriesData.findIndex(
        (directory) => directory.id === dirId && directory.userId === userId,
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
        const fileIndex = filesData.findIndex(
          (file) => file.id === fileId && file.userId === userId,
        );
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
    next(err);
  }
});

export default router;
