import express from "express";
import { createWriteStream } from "node:fs";
import { mkdir, readdir, rename, rm, stat } from "node:fs/promises";
import cors from "cors";

// app is a function of express
const app = express();
const port = 5000;

// express.json() middleware does the parsing thing on the server side of the json data coming from client side
app.use(express.json());

// middleware to solve the cors issue
app.use(cors());

// // to solve cors error
// app.use((req, res, next) => {
//   res.set({
//     "Access-Control-Allow-Origin": "*",
//     "Access-Control-Allow-Methods": "*",
//     "Access-Control-Allow-Headers": "*",
//   });
//   next();
// });

// // to serve static files
// app.use((req, res, next) => {
//   // to enable download feature on files
//   if (req.query.action === "download") {
//     // name of the filename is not mandatory, browser takes the name of the file from the url.
//     res.set("Content-Disposition", "attachment");
//   }
//   // to serve the requested static files or open feature
//   // below given is the currying way of calling function, express.static() is a function which is called with arguments as req, res, next
//   express.static("storage")(req, res, next);
// });

//*****READ operation*****//
// to serve directory
// ? is for optional routing; when dirname will not exists; it ll still run for /directory
// app.get("/directory/:dirname?", async (req, res) => {
// optional wildcard routing ; will work for both cases; /directory as well as /directory/anything
app.get("/directory/?*", async (req, res) => {
  const { 0: dirname } = req.params;
  // in the case when on root page the dirname will not exist
  const fullDirPath = `./storage/${dirname ? dirname : ""}`;
  const filesList = await readdir(fullDirPath);
  // to check whether a item in the storage folder is a file or directory
  const resData = [];
  for (const item of filesList) {
    const stats = await stat(`${fullDirPath}/${item}`);
    resData.push({ name: item, isDirectory: stats.isDirectory() });
  }
  // console.log(resData);
  res.json(resData);
});

// to serve file
// app.get("/files/:filename", (req, res) => {
// * is the wild card routing for deep level nesting
app.get("/files/*", (req, res) => {
  const { 0: filePath } = req.params;
  // to enable the download feature
  if (req.query.action === "download") {
    res.set("Content-Disposition", "attachment");
  }
  // res.sendFile() requires an absolute path; import.meta.dirname gives the absolute path of this file's directory
  res.sendFile(`${import.meta.dirname}/storage/${filePath}`);
});

//*****CREATE operation*****//
app.post("/directory/?*", async (req, res) => {
  const { 0: dirname } = req.params;
  try {
    await mkdir(`./storage/${dirname}`);
    res.json({ message: "Directory created Successfully!" });
  } catch (err) {
    // to show the error message in the console tab of devtools.
    res.status(400).json({ err: err.message });
  }
});

app.post("/files/*", (req, res) => {
  const { 0: filename } = req.params;
  try {
    const writeStream = createWriteStream(`./storage/${filename}`);
    req.pipe(writeStream);
    req.on("end", () => {
      res.json({ message: "File Uploaded successfully" });
    });
  } catch (err) {
    res.status(400).json({ err: err.message });
  }
});

//*****UPDATE operation*****//
app.patch("/files/*", async (req, res) => {
  const { 0: filename } = req.params;
  const [dirname] = filename.split("/");
  try {
    await rename(
      `./storage/${filename}`,
      `./storage/${dirname}/${req.body.newFilename}`,
    );
    res.json({ message: "File renamed Successfully!" });
  } catch (err) {
    console.log(err);
    res.status(400).json({ message: "Something went wrong!" });
  }
});

//*****DELETE operation*****//
app.delete("/files/*", async (req, res) => {
  const { 0: filename } = req.params;
  try {
    // to delete the directories as well, add recursive: true option
    await rm(`./storage/${filename}`, { recursive: true });
    res.status(204).json({ message: "File deleted successfully!" });
  } catch (err) {
    console.log(err);
    res.end("File not found!");
  }
});

// equivalent to server.listen() of http module
app.listen(port, () => {
  console.log(`Server is listening on port ${port}`);
});
