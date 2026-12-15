import { useEffect } from "react";
import { useState } from "react";

import { BASE_URL } from "../constants.js";
import { Link, useParams } from "react-router";

function DirectoryView() {
  const [directoriesList, setDirectoriesList] = useState([]);
  const [progress, setProgress] = useState(0);
  // to make the input a controlled input, below state is used
  const [newFilename, setNewFilename] = useState("");
  const [newDirname, setNewDirname] = useState("");
  // to know on which param or url the pages is on
  const { "*": dirPath } = useParams();

  async function getDirectoryItems() {
    const response = await fetch(`${BASE_URL}/directory/${dirPath}`);
    const data = await response.json();
    setDirectoriesList(data);
  }

  useEffect(() => {
    getDirectoryItems();
  }, [dirPath]);

  // to show the progress while downloading the file use xhr or axios library
  function handleChange(e) {
    const file = e.target.files[0];
    const xhr = new XMLHttpRequest();
    // true makes the xhr request to async
    xhr.open("POST", `${BASE_URL}/files/${dirPath}/${file.name}`, true);
    // loads when server sends the response after a file is completely uploaded
    xhr.addEventListener("load", () => {
      console.log(xhr.response);
      // getDirectoryItems() will be called when the status lies between the mentioned status
      if (xhr.status >= 200 && xhr.status < 300) {
        getDirectoryItems();
      }
    });
    xhr.upload.addEventListener("progress", (e) => {
      const totalProgress = (e.loaded / e.total) * 100;
      setProgress(totalProgress.toFixed(2));
    });
    // opens the network request and starts streaming the raw file bytes.
    xhr.send(file);
  }

  // to rename the file
  async function handleRename(oldFilename) {
    setNewFilename(oldFilename);
  }

  // to create directory
  async function handleCreateDirectory(e) {
    // to prevent the default behavior of reloading the page after the form submits.
    e.preventDefault();
    try {
      // dirPath is written in the url, so that the add directory feature works for nested directories too
      const url = `${BASE_URL}/directory${dirPath ? "/" + dirPath : ""}/${newDirname}`;
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (res.ok) {
        setNewDirname("");
        getDirectoryItems();
      }
    } catch (err) {
      console.log(err.message);
    }
  }

  // to save the file after renaming it
  async function handleSave(oldFilename) {
    try {
      // old file name will be sent through url
      const res = await fetch(`${BASE_URL}/files/${dirPath}/${oldFilename}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        // new file name will be sent through body of request
        body: JSON.stringify({ newFilename }),
      });
      if (res.ok) {
        setNewFilename("");
        getDirectoryItems();
      }
    } catch (err) {
      console.log(err.message);
    }
  }

  // to delete the file
  async function handleDelete(item) {
    try {
      const res = await fetch(`${BASE_URL}/files/${dirPath}/${item}`, {
        method: "DELETE",
      });
      if (res.ok) {
        getDirectoryItems();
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
        <input
          type="text"
          className="bg-gray-200 p-1"
          // to make the input field a controlled component
          value={newFilename}
          onChange={(e) => setNewFilename(e.target.value)}
        />
      </div>
      <form
        className="flex items-center gap-2 my-2"
        onSubmit={handleCreateDirectory}
      >
        <input
          type="text"
          className="bg-gray-200 p-1"
          value={newDirname}
          onChange={(e) => setNewDirname(e.target.value)}
        />
        <button className="cursor-pointer">Create directory</button>
      </form>
      <ul>
        {directoriesList.map(({ name: item, isDirectory }) => (
          <li key={item}>
            {/* normal way */}
            {/* {item} {isDirectory && <a href={`./${dirPath}/${item}`}>Open</a>}{" "} */}
            {/* react-router-dom way */}
            {item}{" "}
            {isDirectory && (
              <Link to={`./${item}`} relative="path">
                Open
              </Link>
            )}{" "}
            {!isDirectory && (
              <a href={`${BASE_URL}/files/${dirPath}/${item}?action=open`}>
                Open
              </a>
            )}{" "}
            {!isDirectory && (
              <a href={`${BASE_URL}/files/${dirPath}/${item}?action=download`}>
                Download
              </a>
            )}{" "}
            {/* here the item passed as an argument inside the handleRename function is the old name of the file */}
            <button
              className="cursor-pointer"
              onClick={() => handleRename(item)}
            >
              Rename
            </button>{" "}
            <button className="cursor-pointer" onClick={() => handleSave(item)}>
              Save
            </button>{" "}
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

export default DirectoryView;
