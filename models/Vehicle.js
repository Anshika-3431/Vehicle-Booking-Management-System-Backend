const mongoose = require("mongoose");

const vehicleSchema = new mongoose.Schema({
  name: { type: String, required: true },
  vehicleNumber: { type: String, required: true, unique: true },
  capacityKg: { type: Number, required: true },
  tyres: { type: Number, required: true }
});

module.exports = mongoose.model("Vehicle", vehicleSchema);
