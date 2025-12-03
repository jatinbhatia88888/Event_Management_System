import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, enum: ["confirmed", "cancelled"], default: "confirmed" },
    numberOfTickets: { type: Number, default: 1 }
  },
  { timestamps: true }
);

export const Booking = mongoose.model("Booking", bookingSchema);

