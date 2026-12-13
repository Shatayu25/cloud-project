import mime from "mime-types";
import { createWriteStream } from "node:fs";
import { open, readdir, rename, rm } from "node:fs/promises";
import http from "node:http";

const port = 5000;

const server = http.createServer(async (req, res) => {
  // to solve the cors error
  res.setHeader("Access-Control-Allow-Origin", "*");
  // to solve the error coming from setting headers on the client side
  res.setHeader("Access-Control-Allow-Headers", "*");
  res.setHeader("Access-Control-Allow-Methods", "*");
  // to remove the error coming from behind the scenes request to /.well-known/...
  if (req.url === "/favicon.ico" || req.url.startsWith("/.well-known/")) {
    return res.end("No favicon");
  }

  if (req.method === "GET") {
    if (req.url === "/") {
      serveDirectory(req, res);
    } else {
      try {
        // to get the action params from the req.url
        const [url, queryString] = req.url.split("?");
        const queryParam = {};
        queryString.split("&").forEach((pair) => {
          const [key, value] = pair.split("=");
          queryParam[key] = value;
        });
        // decodeURIComponent is used to solve the issue when a file with special characters or space is tried to open
        const fileHandle = await open(`./storage${decodeURIComponent(url)}`);
        const stats = await fileHandle.stat();
        if (stats.isDirectory()) {
          await fileHandle.close();
          serveDirectory(req, res);
        } else {
          const readStream = fileHandle.createReadStream();
          // url.slice() is done to remove /; as url starts with /
          res.setHeader("Content-Type", mime.contentType(url.slice(1)));
          res.setHeader("Content-Length", stats.size);
          if (queryParam.action === "download") {
            res.setHeader(
              "Content-Disposition",
              `attachment; filename: "${url.slice(1)}"`,
            );
          }
          readStream.pipe(res);
        }
      } catch (err) {
        console.log(err.message);
        res.end("Not found!");
      }
    }
    // to handle the options sent during pre-flight request
  } else if (req.method === "OPTIONS") {
    res.end("OK");
  } else if (req.method === "POST") {
    const writeStream = createWriteStream(`./storage/${req.headers.filename}`);
    // "finish" event ensures all buffered chunks have been flushed out to the underlying system before the response is sent back to the client.
    writeStream.on("finish", () => {
      res.end("File Uploaded on the server");
    });
    req.pipe(writeStream);
  } else if (req.method === "DELETE") {
    try {
      const [url] = req.url.split("?");
      // rm method is used here to remove the file
      await rm(`./storage${decodeURIComponent(url)}`);
      res.statusCode = 204;
      res.end("File deleted successfully!");
    } catch (err) {
      console.log(err.message);
      res.statusCode = 404;
      res.end("File not found!");
    }
  } else if (req.method === "PATCH") {
    req.on("data", async (chunk) => {
      const data = JSON.parse(chunk.toString());
      await rename(
        `./storage/${data.oldFilename}`,
        `./storage/${data.newFilename}`,
      );
      res.end("File renamed");
    });
  }
});

async function serveDirectory(req, res) {
  const [url] = req.url.split("?");
  const itemsList = await readdir(`./storage${url}`);
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(itemsList));
  // let dynamicHTML = "";
  // itemsList.forEach((item) => {
  //   dynamicHTML += `${item} <a href=".${req.url === "/" ? "" : req.url}/${item}?action=open">Open</a> <a href=".${req.url === "/" ? "" : req.url}/${item}?action=download">Download</a></br>`;
  // });
  // const htmlBoilerPlate = await readFile("./index.html", "utf-8");
  // res.end(htmlBoilerPlate.replace("${dynamic HTML}", dynamicHTML));
}

server.listen(port, "0.0.0.0", () => {
  console.log(`Server is listening on port ${port}`);
});
