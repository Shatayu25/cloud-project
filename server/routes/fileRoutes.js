import express from "express";
import { createWriteStream } from "fs";
import { rm, writeFile } from "fs/promises";
import path from "path";
import directoriesData from "../directoriesDB.json" with { type: "json" };
import filesData from "../filesDB.json" with { type: "json" };
import usersData from "../usersDB.json" with { type: "json" };

const router = express.Router();

//*****READ operation*****//
router.get("/:id", (req, res) => {
  const { id } = req.params;
  const userId = req.cookies.uid;
  const fileData = filesData.find(
    (file) => file.id === id && file.userId === userId,
  );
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
});

//*****CREATE operation*****//
router.post("/:parentDirId?", (req, res, next) => {
  const { parentDirId } = req.params;
  const userId = req.cookies.uid;
  const user = usersData.find((user) => user.id === userId);
  // guard clause
  if (!user) {
    return res.status(404).json({ message: "User does not exist!" });
  }
  const targetId = parentDirId ? parentDirId : user.rootDirId;
  // guard clause
  if (!req.headers.filename) {
    return res.status(400).json({ message: "Please provide a filename" });
  }
  const filename = req.headers.filename;
  // to give random id to the created file
  const id = crypto.randomUUID();
  // to get the extension of the file created
  const extension = path.extname(filename);
  const fullFileName = `${id}${extension}`;
  try {
    // to add the file id inside the files array of its parent directory
    const parentDirData = directoriesData.find(
      (directory) => directory.id === targetId && directory.userId === userId,
    );
    // guard clause
    if (!parentDirData) {
      return res.status(404).json({ message: "Operation not allowed!" });
    }
    const writeStream = createWriteStream(path.join("./storage", fullFileName));
    req.pipe(writeStream);
    writeStream.on("finish", async () => {
      filesData.push({
        id,
        name: filename,
        extension,
        userId,
        parentDirId: targetId,
      });
      parentDirData.files.push(id);
      await writeFile("./directoriesDB.json", JSON.stringify(directoriesData));
      await writeFile("./filesDB.json", JSON.stringify(filesData));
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
  const userId = req.cookies.uid;
  const fileData = filesData.find(
    (file) => file.id === id && file.userId === userId,
  );
  if (!fileData) {
    return res.status(404).json({ message: "File not found!" });
  }
  try {
    if (!req.body.newFilename) {
      return res.status(400).json({ message: "Please rename the file" });
    }
    fileData.name = req.body.newFilename;
    await writeFile(`./filesDB.json`, JSON.stringify(filesData));
    return res.status(200).json({ message: "File renamed Successfully!" });
  } catch (err) {
    next(err);
  }
});

//*****DELETE operation*****//
router.delete("/:id", async (req, res, next) => {
  const { id } = req.params;
  const userId = req.cookies.uid;
  const fileIndex = filesData.findIndex(
    (file) => file.id === id && file.userId === userId,
  );
  // guard clause
  if (fileIndex === -1) {
    return res.status(404).json({ message: "File Not Found!" });
  }
  const fileData = filesData[fileIndex];
  try {
    // to remove the file from the storage folder(on the disk)
    await rm(path.join("./storage", `${id}${fileData.extension}`), {
      force: true,
    });
    // to remove the file data from the filesDB.json
    filesData.splice(fileIndex, 1);
    // to remove the file from the directoriesDB.json
    const parentDirData = directoriesData.find(
      (directoryData) => directoryData.id === fileData.parentDirId,
    );
    // guard clause
    if (!parentDirData) {
      return res.status(400).json({ message: "Operation Not Allowed!" });
    }
    parentDirData.files = parentDirData.files.filter((fileId) => fileId !== id);
    await writeFile("./filesDB.json", JSON.stringify(filesData));
    await writeFile(`./directoriesDB.json`, JSON.stringify(directoriesData));
    return res.status(200).json({ message: "File Deleted Successfully!" });
  } catch (err) {
    next(err);
  }
});

export default router;
