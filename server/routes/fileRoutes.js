import express from "express";
import {
  createFile,
  deleteFile,
  getFileById,
  renameFile,
} from "../controllers/fileControllers.js";

const router = express.Router();

//*****READ operation*****//
router.get("/:id", getFileById);

//*****CREATE operation*****//
router.post("/:parentDirId?", createFile);

//*****UPDATE operation*****//
router.patch("/:id", renameFile);

//*****DELETE operation*****//
router.delete("/:id", deleteFile);

export default router;
