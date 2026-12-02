"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Player {
  id: string;
  fullName: string;
  position: string;
  jerseyNumber: number;
  totalPoints: number;
  photoUrl?: string;
}

const positionCoords: Record<string, { top: string; left: string }> = {
  GK:  { top: "88%", left: "50%" },
  CB:  { top: "72%", left: "50%" },
  LB:  { top: "72%", left: "28%" },
  RB:  { top: "72%", left: "72%" },
  LWB: { top: "68%", left: "18%" },
  RWB: { top: "68%", left: "82%" },
  CDM: { top: "58%", left: "50%" },
  CM:  { top: "48%", left: "42%" },
  CAM: { top: "38%", left: "50%" },
  LM:  { top: "45%", left: "22%" },
  RM:  { top: "45%", left: "78%" },
  LW:  { top: "28%", left: "18%" },
  RW:  { top: "28%", left: "82%" },
  ST:  { top: "15%", left: "50%" },
  CF:  { top: "18%", left: "45%" },
  SS:  { top: "22%", left: "55%" },
};

export default function Dashboard() {
  const [darkMode, setDarkMode] = useState(false);

useEffect(() => {
  const saved = localStorage.getItem("darkMode");
  if (saved === "true") setDarkMode(true);
}, []);

const toggleDark = () => {
  const next = !darkMode;
  setDarkMode(next);
  localStorage.setItem("darkMode", String(next));
};
  const [players, setPlayers] = useState<Player[]>([]);
  const [showNotifs, setShowNotifs] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [totw, setTotw] = useState<string[]>([]);
  const router = useRouter();

  const bg = darkMode ? "#0f0f0f" : "#f8fafc";
  const card = darkMode ? "#1a1a1a" : "#ffffff";
  const text = darkMode ? "#fff" : "#111";
  const border = darkMode ? "#333" : "#e5e7eb";

  const loadPlayers = () => {
    fetch("https://pansfootball-api-production.up.railway.app/api/players").then(r => r.json()).then(setPlayers);
  };

  const loadNotifs = () => {
    fetch("https://pansfootball-api-production.up.railway.app/api/auth/notifications").then(r => r.json()).then(setNotifications);
  };

  useEffect(() => { loadPlayers(); loadNotifs(); }, []);

  const toggleTotw = (id: string) => {
    setTotw(prev => prev.includes(id) ? prev.filter(x => x !== id) : prev.length < 11 ? [...prev, id] : prev);
  };

  const saveTotw = async () => {
    await fetch("https://pansfootball-api-production.up.railway.app/api/auth/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Team of the Week Created",
        message: `Team of the Week saved with ${totw.length} players`,
        targetRole: "NationalDOS"
      })
    });
    alert("Team of the Week saved");
  };

  const [revealStage, setRevealStage] = useState("none");

useEffect(() => {
  fetch("https://pansfootball-api-production.up.railway.app/api/settings")
    .then(r => r.json())
    .then(d => setRevealStage(d.revealStage || "none"));
}, []);

const limit = revealStage === "top5" ? 5 : revealStage === "top3" ? 3 : revealStage === "winner" ? 1 : 10;
const showcase = [...players].sort((a, b) => b.totalPoints - a.totalPoints).slice(0, limit)
  .sort((a, b) => a.fullName.localeCompare(b.fullName));
  const sorted = [...players].sort((a, b) => a.fullName.localeCompare(b.fullName));
  
  return (
    <div style={{ minHeight: "100vh", background: bg, color: text, padding: "20px" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto", position: "relative" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
          <h1>Local DOS Dashboard</h1>
          <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
            <button onClick={() => setDarkMode(!darkMode)} style={{ background: "transparent", border: `1px solid ${border}`, borderRadius: "20px", padding: "6px 12px", color: text }}>
              {darkMode ? "☀️" : "🌙"}
            </button>
            <span onClick={() => { setShowNotifs(!showNotifs); loadNotifs(); }} style={{ fontSize: "26px", cursor: "pointer" }}>🔔</span>
            <button className="glow-btn" onClick={() => router.push("/dashboard/register-player")} style={{ background: "#22c55e", color: "#fff", padding: "10px 16px", borderRadius: "8px", border: "none" }}>
              + Register Player
            </button>
            {totw.length > 0 && (
              <button className="glow-btn" onClick={saveTotw} style={{ background: "#3b82f6", color: "#fff", padding: "10px 16px", borderRadius: "8px", border: "none" }}>
                Save TOTW ({totw.length}/11)
              </button>
            )}
          </div>
        </div>

        {showNotifs && (
          <div style={{ position: "absolute", right: 0, top: 60, width: 320, background: card, border: `1px solid ${border}`, borderRadius: 12, padding: 16, zIndex: 50, maxHeight: 400, overflowY: "auto" }}>
            <h3>Notifications</h3>
            {notifications.map(n => (
              <div key={n.id} style={{ padding: "10px 0", borderBottom: `1px solid ${border}`, fontSize: "14px" }}>
                <strong>{n.title}</strong><br />{n.message}
              </div>
            ))}
          </div>
        )}

        {/* Team of the Week Pitch */}
        <div style={{
          position: "relative",
          height: "620px",
          backgroundColor: card,
          borderRadius: "16px",
          backgroundImage: "url('/pitch.png')",
          backgroundSize: "contain",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "center",
          marginBottom: "24px",
          border: `1px solid ${border}`
        }}>
          <h3 style={{ position: "absolute", top: 12, left: 16, margin: 0 }}>Team of the Week</h3>
          {totw.length === 0 ? (
            <p style={{ position: "absolute", top: "50%", width: "100%", textAlign: "center", color: "#666" }}>
              Select players below to build Team of the Week
            </p>
          ) : (
            sorted.filter(p => totw.includes(p.id)).map(p => {
              const c = positionCoords[p.position] || { top: "50%", left: "50%" };
              return (
                <div key={p.id} style={{ position: "absolute", top: c.top, left: c.left, transform: "translate(-50%, -50%)", textAlign: "center" }}>
                  <img
                    src={p.photoUrl ? `https://pansfootball-api-production.up.railway.app${p.photoUrl}` : "/logo.png"}
                    alt=""
                    style={{ width: 46, height: 46, borderRadius: "50%", objectFit: "cover", border: "3px solid #3b82f6" }}
                  />
                  <div style={{ fontSize: "10px", background: "rgba(0,0,0,0.75)", color: "#fff", padding: "2px 5px", borderRadius: "4px", marginTop: "3px" }}>
                    {p.fullName.split(" ")[0]}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* My Players */}
        <div style={{ background: card, borderRadius: "16px", padding: "20px", border: `1px solid ${border}`, marginBottom: "24px" }}>
          <h2>My Players</h2>
          <p style={{ color: "#888", fontSize: "14px", marginBottom: "12px" }}>
            Players from your chapter (filtering will be added when chapters are linked).
          </p>
          {sorted.slice(0, 8).map(p => (
  <div
    key={p.id}
    onClick={() => router.push(`/dashboard/player/${p.id}`)}
    style={{ display: "flex", alignItems: "center", gap: "12px", padding: "10px 0", borderBottom: `1px solid ${border}`, cursor: "pointer" }}
  >
    <img
      src={p.photoUrl ? `https://pansfootball-api-production.up.railway.app${p.photoUrl}` : "/logo.png"}
      alt=""
      style={{ width: 40, height: 40, borderRadius: "50%", objectFit: "cover", border: "2px solid #22c55e", flexShrink: 0 }}
    />
    <div>
      <strong>{p.fullName}</strong>
      <div style={{ fontSize: "13px", color: "#888" }}>{p.position} • {p.totalPoints} pts</div>
    </div>
  </div>
))}
        </div>

        {revealStage !== "none" && (
  <div style={{ background: card, borderRadius: "16px", padding: "20px", border: `1px solid ${border}`, marginBottom: "24px" }}>
    <h2>{revealStage === "winner" ? "Pharma d’Or" : "Selected players"}</h2>
    {showcase.map(p => (
      <div key={p.id} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "10px 0", borderBottom: `1px solid ${border}` }}>
        <img src={p.photoUrl ? `https://pansfootball-api-production.up.railway.app${p.photoUrl}` : "/logo.png"} alt="" style={{ width: 40, height: 40, borderRadius: "50%", objectFit: "cover" }} />
        <div><strong>{p.fullName}</strong><div style={{ fontSize: "13px", color: "#888" }}>{p.position}</div></div>
      </div>
    ))}
  </div>
)}

        {/* All Players (Alphabetical) */}
        <div style={{ background: card, borderRadius: "16px", padding: "20px", border: `1px solid ${border}` }}>
          <h2>All Players (Alphabetical)</h2>
          {sorted.map(p => (
  <div
    key={p.id}
    onClick={() => router.push(`/dashboard/player/${p.id}`)}
    style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: `1px solid ${border}`, cursor: "pointer", gap: "12px" }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
      <img
        src={p.photoUrl ? `https://pansfootball-api-production.up.railway.app${p.photoUrl}` : "/logo.png"}
        alt=""
        style={{ width: 44, height: 44, borderRadius: "50%", objectFit: "cover", border: "2px solid #22c55e", flexShrink: 0 }}
      />
      <div>
        <strong>{p.fullName}</strong>
        <div style={{ fontSize: "13px", color: "#888" }}>{p.position} #{p.jerseyNumber}</div>
      </div>
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: "12px", flexShrink: 0 }}>
      <span style={{ fontWeight: "bold", color: "#22c55e" }}>{p.totalPoints} pts</span>
      <span style={{ fontSize: "12px", color: "#888" }}>Tap to edit →</span>
      <button
        onClick={(e) => { e.stopPropagation(); toggleTotw(p.id); }}
        style={{ fontSize: "12px", padding: "4px 10px", borderRadius: "6px", border: `1px solid ${border}`, background: "transparent", color: text }}
      >
        {totw.includes(p.id) ? "✓ TOTW" : "+ TOTW"}
      </button>
    </div>
  </div>
))}
        </div>
      </div>
    </div>
  );
}