import { open, readdir, readFile } from "node:fs/promises";
import http from "node:http";

const port = 5000;

const server = http.createServer(async (req, res) => {
  // to remove the error coming from behind the scenes request to /.well-known/...
  if (req.url === "/favicon.ico" || req.url.startsWith("/.well-known/")) {
    return res.end("No favicon");
  }
  if (req.url === "/") {
    serveDirectory(req, res);
  } else {
    try {
      // decodeURIComponent is used to solve the issue when a file with special characters or space is tried to open
      const fileHandle = await open(`./storage${decodeURIComponent(req.url)}`);
      const stats = await fileHandle.stat();
      if (stats.isDirectory()) {
        serveDirectory(req, res);
      } else {
        const readStream = fileHandle.createReadStream();
        readStream.pipe(res);
      }
    } catch (err) {
      console.log(err.message);
      res.end("Not found!");
    }
  }
});

async function serveDirectory(req, res) {
  const itemsList = await readdir(`./storage${req.url}`);
  let dynamicHTML = "";
  itemsList.forEach(
    (item) =>
      (dynamicHTML += `<a href=".${req.url === "/" ? "" : req.url}/${item}">${item}</a></br>`),
  );
  const htmlBoilerPlate = await readFile("./index.html", "utf-8");
  res.end(htmlBoilerPlate.replace("${dynamic HTML}", dynamicHTML));
}

server.listen(port, "0.0.0.0", () => {
  console.log(`Server is listening on port ${port}`);
});
