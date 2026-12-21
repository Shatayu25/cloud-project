import { useEffect, useState } from "react";

import { Link, useParams } from "react-router";
import { useNavigate } from "react-router";
import { BASE_URL } from "../constants.js";

function DirectoryView() {
  const { dirId } = useParams();

  const navigate = useNavigate();
  const [directoriesList, setDirectoriesList] = useState([]);
  const [filesList, setFilesList] = useState([]);
  const [progress, setProgress] = useState(0);
  // to make the input a controlled input, below state is used
  const [newFilename, setNewFilename] = useState("");
  const [createDirname, setCreateDirname] = useState("");
  const [newDirname, setNewDirname] = useState("");

  // to get the directories and files inside them
  async function getDirectoryItems() {
    const response = await fetch(`${BASE_URL}/directory/${dirId || ""}`, {
      // to include the cookie; when the get request is sent for the directories
      credentials: "include",
    });
    // to redirect to login page if cookie is not present with the user
    if (response.status === 400) {
      navigate("/user/login");
      return;
    }
    const data = await response.json();
    setDirectoriesList(data.directories);
    setFilesList(data.files);
  }

  useEffect(() => {
    getDirectoryItems();
  }, [dirId]);

  // to create directory
  async function handleCreateDirectory(e) {
    // to prevent the default behavior of reloading the page after the form submits.
    e.preventDefault();
    try {
      const res = await fetch(`${BASE_URL}/directory/${dirId || ""}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          dirname: createDirname,
        },
        credentials: "include",
      });
      if (res.ok) {
        setCreateDirname("");
        getDirectoryItems();
      }
    } catch (err) {
      console.log(err.message);
    }
  }

  // to rename the directory
  function handleRenameDir(oldDirname) {
    setNewDirname(oldDirname);
  }

  // to save the directory after renaming it
  async function handleSaveDir(directoryId) {
    try {
      const res = await fetch(`${BASE_URL}/directory/${directoryId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ newDirname }),
      });
      if (res.ok) {
        setNewDirname("");
        getDirectoryItems();
      }
    } catch (err) {
      console.log(err.message);
    }
  }

  // to delete the directory
  async function handleDeleteDir(directoryId) {
    try {
      const res = await fetch(`${BASE_URL}/directory/${directoryId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      });
      if (res.ok) {
        getDirectoryItems();
      }
    } catch (err) {
      console.log(err.message);
    }
  }

  // [File Upload] to show the progress while downloading the file use xhr or axios library
  function handleChange(e) {
    const file = e.target.files[0];
    const xhr = new XMLHttpRequest();
    // true makes the xhr request to async
    xhr.open("POST", `${BASE_URL}/file/${dirId || ""}`, true);
    xhr.setRequestHeader("filename", file.name);
    xhr.withCredentials = true;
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
  function handleRenameFile(oldFilename) {
    setNewFilename(oldFilename);
  }

  // to save the file after renaming it
  async function handleSaveFile(fileId) {
    try {
      const res = await fetch(`${BASE_URL}/file/${fileId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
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
  async function handleDeleteFile(fileId) {
    try {
      const res = await fetch(`${BASE_URL}/file/${fileId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (res.ok) {
        getDirectoryItems();
      }
    } catch (err) {
      console.log(err.message);
    }
  }

  // to logout the user
  async function handleLogout() {
    const res = await fetch(`${BASE_URL}/user/logout`, {
      method: "POST",
      credentials: "include",
    });
    if (res.ok) {
      navigate("/user/login");
    }
  }

  return (
    <div className="m-4">
      <div>
        <h1 className="text-2xl font-bold">My Files</h1>
      </div>
      <div className="flex gap-2 my-2 italic justify-end items-center">
        <div className=" text-blue-600 underline hover:text-blue-900">
          <Link to="/user/register">Register</Link>
        </div>
        <div className="flex gap-2 my-4 italic justify-end text-blue-600 underline hover:text-blue-900">
          <Link to="/user/login">Login</Link>
        </div>
        <div className="flex gap-2 my-4 italic justify-end text-blue-600 underline hover:text-blue-900">
          <button onClick={handleLogout} className="cursor-pointer">
            Logout
          </button>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <input
          type="file"
          className="bg-gray-200 p-1 cursor-pointer"
          onChange={handleChange}
        />
        <p>Progress: {progress}%</p>
      </div>
      <div className="flex items-center gap-2 my-1">
        <label htmlFor="directory">Rename Directory: -</label>
        <input
          type="text"
          id="directory"
          className="bg-gray-200 p-1"
          // to make the input field a controlled component
          value={newDirname}
          onChange={(e) => setNewDirname(e.target.value)}
        />
      </div>
      <div className="flex items-center gap-2 my-1">
        <label htmlFor="file">Rename File: -</label>
        <input
          type="text"
          id="file"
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
        <button className="cursor-pointer">Create directory</button>
        <input
          type="text"
          className="bg-gray-200 p-1"
          value={createDirname}
          onChange={(e) => setCreateDirname(e.target.value)}
        />
      </form>
      <ul>
        {directoriesList.map(({ name, id }) => (
          <li key={id}>
            {name} <Link to={`/directory/${id}`}>Open</Link>{" "}
            <button
              className="cursor-pointer"
              onClick={() => handleRenameDir(name)}
            >
              Rename
            </button>{" "}
            <button
              className="cursor-pointer"
              onClick={() => handleSaveDir(id)}
            >
              Save
            </button>{" "}
            <button
              className="cursor-pointer"
              onClick={() => handleDeleteDir(id)}
            >
              Delete
            </button>
          </li>
        ))}
        {filesList.map(({ name, id }) => (
          <li key={id}>
            {name} {<a href={`${BASE_URL}/file/${id}?action=open`}>Open</a>}{" "}
            {<a href={`${BASE_URL}/file/${id}?action=download`}>Download</a>}{" "}
            {/* here the item passed as an argument inside the handleRename function is the old name of the file */}
            <button
              className="cursor-pointer"
              onClick={() => handleRenameFile(name)}
            >
              Rename
            </button>{" "}
            <button
              className="cursor-pointer"
              onClick={() => handleSaveFile(id)}
            >
              Save
            </button>{" "}
            <button
              className="cursor-pointer"
              onClick={() => handleDeleteFile(id)}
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
