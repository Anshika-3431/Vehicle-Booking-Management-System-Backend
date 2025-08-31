// controllers/tripController.js

const Trip = require("../models/Trip");

// ➝ Create Trip
exports.createTrip = async (req, res) => {
  try {
    const { driver, vehicle, origin, destination, distance } = req.body;

    // Driver availability check
    const ongoingDriverTrip = await Trip.findOne({ driver, status: "ongoing" });
    if (ongoingDriverTrip) {
      return res.status(400).json({ message: "Driver already on another ongoing trip" });
    }

    // Vehicle availability check
    const ongoingVehicleTrip = await Trip.findOne({ vehicle, status: "ongoing" });
    if (ongoingVehicleTrip) {
      return res.status(400).json({ message: "Vehicle already on another ongoing trip" });
    }

    // New Trip
    const trip = new Trip({
      driver,
      vehicle,
      origin,
      destination,
      distance,
      status: "pending"
    });

    await trip.save();
    res.status(201).json(trip);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ➝ Get All Trips
exports.getTrips = async (req, res) => {
  try {
    const trips = await Trip.find()
      .populate("driver")
      .populate("vehicle");
    res.json(trips);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ➝ Update Trip Status
exports.updateTripStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const trip = await Trip.findByIdAndUpdate(id, { status }, { new: true })
      .populate("driver")
      .populate("vehicle");

    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    res.json(trip);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
