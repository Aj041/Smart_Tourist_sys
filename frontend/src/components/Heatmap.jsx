// src/components/Heatmap.jsx
// SVG map of Tamil Nadu with real-ish geo projection + live tourist pins + density blobs

import React, { useEffect, useState } from "react";

// Bounding box for Tamil Nadu + surroundings
const MAP_BOUNDS = { minLat: 8.0, maxLat: 13.5, minLng: 76.2, maxLng: 80.8 };
const W = 600, H = 520;

function project(lat, lng) {
  const x = ((lng - MAP_BOUNDS.minLng) / (MAP_BOUNDS.maxLng - MAP_BOUNDS.minLng)) * W;
  const y = ((MAP_BOUNDS.maxLat - lat) / (MAP_BOUNDS.maxLat - MAP_BOUNDS.minLat)) * H;
  return { x, y };
}

const STATUS_COLOR = {
  "Safe":      { fill: "#22c55e", stroke: "#16a34a", glow: "#bbf7d0" },
  "Caution":   { fill: "#f59e0b", stroke: "#d97706", glow: "#fde68a" },
  "High Risk": { fill: "#ef4444", stroke: "#dc2626", glow: "#fecaca" },
  "Missing":   { fill: "#a855f7", stroke: "#9333ea", glow: "#e9d5ff" },
};

// Tamil Nadu approximate outline (simplified polygon — lat/lng pairs)
const TN_OUTLINE = [
  [13.35,80.25],[13.12,80.30],[12.97,80.22],[12.63,80.19],[12.28,79.98],
  [11.94,79.83],[11.66,79.75],[11.35,79.85],[11.10,79.92],[10.77,79.85],
  [10.35,79.50],[9.92,78.88],[9.55,78.17],[9.21,77.50],[8.89,76.97],
  [8.40,77.02],[8.07,77.52],[8.18,78.10],[8.55,78.65],[8.92,78.72],
  [9.25,79.02],[9.55,79.35],[9.94,79.65],[10.22,79.80],[10.50,79.52],
  [10.72,79.00],[11.00,78.45],[11.40,77.95],[11.80,77.60],[12.20,77.45],
  [12.65,77.60],[13.00,77.55],[13.20,77.82],[13.35,78.20],[13.50,78.80],
  [13.35,79.50],[13.35,80.25],
].map(([lat, lng]) => project(lat, lng));

const TN_PATH = TN_OUTLINE.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ") + " Z";

// Static density hotspots (tourist clusters)
const HOTSPOTS = [
  { lat: 13.05, lng: 80.27, radius: 55, label: "Chennai", tourists: 347 },
  { lat: 9.92,  lng: 78.12, radius: 40, label: "Madurai", tourists: 189 },
  { lat: 11.41, lng: 76.69, radius: 35, label: "Ooty",    tourists: 142 },
  { lat: 10.24, lng: 77.49, radius: 30, label: "Kodaikanal", tourists: 98 },
  { lat: 12.63, lng: 80.19, radius: 28, label: "Mahabalipuram", tourists: 76 },
  { lat: 11.66, lng: 78.15, radius: 22, label: "Salem",   tourists: 54 },
  { lat: 10.79, lng: 79.13, radius: 20, label: "Thanjavur", tourists: 43 },
];

function densityColor(tourists) {
  if (tourists > 300) return { fill: "rgba(239,68,68,0.18)", stroke: "rgba(239,68,68,0.5)" };
  if (tourists > 150) return { fill: "rgba(249,115,22,0.15)", stroke: "rgba(249,115,22,0.45)" };
  if (tourists > 80)  return { fill: "rgba(234,179,8,0.15)",  stroke: "rgba(234,179,8,0.45)"  };
  return { fill: "rgba(34,197,94,0.13)", stroke: "rgba(34,197,94,0.4)" };
}

// Animated pulse ring
function PulseRing({ cx, cy, color }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r="10" fill={color} opacity="0.5">
        <animate attributeName="r" values="10;22;10" dur="2s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.5;0;0.5" dur="2s" repeatCount="indefinite" />
      </circle>
    </g>
  );
}

export default function Heatmap({ tourists = [], onSelectTourist }) {
  const [tick, setTick] = useState(0);
  const [tooltip, setTooltip] = useState(null);
  const [hoveredHotspot, setHoveredHotspot] = useState(null);

  // Jitter tourist pins slightly every 3s to simulate live movement
  const [jitter, setJitter] = useState({});
  useEffect(() => {
    const id = setInterval(() => {
      const j = {};
      tourists.forEach(t => {
        if (t.status !== "Missing") {
          j[t.id] = {
            dlat: (Math.random() - 0.5) * 0.03,
            dlng: (Math.random() - 0.5) * 0.03,
          };
        }
      });
      setJitter(j);
      setTick(n => n + 1);
    }, 3000);
    return () => clearInterval(id);
  }, [tourists]);

  return (
    <div className="w-full">
      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 mb-4">
        {Object.entries(STATUS_COLOR).map(([status, c]) => (
          <div key={status} className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full border-2" style={{ background: c.fill, borderColor: c.stroke }} />
            <span className="text-xs font-semibold text-slate-600">{status}</span>
          </div>
        ))}
        <div className="ml-auto flex items-center gap-1.5 text-xs text-emerald-600 font-semibold">
          <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          Live • updates every 3s
        </div>
      </div>

      {/* SVG Map */}
      <div className="relative bg-gradient-to-br from-blue-950 to-slate-900 rounded-2xl overflow-hidden border border-slate-700">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full"
          style={{ maxHeight: 520 }}
        >
          {/* Ocean background grid */}
          <defs>
            <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
              <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="0.5" />
            </pattern>
            {/* Glow filter */}
            <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <filter id="softglow" x="-100%" y="-100%" width="300%" height="300%">
              <feGaussianBlur stdDeviation="8" result="coloredBlur" />
              <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>

          <rect width={W} height={H} fill="url(#grid)" />

          {/* Density heat blobs */}
          {HOTSPOTS.map((h, i) => {
            const { x, y } = project(h.lat, h.lng);
            const dc = densityColor(h.tourists);
            return (
              <g key={i}>
                {/* Outer glow blob */}
                <circle
                  cx={x} cy={y} r={h.radius * 1.8}
                  fill={dc.fill}
                  style={{ filter: "blur(12px)" }}
                />
                {/* Inner blob */}
                <circle
                  cx={x} cy={y} r={h.radius}
                  fill={dc.fill}
                  stroke={dc.stroke}
                  strokeWidth="1"
                  style={{ filter: "blur(4px)" }}
                />
              </g>
            );
          })}

          {/* Tamil Nadu outline */}
          <path
            d={TN_PATH}
            fill="rgba(96,165,250,0.08)"
            stroke="rgba(147,197,253,0.6)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />

          {/* Hotspot labels on hover */}
          {HOTSPOTS.map((h, i) => {
            const { x, y } = project(h.lat, h.lng);
            return (
              <g key={`label-${i}`}>
                <circle
                  cx={x} cy={y} r={h.radius * 0.6}
                  fill="transparent"
                  stroke="transparent"
                  style={{ cursor: "pointer" }}
                  onMouseEnter={() => setHoveredHotspot(h)}
                  onMouseLeave={() => setHoveredHotspot(null)}
                />
                <text
                  x={x} y={y - h.radius * 0.7 - 4}
                  textAnchor="middle"
                  fill="rgba(203,213,225,0.75)"
                  fontSize="9"
                  fontWeight="600"
                  fontFamily="Inter, sans-serif"
                  style={{ pointerEvents: "none" }}
                >
                  {h.label}
                </text>
                <text
                  x={x} y={y - h.radius * 0.7 + 8}
                  textAnchor="middle"
                  fill="rgba(148,163,184,0.6)"
                  fontSize="7.5"
                  fontFamily="Inter, sans-serif"
                  style={{ pointerEvents: "none" }}
                >
                  {h.tourists} tourists
                </text>
              </g>
            );
          })}

          {/* Tourist pins */}
          {tourists.map(t => {
            if (!t.lat || !t.lng) return null;
            const j = jitter[t.id] || { dlat: 0, dlng: 0 };
            const { x, y } = project(
              t.lat + j.dlat,
              t.lng + j.dlng
            );
            const c = STATUS_COLOR[t.status] || STATUS_COLOR["Safe"];
            const initials = (t.fullName || "").split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();

            return (
              <g
                key={t.id}
                style={{ cursor: "pointer" }}
                onClick={() => onSelectTourist && onSelectTourist(t)}
                onMouseEnter={() => setTooltip({ t, x, y })}
                onMouseLeave={() => setTooltip(null)}
                filter="url(#glow)"
              >
                {/* Pulse for active statuses */}
                {t.status !== "Safe" && (
                  <PulseRing cx={x} cy={y} color={c.glow} />
                )}
                {/* Pin circle */}
                <circle cx={x} cy={y} r="13" fill={c.fill} stroke={c.stroke} strokeWidth="2" />
                <text
                  x={x} y={y + 4}
                  textAnchor="middle"
                  fill="white"
                  fontSize="8"
                  fontWeight="800"
                  fontFamily="Inter, sans-serif"
                  style={{ pointerEvents: "none" }}
                >
                  {initials}
                </text>
              </g>
            );
          })}

          {/* Tooltip */}
          {tooltip && (() => {
            const { t, x, y } = tooltip;
            const c = STATUS_COLOR[t.status] || STATUS_COLOR["Safe"];
            const tx = x > W - 130 ? x - 140 : x + 20;
            const ty = y > H - 80  ? y - 90  : y - 10;
            return (
              <g style={{ pointerEvents: "none" }}>
                <rect x={tx} y={ty} width="130" height="70" rx="8" ry="8"
                  fill="rgba(15,23,42,0.95)" stroke={c.stroke} strokeWidth="1.5" />
                <text x={tx + 10} y={ty + 18} fill="white" fontSize="10" fontWeight="800" fontFamily="Inter, sans-serif">
                  {t.fullName}
                </text>
                <text x={tx + 10} y={ty + 32} fill={c.fill} fontSize="8.5" fontWeight="700" fontFamily="Inter, sans-serif">
                  ● {t.status}
                </text>
                <text x={tx + 10} y={ty + 45} fill="rgba(148,163,184,1)" fontSize="8" fontFamily="Inter, sans-serif">
                  {t.location?.slice(0, 22)}
                </text>
                <text x={tx + 10} y={ty + 58} fill="rgba(148,163,184,0.8)" fontSize="7.5" fontFamily="Inter, sans-serif">
                  Score: {t.safetyScore} · Click to view
                </text>
              </g>
            );
          })()}

          {/* Hotspot tooltip */}
          {hoveredHotspot && (() => {
            const { x, y } = project(hoveredHotspot.lat, hoveredHotspot.lng);
            const tx = x > W - 130 ? x - 140 : x + 20;
            const ty = y > H - 70  ? y - 70  : y + 15;
            const dc = densityColor(hoveredHotspot.tourists);
            return (
              <g style={{ pointerEvents: "none" }}>
                <rect x={tx} y={ty} width="130" height="50" rx="8" ry="8"
                  fill="rgba(15,23,42,0.95)" stroke={dc.stroke} strokeWidth="1.5" />
                <text x={tx + 10} y={ty + 18} fill="white" fontSize="10" fontWeight="800" fontFamily="Inter, sans-serif">
                  {hoveredHotspot.label}
                </text>
                <text x={tx + 10} y={ty + 35} fill="rgba(148,163,184,1)" fontSize="8.5" fontFamily="Inter, sans-serif">
                  {hoveredHotspot.tourists} active tourists
                </text>
              </g>
            );
          })()}
        </svg>

        {/* Compass */}
        <div className="absolute top-3 right-3 w-8 h-8 bg-slate-800/80 rounded-full flex items-center justify-center text-slate-300 text-xs font-black border border-slate-600">
          N↑
        </div>

        {/* Tick indicator */}
        <div className="absolute bottom-3 left-3 flex items-center gap-1.5 bg-slate-900/80 px-2.5 py-1.5 rounded-full border border-slate-700">
          <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
          <span className="text-slate-400 text-xs font-mono">Update #{tick}</span>
        </div>
      </div>

      {/* Density legend */}
      <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "High Density", color: "bg-red-500", sub: "> 300 tourists" },
          { label: "Medium",       color: "bg-orange-500", sub: "150–300" },
          { label: "Low",          color: "bg-yellow-500", sub: "80–150" },
          { label: "Sparse",       color: "bg-green-500", sub: "< 80 tourists" },
        ].map(d => (
          <div key={d.label} className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
            <div className={`w-3 h-3 rounded-full flex-shrink-0 ${d.color} opacity-80`} />
            <div>
              <p className="text-xs font-bold text-slate-700">{d.label}</p>
              <p className="text-xs text-slate-400">{d.sub}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
