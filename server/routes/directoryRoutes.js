import express from "express";
import { rm, writeFile } from "node:fs/promises";
import directoriesData from "../directoriesDB.json" with { type: "json" };
import filesData from "../filesDB.json" with { type: "json" };
import usersData from "../usersDB.json" with { type: "json" };
import path from "node:path";
import { Db, ObjectId } from "mongodb";

const router = express.Router();

//*****READ operation*****//
router.get("/:id?", async (req, res, next) => {
  const { id } = req.params;
  const user = req.user;
  const db = req.db;
  try {
    //  to show the desired directory to user
    const targetId = id ? id : user.rootDirId;
    const dirCollection = db.collection("directories");
    const directoryData = await dirCollection.findOne({
      _id: new ObjectId(targetId),
      userId: user._id,
    });
    // guard clause to check the existence of the directory
    if (!directoryData) {
      return res.status(404).json({ message: "Directory Not Found!" });
    }
    const files = [];
    const directories = await dirCollection
      .find({
        parentDirId: new ObjectId(targetId),
      })
      // after toArray() the db call will be made
      .toArray();
    return res.status(200).json({
      ...directoryData,
      directories: directories.map((dir) => ({ ...dir, id: dir._id })),
      files,
    });
  } catch (err) {
    next(err);
  }
});

//*****CREATE operation*****//
router.post("/:parentDirId?", async (req, res, next) => {
  const { parentDirId } = req.params;
  const db = req.db;
  const user = req.user;
  const { dirname } = req.headers;
  if (!dirname) {
    return res.status(400).json({ message: "Please provide a directory name" });
  }
  const targetId = parentDirId ? parentDirId : user.rootDirId;
  try {
    const dirCollection = db.collection("directories");
    const parentDirData = await dirCollection.findOne({
      _id: new ObjectId(targetId),
      userId: user._id,
    });
    // guard clause
    if (!parentDirData) {
      return res.status(404).json({ message: "Operation not allowed!" });
    }
    // to insert the details of the newly created directory in the directories collection
    await dirCollection.insertOne({
      name: dirname,
      // as targetId coming from params can be a string
      parentDirId: parentDirData._id,
      userId: user._id,
    });
    return res.status(201).json({ message: "Directory created successfully!" });
  } catch (err) {
    next(err);
  }
});

//*****UPDATE operation*****//
router.patch("/:id", async (req, res, next) => {
  const db = req.db;
  const user = req.user;
  const { id } = req.params;
  try {
    //  guard clause
    if (!req.body.newDirname) {
      return res.status(400).json({ message: "Please rename the directory" });
    }
    const updatedDir = await db.collection("directories").updateOne(
      // to verify the userId is correct or not
      { _id: new ObjectId(id), userId: user._id },
      { $set: { name: req.body.newDirname } },
    );
    // guard clause
    if (updatedDir.matchedCount === 0) {
      return res.status(404).json({ message: "Directory not found!" });
    }
    return res.status(200).json({ message: "Directory renamed successfully!" });
  } catch (err) {
    next(err);
  }
});

//*****DELETE operation*****//
// router.delete("/:id", async (req, res, next) => {
//   const { id } = req.params;
//   const db = req.db;
//   const user = req.user;
//   try {
//     // guard clause for checking whether the target directory exists or not; also the user's authenticity
//     const directoryData = await db
//       .collection("directories")
//       .findOne({ _id: new ObjectId(id), userId: user._id });
//     // guard clause
//     if (!directoryData) {
//       return res.status(404).json({ message: "Directory Not Found!" });
//     }
//     // Edge-case: - To avoid deletion of root directory
//     if (directoryData.parentDirId === null) {
//       return res.status(400).json({ message: "Operation Not Allowed!" });
//     }
//     // ---------------recursive directory delete functionality (BRUTE FORCE APPROACH)-----------//
//     async function recursiveDelete(dirId) {
//       const filesCollection = db.collection("files");
//       const filesData = await filesCollection
//         .find({
//           parentDirId: new ObjectId(dirId),
//           userId: user._id,
//         })
//         .toArray();
//       // to delete the files from the storage folder
//       for (const fileData of filesData) {
//         await rm(
//           path.join(
//             import.meta.dirname,
//             "..",
//             "storage",
//             `${fileData._id}${fileData.extension}`,
//           ),
//           { force: true },
//         );
//       }
//       //  to delete the files whose parentDirId is the dirId
//       await filesCollection.deleteMany({
//         parentDirId: new ObjectId(dirId),
//         userId: user._id,
//       });
//       //  to find the child directories of the parent directory
//       const childDirectories = await db
//         .collection("directories")
//         .find({ parentDirId: new ObjectId(dirId), userId: user._id })
//         .toArray();
//       const childIds = childDirectories.map(
//         (childDirectory) => childDirectory._id,
//       );
//       for (const childId of childIds) {
//         await recursiveDelete(childId);
//       }
//       /////////////*********///////////// */
//       //makes the deletion work bottom-up: the deepest subfolders and files get removed first, and the initial target directory is deleted last
//       /////////////*********///////////// */
//       // to delete the directory from directories collection
//       await db
//         .collection("directories")
//         .deleteOne({ _id: new ObjectId(dirId), userId: user._id });
//     }
//     // initial call to the recursive function
//     await recursiveDelete(id);
//     res.json({ message: "Delete successful!" });
//   } catch (err) {
//     next(err);
//   }
// });

//*****DELETE operation*****//
router.delete("/:id", async (req, res, next) => {
  const { id } = req.params;
  const db = req.db;
  const user = req.user;
  try {
    
    // ---------------recursive directory delete functionality (OPTIMIZED APPROACH)-----------//
    async function recursiveDelete(dirId) {
      
    }
    // initial call to the recursive function
    await recursiveDelete(id);
    res.json({ message: "Delete successful!" });
  } catch (err) {
    next(err);
  }
});

export default router;
