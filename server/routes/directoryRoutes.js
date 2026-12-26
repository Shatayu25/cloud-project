import express from "express";

import {
  createDirectory,
  deleteDirectory,
  getDirectoryById,
  renameDirectory,
} from "../controllers/directoryController.js";

const router = express.Router();

//*****READ operation*****//
router.get("/:id?", getDirectoryById);

//*****CREATE operation*****//
router.post("/:parentDirId?", createDirectory);

//*****UPDATE operation*****//
router.patch("/:id", renameDirectory);

//*****DELETE operation*****//
router.delete("/:id", deleteDirectory);

export default router;
