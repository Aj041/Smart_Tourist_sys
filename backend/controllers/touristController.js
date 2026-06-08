// controllers/touristController.js
const Tourist = require("../models/Tourist");

exports.getAll = async (req, res) => {
  try {
    const { status, nationality, search, page = 1, limit = 50 } = req.query;
    const filter = {};
    if (status)      filter.status      = status;
    if (nationality) filter.nationality = new RegExp(nationality, "i");
    if (search) {
      const re = new RegExp(search, "i");
      filter.$or = [{ fullName: re }, { touristId: re }, { passport: re }, { nationality: re }];
    }
    const skip  = (Number(page) - 1) * Number(limit);
    const total = await Tourist.countDocuments(filter);
    const data  = await Tourist.find(filter).sort("-createdAt").skip(skip).limit(Number(limit));
    res.json({ success: true, count: data.length, total, page: Number(page), data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getOne = async (req, res) => {
  try {
    const t = await Tourist.findOne({ $or: [{ touristId: req.params.id }, { _id: req.params.id.match(/^[a-f\d]{24}$/i) ? req.params.id : null }] });
    if (!t) return res.status(404).json({ success: false, error: "Tourist not found" });
    res.json({ success: true, data: t });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.register = async (req, res) => {
  try {
    const { fullName, passport, nationality, startDate, endDate, itinerary, emergencyName, emergencyPhone } = req.body;
    const required = { fullName, passport, nationality, startDate, endDate, emergencyName, emergencyPhone };
    const missing = Object.entries(required).filter(([, v]) => !v).map(([k]) => k);
    if (missing.length) return res.status(400).json({ success: false, error: "Missing fields", fields: missing });

    const dup = await Tourist.findOne({ passport });
    if (dup) return res.status(409).json({ success: false, error: "Passport/Aadhaar already registered" });

    const tourist = await Tourist.create({
      fullName, passport, nationality,
      startDate: new Date(startDate),
      endDate:   new Date(endDate),
      itinerary: itinerary || "",
      emergencyName, emergencyPhone,
      idProofUrl: req.file ? `/uploads/${req.file.filename}` : null,
      registeredBy: req.user?._id || null,
    });
    res.status(201).json({ success: true, message: "Tourist registered", data: tourist });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const { status, location, safetyScore, lat, lng, ...rest } = req.body;
    const update = { ...rest };
    if (status)      update.status      = status;
    if (location)    update.location    = location;
    if (safetyScore !== undefined) update.safetyScore = safetyScore;
    if (lat !== undefined) update.lat = lat;
    if (lng !== undefined) update.lng = lng;

    const t = await Tourist.findOneAndUpdate(
      { $or: [{ touristId: req.params.id }, { _id: req.params.id }] },
      update, { new: true, runValidators: true }
    );
    if (!t) return res.status(404).json({ success: false, error: "Tourist not found" });
    res.json({ success: true, data: t });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const t = await Tourist.findOneAndDelete({ $or: [{ touristId: req.params.id }, { _id: req.params.id }] });
    if (!t) return res.status(404).json({ success: false, error: "Tourist not found" });
    res.json({ success: true, message: "Tourist removed" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
