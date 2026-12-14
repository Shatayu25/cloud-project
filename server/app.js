import express from "express";
import { createWriteStream } from "node:fs";
import { readdir, rename, rm } from "node:fs/promises";

// app is a function of express
const app = express();
const port = 5000;

// express.json() middleware does the parsing thing on the server side of the json data coming from client side
app.use(express.json());

// to solve cors error
app.use((req, res, next) => {
  res.set({
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "*",
    "Access-Control-Allow-Headers": "*",
  });
  next();
});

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

//*****CREATE operation*****//
app.post("/:filename", (req, res) => {
  const { filename } = req.params;
  try {
    const writeStream = createWriteStream(`./storage/${filename}`);
    req.pipe(writeStream);
    req.on("end", () => {
      res.json({ message: "File Uploaded successfully" });
    });
  } catch (err) {
    res.end("Something went wrong!");
  }
});

//*****READ operation*****//
// to serve directory
app.get("/", async (req, res) => {
  const filesList = await readdir("./storage");
  res.json(filesList);
});

// to serve file
app.get("/:filename", (req, res) => {
  const { filename } = req.params;
  // to enable the download feature
  if (req.query.action === "download") {
    res.set("Content-Disposition", "attachment");
  }
  // res.sendFile() requires an absolute path; import.meta.dirname gives the absolute path of this file's directory
  res.sendFile(`${import.meta.dirname}/storage/${filename}`);
});

//*****UPDATE operation*****//
app.patch("/:filename", async (req, res) => {
  const { filename } = req.params;
  await rename(`./storage/${filename}`, `./storage/${req.body.newFilename}`);
  res.json({ message: "File renamed Successfully!" });
});

//*****DELETE operation*****//
app.delete("/:filename", async (req, res) => {
  const { filename } = req.params;
  try {
    await rm(`./storage/${filename}`);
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
