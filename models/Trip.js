const mongoose = require("mongoose");

const tripSchema = new mongoose.Schema({
  driver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Driver",
    required: true
  },
  vehicle: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Vehicle",
    required: true
  },
  origin: { type: String, required: true },
  destination: { type: String, required: true },
  distance: { type: Number, required: true },
  status: {
    type: String,
    enum: ["pending", "ongoing", "completed", "cancelled"], 
  }
}, { timestamps: true });

module.exports = mongoose.model("Trip", tripSchema);
