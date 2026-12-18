import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";

import DirectoryView from "./components/DirectoryView.jsx";
import Register from "./components/Register.jsx";
import Login from "./components/Login.jsx";

const router = createBrowserRouter([
  {
    path: "/",
    element: <DirectoryView />,
  },
  {
    path: "/directory/:dirId",
    element: <DirectoryView />,
  },
  {
    path: "/user/register",
    element: <Register />,
  },
  {
    path: "/user/login",
    element: <Login />,
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
