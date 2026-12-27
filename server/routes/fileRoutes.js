import express from "express";
import validateMiddleware from "../middlewares/validateIdMiddleware.js";
import {
  createFile,
  deleteFile,
  getFileById,
  renameFile,
} from "../controllers/fileControllers.js";

const router = express.Router();

router.param("id", validateMiddleware);
router.param("parentDirId", validateMiddleware);

//*****READ operation*****//
router.get("/:id", getFileById);

//*****CREATE operation*****//
router.post("/:parentDirId?", createFile);

//*****UPDATE operation*****//
router.patch("/:id", renameFile);

//*****DELETE operation*****//
router.delete("/:id", deleteFile);

export default router;
