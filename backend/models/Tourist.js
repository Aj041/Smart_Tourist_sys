const mongoose = require("mongoose");

const touristSchema = new mongoose.Schema({
  touristId:     { type: String, unique: true },
  fullName:      { type: String, required: true, trim: true },
  passport:      { type: String, required: true, trim: true },
  nationality:   { type: String, required: true },
  startDate:     { type: Date, required: true },
  endDate:       { type: Date, required: true },
  itinerary:     { type: String, default: "" },
  emergencyName: { type: String, required: true },
  emergencyPhone:{ type: String, required: true },
  idProofUrl:    { type: String, default: null },
  location:      { type: String, default: "Not yet active" },
  lat:           { type: Number, default: null },
  lng:           { type: Number, default: null },
  safetyScore:   { type: Number, default: 100, min: 0, max: 100 },
  status:        { type: String, enum: ["Safe", "Caution", "High Risk", "Missing"], default: "Safe" },
  registeredBy:  { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
}, { timestamps: true });

touristSchema.pre("save", async function (next) {
  if (!this.touristId) {
    const count = await mongoose.model("Tourist").countDocuments();
    const serial = String(count + 1).padStart(4, "0");
    this.touristId = `TID-${new Date().getFullYear()}-${serial}`;
  }
  next();
});

module.exports = mongoose.model("Tourist", touristSchema);
