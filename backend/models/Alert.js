const mongoose = require("mongoose");

const alertSchema = new mongoose.Schema({
  alertId:     { type: String, unique: true },
  type: {
    type: String, required: true,
    enum: ["Geo-fence Violation", "Panic Button Triggered", "Inactivity Detected", "Medical Emergency", "Suspicious Activity"],
  },
  touristId:   { type: mongoose.Schema.Types.ObjectId, ref: "Tourist", required: true },
  touristName: { type: String, required: true },
  location:    { type: String, required: true },
  lat:         { type: Number, default: null },
  lng:         { type: Number, default: null },
  severity:    { type: String, enum: ["critical", "high", "medium", "low"], required: true },
  status:      { type: String, enum: ["Active", "Dispatched", "Resolved", "Closed"], default: "Active" },
  description: { type: String, default: "" },
  assignedUnit:{ type: String, default: null },
  resolvedAt:  { type: Date, default: null },
  resolvedBy:  { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
}, { timestamps: true });

alertSchema.pre("save", async function (next) {
  if (!this.alertId) {
    const count = await mongoose.model("Alert").countDocuments();
    this.alertId = `ALT-${String(count + 1).padStart(3, "0")}`;
  }
  next();
});

module.exports = mongoose.model("Alert", alertSchema);
