import express from "express";
import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import { configureCloudinary } from "../config/cloudinary.js";
import { auth, requireRole } from "../middleware/auth.js";
import {
  createEvent,
  deleteEvent,
  getEvents,
  getEventById,
  updateEvent
} from "../controllers/eventController.js";

const router = express.Router();

const cloudinary = configureCloudinary();

// Check if Cloudinary is properly configured
const isCloudinaryConfigured = 
  process.env.CLOUDINARY_CLOUD_NAME && 
  process.env.CLOUDINARY_CLOUD_NAME !== "your_cloud_name" &&
  process.env.CLOUDINARY_API_KEY && 
  process.env.CLOUDINARY_API_KEY !== "your_api_key" &&
  process.env.CLOUDINARY_API_SECRET && 
  process.env.CLOUDINARY_API_SECRET !== "your_api_secret";

// Configure multer storage - handle both Cloudinary and local fallback
let upload;
if (isCloudinaryConfigured) {
  try {
    const storage = new CloudinaryStorage({
      cloudinary,
      params: {
        folder: "event-management",
        allowed_formats: ["jpg", "jpeg", "png", "webp", "gif"]
      }
    });
    upload = multer({ 
      storage,
      limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
      },
      fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|webp|gif/;
        const extname = allowedTypes.test(file.mimetype.toLowerCase());
        if (extname) {
          return cb(null, true);
        }
        cb(new Error("Only image files are allowed (jpg, jpeg, png, webp, gif)"));
      }
    });
    console.log("✅ Multer configured with Cloudinary storage");
  } catch (error) {
    console.warn("⚠️  CloudinaryStorage creation failed, using memory storage:", error.message);
    upload = multer({
      storage: multer.memoryStorage(),
      limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
      },
      fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|webp|gif/;
        const extname = allowedTypes.test(file.mimetype.toLowerCase());
        if (extname) {
          return cb(null, true);
        }
        cb(new Error("Only image files are allowed (jpg, jpeg, png, webp, gif)"));
      }
    });
  }
} else {
  console.warn("⚠️  Cloudinary not configured, using memory storage (images will not be saved)");
  upload = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: 5 * 1024 * 1024 // 5MB limit
    },
    fileFilter: (req, file, cb) => {
      const allowedTypes = /jpeg|jpg|png|webp|gif/;
      const extname = allowedTypes.test(file.mimetype.toLowerCase());
      if (extname) {
        return cb(null, true);
      }
      cb(new Error("Only image files are allowed (jpg, jpeg, png, webp, gif)"));
    }
  });
}

router.get("/", getEvents);
router.get("/:id", getEventById);
router.post(
  "/",
  auth,
  requireRole("admin"),
  (req, res, next) => {
    upload.single("image")(req, res, (err) => {
      if (err) {
        if (err instanceof multer.MulterError) {
          if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({ message: "Image file too large. Maximum size is 5MB" });
          }
          return res.status(400).json({ message: `File upload error: ${err.message}` });
        }
        return res.status(400).json({ message: err.message || "File upload failed" });
      }
      next();
    });
  },
  createEvent
);
router.put(
  "/:id",
  auth,
  requireRole("admin"),
  upload.single("image"),
  updateEvent
);
router.delete("/:id", auth, requireRole("admin"), deleteEvent);

export default router;


