// controllers/alertController.js
const Alert  = require("../models/Alert");
const Tourist = require("../models/Tourist");

exports.getAll = async (req, res) => {
  try {
    const { severity, status, type, page = 1, limit = 50 } = req.query;
    const filter = {};
    if (severity && severity !== "all") filter.severity = severity;
    if (status   && status   !== "all") filter.status   = status;
    if (type)    filter.type = new RegExp(type, "i");

    const skip  = (Number(page) - 1) * Number(limit);
    const total = await Alert.countDocuments(filter);
    const data  = await Alert.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip).limit(Number(limit))
      .populate("touristId", "touristId fullName nationality");

    // severity ordering
    const order = { critical: 0, high: 1, medium: 2, low: 3 };
    data.sort((a, b) => (order[a.severity] ?? 9) - (order[b.severity] ?? 9));

    res.json({ success: true, count: data.length, total, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getOne = async (req, res) => {
  try {
    const a = await Alert.findOne({ $or: [{ alertId: req.params.id }, { _id: req.params.id }] })
      .populate("touristId", "touristId fullName nationality");
    if (!a) return res.status(404).json({ success: false, error: "Alert not found" });
    res.json({ success: true, data: a });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { type, touristId, touristName, location, severity, description, lat, lng } = req.body;
    if (!type || !touristId || !location || !severity)
      return res.status(400).json({ success: false, error: "type, touristId, location, severity required" });

    // Find tourist by touristId string or ObjectId
    const tourist = await Tourist.findOne({ $or: [{ touristId }, { _id: touristId }] });
    if (!tourist) return res.status(404).json({ success: false, error: "Tourist not found" });

    const alert = await Alert.create({
      type, touristId: tourist._id,
      touristName: touristName || tourist.fullName,
      location, lat, lng, severity,
      description: description || "",
    });

    // Downgrade tourist safety score on alert
    const scoreDrop = { critical: 30, high: 20, medium: 10, low: 5 }[severity] || 10;
    await Tourist.findByIdAndUpdate(tourist._id, {
      $inc: { safetyScore: -scoreDrop },
      status: severity === "critical" ? "High Risk" : severity === "high" ? "Caution" : tourist.status,
    });

    res.status(201).json({ success: true, data: alert });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.resolve = async (req, res) => {
  try {
    const a = await Alert.findOneAndUpdate(
      { $or: [{ alertId: req.params.id }, { _id: req.params.id }] },
      { status: "Resolved", resolvedAt: new Date(), resolvedBy: req.user?._id || null },
      { new: true }
    );
    if (!a) return res.status(404).json({ success: false, error: "Alert not found" });
    res.json({ success: true, message: "Alert resolved", data: a });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.assign = async (req, res) => {
  try {
    const { unit } = req.body;
    const a = await Alert.findOneAndUpdate(
      { $or: [{ alertId: req.params.id }, { _id: req.params.id }] },
      { status: "Dispatched", assignedUnit: unit || "Nearest Available Unit" },
      { new: true }
    );
    if (!a) return res.status(404).json({ success: false, error: "Alert not found" });
    res.json({ success: true, data: a });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const a = await Alert.findOneAndDelete({ $or: [{ alertId: req.params.id }, { _id: req.params.id }] });
    if (!a) return res.status(404).json({ success: false, error: "Alert not found" });
    res.json({ success: true, message: "Alert deleted" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
