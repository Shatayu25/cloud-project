import express from "express";
import { createWriteStream } from "fs";
import { rm, writeFile } from "fs/promises";
import path from "path";
import directoriesData from "../directoriesDB.json" with { type: "json" };
import filesData from "../filesDB.json" with { type: "json" };

const router = express.Router();

//*****READ operation*****//
router.get("/:id", (req, res) => {
  const { id } = req.params;
  const fileData = filesData.find((file) => file.id === id);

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
  const parentDirId = req.params.parentDirId || directoriesData[0].id;
  const filename = req.headers.filename;
  // to give random id to the created file
  const id = crypto.randomUUID();
  // to get the extension of the file created
  const extension = path.extname(filename);
  const fullFileName = `${id}${extension}`;
  try {
    const writeStream = createWriteStream(path.join("./storage", fullFileName));
    req.pipe(writeStream);
    writeStream.on("finish", async () => {
      filesData.push({
        id,
        name: filename,
        extension,
        parentDirId,
      });
      // to add the file id inside the files array of its parent directory
      const parentDirData = directoriesData.find(
        (directory) => directory.id === parentDirId,
      );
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
  const fileData = filesData.find((file) => file.id === id);
  if (!fileData) {
    return res.status(404).json({ message: "File not found!" });
  }
  try {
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
  const fileIndex = filesData.findIndex((file) => file.id === id);
  if (fileIndex === -1) {
    return res.status(404).json({ message: "File Not Found!" });
  }
  const fileData = filesData[fileIndex];
  try {
    // to remove the file from the storage folder(on the disk)
    await rm(path.join("./storage", `${id}${fileData.extension}`));
    // to remove the file data from the filesDB.json
    filesData.splice(fileIndex, 1);
    await writeFile("./filesDB.json", JSON.stringify(filesData));
    // to remove the file from the directoriesDB.json
    const parentDirData = directoriesData.find(
      (directoryData) => directoryData.id === fileData.parentDirId,
    );
    parentDirData.files = parentDirData.files.filter((fileId) => fileId !== id);
    await writeFile(`./directoriesDB.json`, JSON.stringify(directoriesData));
    return res.status(200).json({ message: "File Deleted Successfully!" });
  } catch (err) {
    next(err);
  }
});

export default router;
