// controllers/statsController.js
const Tourist        = require("../models/Tourist");
const Alert          = require("../models/Alert");
const IncidentReport = require("../models/IncidentReport");
const User           = require("../models/User");

exports.getDashboard = async (req, res) => {
  try {
    const [
      totalTourists, activeTourists, missingTourists, highRiskTourists,
      totalAlerts, activeAlerts, criticalAlerts, panicAlerts,
      totalReports, openReports,
      totalUsers,
      statusBreakdown, alertSeverityBreakdown, incidentTypeBreakdown,
      recentTourists, recentAlerts,
    ] = await Promise.all([
      Tourist.countDocuments(),
      Tourist.countDocuments({ status: { $in: ["Safe", "Caution"] } }),
      Tourist.countDocuments({ status: "Missing" }),
      Tourist.countDocuments({ status: "High Risk" }),
      Alert.countDocuments(),
      Alert.countDocuments({ status: { $in: ["Active", "Dispatched"] } }),
      Alert.countDocuments({ severity: "critical", status: { $in: ["Active","Dispatched"] } }),
      Alert.countDocuments({ type: "Panic Button Triggered", status: { $in: ["Active","Dispatched"] } }),
      IncidentReport.countDocuments(),
      IncidentReport.countDocuments({ status: { $in: ["Open", "In Progress"] } }),
      User.countDocuments(),
      Tourist.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      Alert.aggregate([{ $group: { _id: "$severity", count: { $sum: 1 } } }]),
      IncidentReport.aggregate([{ $group: { _id: "$type", count: { $sum: 1 } } }]),
      Tourist.find().sort("-createdAt").limit(5).select("touristId fullName status safetyScore nationality createdAt"),
      Alert.find({ status: { $in: ["Active","Dispatched"] } }).sort("-createdAt").limit(5),
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          totalTourists, activeTourists, missingTourists, highRiskTourists,
          totalAlerts, activeAlerts, criticalAlerts, panicAlerts,
          totalReports, openReports, totalUsers,
        },
        statusBreakdown:       Object.fromEntries(statusBreakdown.map(s => [s._id, s.count])),
        alertSeverityBreakdown: Object.fromEntries(alertSeverityBreakdown.map(s => [s._id, s.count])),
        incidentTypeBreakdown:  Object.fromEntries(incidentTypeBreakdown.map(s => [s._id, s.count])),
        recentTourists,
        recentAlerts,
        lastUpdated: new Date().toISOString(),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
