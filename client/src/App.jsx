import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";

import DirectoryView from "./components/DirectoryView.jsx";

const router = createBrowserRouter([
  {
    path: "/",
    element: <DirectoryView />,
  },
  {
    path: "/directory/:dirId",
    element: <DirectoryView />,
  }
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
