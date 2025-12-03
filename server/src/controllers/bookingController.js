import { Booking } from "../models/Booking.js";
import { Event } from "../models/Event.js";

export const createBooking = async (req, res) => {
  try {
    const { eventId, numberOfTickets } = req.body;
    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: "Event not found" });
    
    const existingBookings = await Booking.find({ event: eventId, status: "confirmed" });
    const bookedCount = existingBookings.reduce((sum, b) => sum + b.numberOfTickets, 0);
    const tickets = numberOfTickets || 1;
    
    if (bookedCount + tickets > event.capacity) {
      return res.status(400).json({ message: "Not enough tickets available" });
    }
    
    const existingBooking = await Booking.findOne({ event: eventId, user: req.user._id, status: "confirmed" });
    if (existingBooking) {
      return res.status(400).json({ message: "You already have a booking for this event" });
    }
    
    const booking = await Booking.create({
      event: eventId,
      user: req.user._id,
      numberOfTickets: tickets
    });
    
    await booking.populate("event");
    res.status(201).json(booking);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const getUserBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate("event")
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    
    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Unauthorized" });
    }
    
    booking.status = "cancelled";
    await booking.save();
    res.json({ message: "Booking cancelled" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

