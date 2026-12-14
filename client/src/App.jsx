import { createBrowserRouter, RouterProvider } from "react-router-dom";
import DirectoryView from "./components/DirectoryView.jsx";

const router = createBrowserRouter([
  {
    path: "/",
    element: <DirectoryView />,
  },
  {
    //The * splat parameter always captures whatever part of the URL falls under the * itself
    path: "directory/*",
    element: <DirectoryView />,
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
