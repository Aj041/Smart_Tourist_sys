const mongoose = require("mongoose");

const incidentSchema = new mongoose.Schema({
  reportId:    { type: String, unique: true },
  title:       { type: String, required: true },
  description: { type: String, required: true },
  type: {
    type: String,
    enum: ["Theft", "Medical", "Missing Person", "Accident", "Natural Disaster", "Other"],
    required: true,
  },
  touristId:   { type: mongoose.Schema.Types.ObjectId, ref: "Tourist", default: null },
  touristName: { type: String, default: "Unknown" },
  location:    { type: String, required: true },
  lat:         { type: Number, default: null },
  lng:         { type: Number, default: null },
  severity:    { type: String, enum: ["critical", "high", "medium", "low"], default: "medium" },
  status:      { type: String, enum: ["Open", "In Progress", "Resolved", "Closed"], default: "Open" },
  attachments: [{ type: String }],
  reportedBy:  { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  assignedTo:  { type: String, default: null },
  resolvedAt:  { type: Date, default: null },
}, { timestamps: true });

incidentSchema.pre("save", async function (next) {
  if (!this.reportId) {
    const count = await mongoose.model("IncidentReport").countDocuments();
    this.reportId = `RPT-${new Date().getFullYear()}-${String(count + 1).padStart(4, "0")}`;
  }
  next();
});

module.exports = mongoose.model("IncidentReport", incidentSchema);
