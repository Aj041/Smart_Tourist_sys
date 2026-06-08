// src/data/dummyData.js

export const TOURISTS = [
  {
    id: "TID-2024-0891", fullName: "Arjun Mehta", passport: "P1234567",
    location: "Marina Beach, Chennai", safetyScore: 92, status: "Safe",
    nationality: "Indian", lastSeen: "2 min ago",
    startDate: "2024-12-01", endDate: "2024-12-15",
    emergencyName: "Rahul Mehta", emergencyPhone: "+91-9876543210",
    itinerary: "Day 1: Chennai → Day 2: Mahabalipuram → Day 3: Madurai",
    registeredAt: "2024-11-30T10:00:00.000Z",
    lat: 13.0499, lng: 80.2824,
  },
  {
    id: "TID-2024-0892", fullName: "Sophie Laurent", passport: "FR9876543",
    location: "Mahabalipuram Shore Temple", safetyScore: 78, status: "Caution",
    nationality: "French", lastSeen: "8 min ago",
    startDate: "2024-12-03", endDate: "2024-12-20",
    emergencyName: "Pierre Laurent", emergencyPhone: "+33-612345678",
    itinerary: "Day 1: Chennai → Day 2: Pondicherry → Day 3: Mahabalipuram",
    registeredAt: "2024-12-02T09:00:00.000Z",
    lat: 12.6269, lng: 80.1927,
  },
  {
    id: "TID-2024-0893", fullName: "Kenji Tanaka", passport: "JP5544332",
    location: "Ooty Lake", safetyScore: 45, status: "High Risk",
    nationality: "Japanese", lastSeen: "34 min ago",
    startDate: "2024-12-05", endDate: "2024-12-18",
    emergencyName: "Yuki Tanaka", emergencyPhone: "+81-9012345678",
    itinerary: "Day 1: Ooty → Day 2: Kodaikanal → Day 3: Munnar",
    registeredAt: "2024-12-04T08:30:00.000Z",
    lat: 11.4064, lng: 76.6932,
  },
  {
    id: "TID-2024-0894", fullName: "Priya Nair", passport: "K7654321",
    location: "Meenakshi Temple, Madurai", safetyScore: 95, status: "Safe",
    nationality: "Indian", lastSeen: "1 min ago",
    startDate: "2024-12-01", endDate: "2024-12-10",
    emergencyName: "Suresh Nair", emergencyPhone: "+91-9988776655",
    itinerary: "Day 1: Madurai → Day 2: Rameswaram → Day 3: Kanyakumari",
    registeredAt: "2024-11-30T07:00:00.000Z",
    lat: 9.9195, lng: 78.1193,
  },
  {
    id: "TID-2024-0895", fullName: "David Okonkwo", passport: "NG2233445",
    location: "Kodaikanal Lake", safetyScore: 61, status: "Caution",
    nationality: "Nigerian", lastSeen: "15 min ago",
    startDate: "2024-12-06", endDate: "2024-12-22",
    emergencyName: "Chidi Okonkwo", emergencyPhone: "+234-8012345678",
    itinerary: "Day 1: Kodaikanal → Day 2: Munnar → Day 3: Wayanad",
    registeredAt: "2024-12-05T11:00:00.000Z",
    lat: 10.2381, lng: 77.4892,
  },
  {
    id: "TID-2024-0896", fullName: "Emma Wilson", passport: "GB1122334",
    location: "Unknown", safetyScore: 12, status: "Missing",
    nationality: "British", lastSeen: "3 hrs ago",
    startDate: "2024-12-04", endDate: "2024-12-19",
    emergencyName: "James Wilson", emergencyPhone: "+44-7912345678",
    itinerary: "Day 1: Chennai → Day 2: ECR Highway → Day 3: Pondicherry",
    registeredAt: "2024-12-03T06:00:00.000Z",
    lat: 11.9416, lng: 79.8083,
  },
];

export const ALERTS = [
  { id: "ALT-001", type: "Geo-fence Violation",   tourist: "Kenji Tanaka",   time: "10:34 AM", location: "Restricted Zone, Nilgiris",  severity: "high",     status: "Active",        desc: "Tourist has entered a restricted forest area beyond permitted boundary." },
  { id: "ALT-002", type: "Panic Button Triggered", tourist: "Sophie Laurent", time: "09:12 AM", location: "ECR Highway, Chennai",        severity: "critical", status: "Dispatched",    desc: "SOS activated. Emergency contacts notified. Nearest unit dispatched." },
  { id: "ALT-003", type: "Inactivity Detected",    tourist: "David Okonkwo",  time: "08:55 AM", location: "Kodaikanal Lake",             severity: "medium",   status: "Active",        desc: "No GPS or app activity for over 45 minutes in a remote area." },
  { id: "ALT-004", type: "Geo-fence Violation",    tourist: "Emma Wilson",    time: "07:30 AM", location: "Unknown Sector",              severity: "critical", status: "Missing Filed", desc: "Tourist last pinged outside safe zone. Signal lost. Missing report filed." },
  { id: "ALT-005", type: "Inactivity Detected",    tourist: "Arjun Mehta",    time: "11:02 AM", location: "Marina Beach",                severity: "low",      status: "Active",        desc: "Brief inactivity window detected. Tourist confirmed safe via callback." },
];

export const STATS = { activeTourists: 1247, highRiskAlerts: 8, panicRequests: 3, missingTourists: 1 };

export const FEATURES = [
  { icon: "🔗", title: "Blockchain Digital ID",    desc: "Tamper-proof digital identity for every registered tourist, secured on distributed ledger technology." },
  { icon: "📍", title: "Geo-fencing Alerts",       desc: "Real-time perimeter monitoring alerts authorities when tourists enter restricted or high-risk zones." },
  { icon: "🆘", title: "One-Touch Panic Button",   desc: "Instant distress signal with GPS coordinates sent to nearest emergency response unit in under 10 seconds." },
  { icon: "🤖", title: "AI Safety Monitoring",     desc: "Machine learning models analyze movement patterns, inactivity, and anomalies to predict risk proactively." },
];
