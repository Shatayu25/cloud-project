import express from "express";
import { createWriteStream } from "fs";
import { rm } from "fs/promises";
import { ObjectId } from "mongodb";
import path from "path";

const router = express.Router();

//*****READ operation*****//
router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = req.user;
    const db = req.db;
    const fileData = await db
      .collection("files")
      .findOne({ _id: new ObjectId(id), userId: user._id });
    // guard clause
    if (!fileData) {
      return res.status(404).json({ message: "File Not Found!" });
    }

    // to enable the download feature
    if (req.query.action === "download") {
      res.set("Content-Disposition", `attachment; filename="${fileData.name}"`);
    }
    // res.sendFile() a wrapper over the stat + headers + createReadStream().pipe(res) flow[HTTP module] and it requires an absolute path; import.meta.dirname gives the absolute path of this file's directory
    // res.sendFile(`${import.meta.dirname}/storage/${filePath}`, (err) => {
    return res.sendFile(
      path.join(process.cwd(), "storage", `${id}${fileData.extension}`),
      (err) => {
        // Express sends 200 OK headers immediately and starts piping file chunks to the client. If a disk read fails halfway through the stream, the error hits your global error middleware even though headers are already out the door.
        if (!res.headersSent && err) {
          return res.status(404).json({ error: "File not found!" });
        }
      },
    );
  } catch (err) {
    next(err);
  }
});

//*****CREATE operation*****//
router.post("/:parentDirId?", async (req, res, next) => {
  const { parentDirId } = req.params;
  const user = req.user;
  const db = req.db;

  const targetId = parentDirId ? parentDirId : user.rootDirId;
  // guard clause
  if (!req.headers.filename) {
    return res.status(400).json({ message: "Please provide a filename" });
  }
  const filename = req.headers.filename;
  // to get the extension of the file created
  const extension = path.extname(filename);
  try {
    const parentDirData = await db
      .collection("directories")
      .findOne({ _id: new ObjectId(targetId), userId: user._id });
    // guard clause
    if (!parentDirData) {
      return res.status(404).json({ message: "Operation not allowed!" });
    }
    const newFile = await db.collection("files").insertOne({
      name: filename,
      extension,
      userId: user._id,
      parentDirId: parentDirData._id,
    });
    // to add the file in the storage folder
    const fileId = newFile.insertedId;
    const fullFileName = `${fileId}${extension}`;
    const filePath = path.join("./storage", fullFileName);
    const writeStream = createWriteStream(filePath);
    req.pipe(writeStream);
    // to handle the error during streaming the file
    writeStream.on("error", async (err) => {
      // outer try catch block cannot catch stream failures
      try {
        await db.collection("files").deleteOne({ _id: fileId });
        await rm(filePath, { force: true });
      } catch (_) {}
      // a boolean that tells HTTP response headers have already been sent to the client, and prevents from sending a second response and throwing an ERR_HTTP_HEADERS_SENT error.
      if (!res.headersSent) {
        next(err);
      }
    });
    writeStream.on("finish", () => {
      return res.status(200).json({ message: "File Uploaded successfully" });
    });
  } catch (err) {
    // error handled by the global error middleware
    next(err);
  }
});

//*****UPDATE operation*****//
router.patch("/:id", async (req, res, next) => {
  const { id } = req.params;
  const user = req.user;
  const db = req.db;
  try {
    if (!req.body.newFilename) {
      return res.status(400).json({ message: "Please rename the file" });
    }
    const updatedFile = await db
      .collection("files")
      .updateOne(
        { _id: new ObjectId(id), userId: user._id },
        { $set: { name: req.body.newFilename } },
      );
    if (updatedFile.matchedCount === 0) {
      return res.status(404).json({ message: "File not found!" });
    }
    return res.status(200).json({ message: "File renamed Successfully!" });
  } catch (err) {
    next(err);
  }
});

//*****DELETE operation*****//
router.delete("/:id", async (req, res, next) => {
  const { id } = req.params;
  const user = req.user;
  const db = req.db;
  try {
    const filesCollection = db.collection("files");
    const fileData = await filesCollection.findOne({
      _id: new ObjectId(id),
      userId: user._id,
    });
    // guard clause
    if (!fileData) {
      return res.status(404).json({ message: "File not found!" });
    }
    // to remove the file from the storage folder(on the disk)
    await rm(path.join("./storage", `${id}${fileData.extension}`), {
      force: true,
    });
    // to remove the file data from the files collection
    await filesCollection.deleteOne({
      _id: new ObjectId(id),
      userId: user._id,
    });
    return res.status(200).json({ message: "File Deleted Successfully!" });
  } catch (err) {
    next(err);
  }
});

export default router;
