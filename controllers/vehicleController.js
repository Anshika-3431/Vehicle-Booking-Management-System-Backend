const Vehicle = require("../models/Vehicle");
const Booking = require("../models/Booking");
const { estimatedRideDurationHours } = require("../utils/duration");

// POST /api/vehicles → create vehicle
// POST /api/vehicles → create vehicle
exports.createVehicle = async (req, res, next) => {
  try {
    const { name, vehicleNumber, capacityKg, tyres } = req.body;

    if (!name || !vehicleNumber || capacityKg == null || tyres == null) {
      return res.status(400).json({ error: "name, vehicleNumber, capacityKg and tyres are required" });
    }

    const v = await Vehicle.create({ name, vehicleNumber, capacityKg, tyres });
    return res.status(201).json(v);
  } catch (err) {
    return next(err);
  }
};


// GET /api/vehicles/available
exports.getAvailableVehicles = async (req, res, next) => {
  try {
    const { capacityRequired, fromPincode, toPincode, startTime } = req.query;
    if (!capacityRequired || !fromPincode || !toPincode || !startTime) {
      return res.status(400).json({ error: "Missing required query params" });
    }

    const capacityNum = Number(capacityRequired);
    if (Number.isNaN(capacityNum)) return res.status(400).json({ error: "capacityRequired must be a number" });

    const start = new Date(startTime);
    if (isNaN(start.getTime())) return res.status(400).json({ error: "Invalid startTime" });

    const hours = estimatedRideDurationHours(fromPincode, toPincode);
    const end = new Date(start.getTime() + hours * 60 * 60 * 1000);

    // Step 1: vehicles meeting capacity
    const candidates = await Vehicle.find({ capacityKg: { $gte: capacityNum } }).lean();
    if (candidates.length === 0) {
      return res.json({ estimatedRideDurationHours: hours, vehicles: [] });
    }

    const candidateIds = candidates.map(v => v._id);

    // Step 2: find overlapping bookings for those vehicles
    const overlaps = await Booking.find({
      vehicleId: { $in: candidateIds },
      startTime: { $lt: end },
      endTime: { $gt: start }
    }).select("vehicleId").lean();

    const busy = new Set(overlaps.map(o => String(o.vehicleId)));
    const available = candidates.filter(v => !busy.has(String(v._id)));

    return res.json({ estimatedRideDurationHours: hours, vehicles: available });
  } catch (err) {
    return next(err);
  }
};

// GET /api/vehicles → list all vehicles
exports.getAllVehicles = async (req, res, next) => {
  try {
    const vehicles = await Vehicle.find();
    return res.json(vehicles);
  } catch (err) {
    next(err);
  }
};


exports.getVehicleBookings = async (req, res, next) => {
  try {
    const { id } = req.params;
    const bookings = await Booking.find({ vehicleId: id });
    return res.json(bookings);
  } catch (err) {
    next(err);
  }
};
