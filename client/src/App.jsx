import { useEffect } from "react";
import { useState } from "react";

import { BASE_URL } from "./constants.js";

function App() {
  const [directoriesList, setDirectoriesList] = useState([]);

  useEffect(() => {
    async function getList() {
      const response = await fetch(BASE_URL);
      const data = await response.json();
      // console.log(data);
      setDirectoriesList(data);
    }

    getList();
  }, []);

  return (
    <div className="m-4">
      <h1 className="text-xl font-bold">My Files</h1>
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
