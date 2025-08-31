const express = require("express");
const router = express.Router();
const { createVehicle, getAvailableVehicles, getAllVehicles, getVehicleBookings } = require("../controllers/vehicleController");

router.post("/", createVehicle);
router.get("/", getAllVehicles);
router.get("/available", getAvailableVehicles);
router.get("/:id/bookings", getVehicleBookings);

module.exports = router;
