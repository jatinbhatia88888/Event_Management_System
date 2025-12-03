import express from "express";
import { auth } from "../middleware/auth.js";
import { createBooking, getUserBookings, cancelBooking } from "../controllers/bookingController.js";

const router = express.Router();

router.post("/", auth, createBooking);
router.get("/my-bookings", auth, getUserBookings);
router.put("/:id/cancel", auth, cancelBooking);

export default router;

