import { Event } from "../models/Event.js";
import { Booking } from "../models/Booking.js";

export const createEvent = async (req, res) => {
  try {
    // Check if user is authenticated
    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const { title, description, date, location, capacity } = req.body;
    
    // Validate required fields
    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Event title is required" });
    }
    if (!date) {
      return res.status(400).json({ message: "Event date is required" });
    }
    if (!location || !location.trim()) {
      return res.status(400).json({ message: "Event location is required" });
    }

    // Validate date
    const eventDate = new Date(date);
    if (isNaN(eventDate.getTime())) {
      return res.status(400).json({ message: "Invalid date format" });
    }

    // Validate capacity
    let eventCapacity = 100;
    if (capacity) {
      eventCapacity = parseInt(capacity, 10);
      if (isNaN(eventCapacity) || eventCapacity < 1) {
        return res.status(400).json({ message: "Capacity must be a positive number" });
      }
    }

    // Handle image upload
    let imageUrl = null;
    if (req.file) {
      try {
        // If Cloudinary is configured, use the uploaded image URL
        if (req.file.path) {
          imageUrl = req.file.path;
        } else if (req.file.secure_url) {
          imageUrl = req.file.secure_url;
        } else if (req.file.url) {
          imageUrl = req.file.url;
        } else if (req.file.buffer) {
          // If using memory storage (Cloudinary not configured), skip image
          console.warn("Image uploaded but Cloudinary not configured. Event will be created without image.");
          imageUrl = null;
        }
      } catch (imageError) {
        console.error("Image processing error:", imageError);
        // Continue without image if upload fails
        imageUrl = null;
      }
    }

    // Create event
    const event = await Event.create({
      title: title.trim(),
      description: description?.trim() || "",
      date: eventDate,
      location: location.trim(),
      capacity: eventCapacity,
      imageUrl,
      createdBy: req.user._id
    });

    // Populate creator info
    await event.populate("createdBy", "name email");

    res.status(201).json({
      message: "Event created successfully",
      event
    });
  } catch (err) {
    console.error("Event creation error:", err);
    console.error("Error stack:", err.stack);
    console.error("Request body:", req.body);
    console.error("Request file:", req.file ? "File present" : "No file");
    
    // Handle specific MongoDB errors
    if (err.name === "ValidationError") {
      const errors = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ 
        message: "Validation error", 
        errors 
      });
    }
    
    if (err.code === 11000) {
      return res.status(400).json({ 
        message: "Event with this title already exists" 
      });
    }

    // Handle CastError (invalid ObjectId, etc.)
    if (err.name === "CastError") {
      return res.status(400).json({ 
        message: `Invalid ${err.path}: ${err.value}` 
      });
    }

    // Return detailed error in development, generic in production
    const errorMessage = process.env.NODE_ENV === "development" 
      ? err.message 
      : "Internal server error";
    
    res.status(500).json({ 
      message: "Failed to create event", 
      error: errorMessage,
      ...(process.env.NODE_ENV === "development" && { stack: err.stack })
    });
  }
};

export const getEvents = async (_req, res) => {
  try {
    const events = await Event.find().sort({ date: 1 }).populate("createdBy", "name email");
    res.json(events);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate("createdBy", "name email");
    if (!event) return res.status(404).json({ message: "Event not found" });
    
    const bookings = await Booking.find({ event: event._id, status: "confirmed" });
    const bookedCount = bookings.reduce((sum, b) => sum + b.numberOfTickets, 0);
    
    res.json({ ...event.toObject(), bookedCount, availableTickets: event.capacity - bookedCount });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateEvent = async (req, res) => {
  try {
    const { title, description, date, location, capacity } = req.body;
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admins only" });
    }
    
    if (title) event.title = title;
    if (description !== undefined) event.description = description;
    if (date) event.date = date;
    if (location) event.location = location;
    if (capacity) event.capacity = capacity;
    if (req.file?.path) event.imageUrl = req.file.path;
    
    await event.save();
    res.json(event);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admins only can delete" });
    }
    await Booking.deleteMany({ event: event._id });
    await event.deleteOne();
    res.json({ message: "Deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};


