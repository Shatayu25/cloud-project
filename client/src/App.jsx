import { useEffect } from "react";
import { useState } from "react";

import { BASE_URL } from "./constants.js";

function App() {
  const [directoriesList, setDirectoriesList] = useState([]);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    async function getList() {
      const response = await fetch(BASE_URL);
      const data = await response.json();
      // console.log(data);
      setDirectoriesList(data);
    }

    getList();
  }, []);

  // to show the progress while downloading the file use xhr or axios library
  async function handleChange(e) {
    const file = e.target.files[0];
    const xhr = new XMLHttpRequest();
    // true makes the xhr request to async
    xhr.open("POST", BASE_URL, true);
    xhr.setRequestHeader("filename", file.name);
    // loads when server sends the response after a file is completely uploaded
    xhr.addEventListener("load", () => {
      console.log(xhr.response);
    });
    xhr.upload.addEventListener("progress", (e) => {
      const totalProgress = (e.loaded / e.total) * 100;
      setProgress(totalProgress.toFixed(2));
    });
    // opens the network request and starts streaming the raw file bytes.
    xhr.send(file);
  }

  return (
    <div className="m-4">
      <h1 className="text-xl font-bold">My Files</h1>
      <div className="flex items-center gap-2">
        <input
          type="file"
          className="bg-gray-200 p-1 cursor-pointer"
          onChange={handleChange}
        />
        <p>Progress: {progress}%</p>
      </div>
      <ul>
        {directoriesList.map((item) => (
          <li key={item}>
            {item} <a href={`${BASE_URL}/${item}?action=open`}>Open</a>{" "}
            <a href={`${BASE_URL}/${item}?action=download`}>Download</a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
