// controllers/incidentController.js
const IncidentReport = require("../models/IncidentReport");

exports.getAll = async (req, res) => {
  try {
    const { status, severity, type, page = 1, limit = 50 } = req.query;
    const filter = {};
    if (status)   filter.status   = status;
    if (severity) filter.severity = severity;
    if (type)     filter.type     = type;
    const skip  = (Number(page) - 1) * Number(limit);
    const total = await IncidentReport.countDocuments(filter);
    const data  = await IncidentReport.find(filter)
      .sort("-createdAt").skip(skip).limit(Number(limit))
      .populate("touristId", "touristId fullName")
      .populate("reportedBy", "name email");
    res.json({ success: true, count: data.length, total, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getOne = async (req, res) => {
  try {
    const r = await IncidentReport.findOne({ $or: [{ reportId: req.params.id }, { _id: req.params.id }] })
      .populate("touristId", "touristId fullName nationality")
      .populate("reportedBy", "name email");
    if (!r) return res.status(404).json({ success: false, error: "Report not found" });
    res.json({ success: true, data: r });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { title, description, type, touristId, touristName, location, severity, lat, lng, assignedTo } = req.body;
    if (!title || !description || !type || !location)
      return res.status(400).json({ success: false, error: "title, description, type, location required" });

    const attachments = req.files ? req.files.map(f => `/uploads/${f.filename}`) : [];
    const report = await IncidentReport.create({
      title, description, type,
      touristId: touristId || null,
      touristName: touristName || "Unknown",
      location, lat, lng, severity: severity || "medium",
      attachments,
      reportedBy: req.user?._id || null,
      assignedTo: assignedTo || null,
    });
    res.status(201).json({ success: true, data: report });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const { status, severity, assignedTo, title, description } = req.body;
    const update = {};
    if (status)      update.status      = status;
    if (severity)    update.severity    = severity;
    if (assignedTo)  update.assignedTo  = assignedTo;
    if (title)       update.title       = title;
    if (description) update.description = description;
    if (status === "Resolved" || status === "Closed") update.resolvedAt = new Date();

    const r = await IncidentReport.findOneAndUpdate(
      { $or: [{ reportId: req.params.id }, { _id: req.params.id }] },
      update, { new: true, runValidators: true }
    );
    if (!r) return res.status(404).json({ success: false, error: "Report not found" });
    res.json({ success: true, data: r });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const r = await IncidentReport.findOneAndDelete({ $or: [{ reportId: req.params.id }, { _id: req.params.id }] });
    if (!r) return res.status(404).json({ success: false, error: "Report not found" });
    res.json({ success: true, message: "Report deleted" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
