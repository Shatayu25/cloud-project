import { useEffect } from "react";
import { useState } from "react";

import { BASE_URL } from "./constants.js";

function App() {
  const [directoriesList, setDirectoriesList] = useState([]);
  const [progress, setProgress] = useState(0);

  async function getList() {
    const response = await fetch(BASE_URL);
    const data = await response.json();
    // console.log(data);
    setDirectoriesList(data);
  }

  useEffect(() => {
    getList();
  }, []);

  // to show the progress while downloading the file use xhr or axios library
  function handleChange(e) {
    const file = e.target.files[0];
    const xhr = new XMLHttpRequest();
    // true makes the xhr request to async
    xhr.open("POST", BASE_URL, true);
    xhr.setRequestHeader("filename", file.name);
    // loads when server sends the response after a file is completely uploaded
    xhr.addEventListener("load", () => {
      console.log(xhr.response);
      // getList() will be called when the status lies between the mentioned status
      if (xhr.status >= 200 && xhr.status < 300) {
        getList();
      }
    });
    xhr.upload.addEventListener("progress", (e) => {
      const totalProgress = (e.loaded / e.total) * 100;
      setProgress(totalProgress.toFixed(2));
    });
    // opens the network request and starts streaming the raw file bytes.
    xhr.send(file);
  }

  // to delete the file
  async function handleDelete(item) {
    try {
      const res = await fetch(`${BASE_URL}/${item}`, {
        method: "DELETE",
      });
      if (res.ok) {
        getList();
      }
    } catch (err) {
      console.log(err.message);
    }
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
      <div className="flex items-center gap-2 my-1">
        <input type="text" className="bg-gray-200 p-1 cursor-pointer" />
        <button className="bg-amber-300 p-1 rounded-xl text-sm cursor-pointer">
          Save
        </button>
      </div>
      <ul>
        {directoriesList.map((item) => (
          <li key={item}>
            {item} <a href={`${BASE_URL}/${item}?action=open`}>Open</a>{" "}
            <a href={`${BASE_URL}/${item}?action=download`}>Download</a>{" "}
            <a href={`${BASE_URL}/${item}?action=rename`}>Rename</a>{" "}
            <button
              className="cursor-pointer"
              onClick={() => handleDelete(item)}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
