import { rm } from "node:fs/promises";
import path from "node:path";
import Directory from "../models/directoryModel.js";
import File from "../models/fileModel.js";

export const getDirectoryById = async (req, res, next) => {
  const { id } = req.params;
  const user = req.user;
  try {
    //  to show the desired directory to user
    const targetId = id ? id : user.rootDirId.toString();
    const directoryData = await Directory.findOne({
      _id: targetId,
      userId: user._id,
    }).lean();
    // guard clause to check the existence of the directory
    if (!directoryData) {
      return res.status(404).json({ message: "Directory Not Found!" });
    }
    // as find operation on file and directory are not dependent on each other hence promise.all is used to save one db call.
    const [files, directories] = await Promise.all([
      File.find({ parentDirId: targetId }).lean(),
      Directory.find({
        parentDirId: targetId,
      }).lean(),
    ]);
    return res.status(200).json({
      ...directoryData,
      directories: directories.map((dir) => ({ ...dir, id: dir._id })),
      files,
    });
  } catch (err) {
    next(err);
  }
};

export const createDirectory = async (req, res, next) => {
  const { parentDirId } = req.params;
  const user = req.user;
  const { dirname } = req.headers;
  if (!dirname) {
    return res.status(400).json({ message: "Please provide a directory name" });
  }
  const targetId = parentDirId ? parentDirId : user.rootDirId.toString();
  try {
    const parentDirData = await Directory.findOne({
      _id: targetId,
      userId: user._id,
    });
    // guard clause
    if (!parentDirData) {
      return res.status(404).json({ message: "Operation not allowed!" });
    }
    // to insert the details of the newly created directory in the directories collection
    await Directory.insertOne({
      name: dirname,
      parentDirId: parentDirData._id,
      userId: user._id,
    });
    return res.status(201).json({ message: "Directory created successfully!" });
  } catch (err) {
    next(err);
  }
};

export const renameDirectory = async (req, res, next) => {
  const { id } = req.params;
  const user = req.user;
  try {
    //  guard clause
    if (!req.body.newDirname) {
      return res.status(400).json({ message: "Please rename the directory" });
    }
    const updatedDir = await Directory.updateOne(
      // to verify the userId is correct or not
      { _id: id, userId: user._id },
      // no need to use $set here
      { name: req.body.newDirname },
      {
        // By default, Mongoose does not run schema validators on update queries.
        runValidators: true,
      },
    );
    // guard clause
    if (updatedDir.matchedCount === 0) {
      return res.status(404).json({ message: "Directory not found!" });
    }
    return res.status(200).json({ message: "Directory renamed successfully!" });
  } catch (err) {
    next(err);
  }
};

export const deleteDirectory = async (req, res, next) => {
  const { id } = req.params;
  const user = req.user;
  try {
    // --------recursive directory delete functionality (OPTIMIZED APPROACH)---------//
    const directoryData = await Directory.findOne({
      _id: id,
      userId: user._id,
    }).lean();
    // guard clause
    if (!directoryData) {
      return res.status(404).json({ message: "Directory not found!" });
    }
    // guard clause
    if (directoryData.parentDirId === null) {
      return res.status(400).json({ message: "Operation not allowed" });
    }
    const allDirIds = [directoryData._id];
    let currentLevelIds = [directoryData._id];
    while (currentLevelIds.length > 0) {
      const childDir = await Directory.find({
        // $in operator is used to find the required ids at once in bulk
        parentDirId: { $in: currentLevelIds },
        userId: user._id,
      })
        .select("_id")
        .lean();
      // updating the currentLevelIds array
      currentLevelIds = childDir.map((dir) => dir._id);
      allDirIds.push(...currentLevelIds);
    }
    const filesData = await File.find({
      parentDirId: { $in: allDirIds },
      userId: user._id,
    })
      // as select takes only one argument, writing below way is preferred for multiple selections
      .select("_id extension")
      .lean();
    // to delete the files from the storage folder
    for (const fileData of filesData) {
      const filePath = path.join(
        "./storage",
        `${fileData._id}${fileData.extension}`,
      );
      await rm(filePath, { force: true });
    }
    // to delete the files from the files collection
    await File.deleteMany({
      parentDirId: { $in: allDirIds },
      userId: user._id,
    });
    // to delete the directories from the directories collection
    await Directory.deleteMany({
      _id: { $in: allDirIds },
      userId: user._id,
    });
    res.json({ message: "Delete successful!" });
  } catch (err) {
    next(err);
  }
};
