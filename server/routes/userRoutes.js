import express from "express";
import checkAuth from "../middlewares/authMiddleware.js";
import validateMiddleware from "../middlewares/validateIdMiddleware.js";
import {
  getUser,
  login,
  logout,
  register,
} from "../controllers/userControllers.js";

const router = express.Router();

router.param("id", validateMiddleware);
router.param("parentDirId", validateMiddleware);

// to get the logged in details of the user on the frontend
router.get("/", checkAuth, getUser);

router.post("/register", register);

// as user is writing its credentials inside the form in client; data will be sent from the client to the server hence post request is used instead of get
router.post("/login", login);

// to logout the user
router.post("/logout", logout);

export default router;
