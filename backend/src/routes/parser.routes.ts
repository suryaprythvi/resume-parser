import { Router } from "express";
import multer from "multer";
import { ParserController } from "../controllers/parser.controller";

const router = Router();

// Set up multer memory storage
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 20 * 1024 * 1024, // 20 MB limits
  },
});

// POST /api/parser/resume
router.post("/resume", upload.single("file"), ParserController.parseResume);

export default router;
