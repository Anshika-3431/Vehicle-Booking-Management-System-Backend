const Booking = require("../models/Booking");
const Vehicle = require("../models/Vehicle");
const { estimatedRideDurationHours } = require("../utils/duration");

// POST /api/bookings
exports.createBooking = async (req, res, next) => {
  try {
    const { vehicleId, fromPincode, toPincode, startTime, customerId } = req.body;
    if (!vehicleId || !fromPincode || !toPincode || !startTime || !customerId) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) return res.status(404).json({ error: "Vehicle not found" });

    const start = new Date(startTime);
    if (isNaN(start.getTime())) return res.status(400).json({ error: "Invalid startTime" });

    const hours = estimatedRideDurationHours(fromPincode, toPincode);
    const end = new Date(start.getTime() + hours * 60 * 60 * 1000);

    // check overlapping booking
    const conflict = await Booking.exists({
      vehicleId: vehicle._id,
      startTime: { $lt: end },
      endTime: { $gt: start }
    });

    if (conflict) {
      return res.status(409).json({ error: "Vehicle already booked for the requested time window" });
    }

    const booking = await Booking.create({
      vehicleId: vehicle._id,
      fromPincode,
      toPincode,
      startTime: start,
      endTime: end,
      customerId
    });

    return res.status(201).json(booking);
  } catch (err) {
    return next(err);
  }
};

// GET /api/bookings
exports.getBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find().populate("vehicleId");
    return res.json(bookings);
  } catch (err) {
    return next(err);
  }
};

exports.cancelBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await Booking.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ error: "Booking not found" });
    return res.json({ message: "Booking cancelled successfully" });
  } catch (err) {
    next(err);
  }
};
