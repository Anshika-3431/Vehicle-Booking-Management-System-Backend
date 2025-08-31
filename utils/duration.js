function estimatedRideDurationHours(fromPincode, toPincode) {
  const a = parseInt(String(fromPincode), 10);
  const b = parseInt(String(toPincode), 10);
  if (Number.isNaN(a) || Number.isNaN(b)) {
    throw new Error("Invalid pincodes for duration calculation");
  }
  // spec: abs diff % 24 -> hours within a day
  return Math.abs(b - a) % 24;
}

module.exports = { estimatedRideDurationHours };
