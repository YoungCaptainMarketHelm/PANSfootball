"use client";

import { useEffect, useState } from "react";

export default function AdminDashboard() {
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
  const [pendingUsers, setPendingUsers] = useState<any[]>([]);
  const [accessRequests, setAccessRequests] = useState<any[]>([]);
  const [topPlayers, setTopPlayers] = useState<any[]>([]);
  const [showNotifs, setShowNotifs] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [revealStage, setRevealStage] = useState<"top10" | "top5" | "top3" | "winner">("top10");
  const [maxChapters, setMaxChapters] = useState(40);
  const [events, setEvents] = useState([
    { id: 1, name: "Intra-Zonal VATRA Games", active: false, date: "2027-03-15" },
    { id: 2, name: "Intervarsity Games", active: false, date: "2027-06-20" }
  ]);

  const bg = darkMode ? "#0f0f0f" : "#f8fafc";
  const card = darkMode ? "#1a1a1a" : "#ffffff";
  const text = darkMode ? "#ffffff" : "#111827";
  const border = darkMode ? "#333" : "#e5e7eb";

  const loadData = () => {
    fetch("https://pansfootballapi-production.up.railway.app/api/auth/pending-users").then(r => r.json()).then(setPendingUsers).catch(() => {});
    fetch("https://pansfootballapi-production.up.railway.app/api/accessrequests").then(r => r.json()).then(setAccessRequests).catch(() => {});
    fetch("https://pansfootballapi-production.up.railway.app/api/players").then(r => r.json()).then(data => {
      setTopPlayers([...data].sort((a, b) => b.totalPoints - a.totalPoints).slice(0, 10));
    });
  };

  const loadNotifs = () => {
    fetch("https://pansfootballapi-production.up.railway.app/api/auth/notifications").then(r => r.json()).then(setNotifications).catch(() => {});
  };

  useEffect(() => { loadData(); loadNotifs(); }, []);

  const approveUser = async (id: string) => {
    await fetch(`https://pansfootballapi-production.up.railway.app/api/auth/approve-user/${id}`, { method: "POST" });
    loadData();
    alert("Approved");
  };

  const promptStage = async (stage: typeof revealStage) => {
    setRevealStage(stage);
    await fetch("https://pansfootballapi-production.up.railway.app/api/auth/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: `Pharma d’Or: ${stage}`,
        message: `National DOS activated the ${stage} stage`,
        targetRole: "LocalDOS"
      })
    });
    alert(`${stage} activated`);
  };

  const toggleEvent = (id: number) => {
    setEvents(prev => prev.map(e => e.id === id ? { ...e, active: !e.active } : e));
  };

  const displayed = revealStage === "top10" ? topPlayers :
    revealStage === "top5" ? topPlayers.slice(0, 5) :
    revealStage === "top3" ? topPlayers.slice(0, 3) : topPlayers.slice(0, 1);

  return (
    <div style={{ minHeight: "100vh", background: bg, color: text, padding: "30px" }}>
      <style>{`.glow-btn:hover{transform:translateY(-2px);box-shadow:0 0 12px #22c55e}.glow-btn:active{transform:translateY(1px)}`}</style>
      <div style={{ maxWidth: "1100px", margin: "0 auto", position: "relative" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px" }}>
          <h1>National PANS DOS</h1>
          <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
            <button onClick={() => setDarkMode(!darkMode)} style={{ background: "transparent", border: `1px solid ${border}`, borderRadius: "20px", padding: "6px 12px", color: text }}>
              {darkMode ? "☀️" : "🌙"}
            </button>
            <span onClick={() => { setShowNotifs(!showNotifs); loadNotifs(); }} style={{ fontSize: "26px", cursor: "pointer" }}>🔔</span>
          </div>
        </div>

        {showNotifs && (
          <div style={{ position: "absolute", right: 0, top: 60, width: 340, background: card, border: `1px solid ${border}`, borderRadius: 12, padding: 16, zIndex: 50, maxHeight: 400, overflowY: "auto" }}>
            <h3>Notifications</h3>
            {notifications.map(n => (
              <div key={n.id} style={{ padding: "8px 0", borderBottom: `1px solid ${border}`, fontSize: "14px" }}>
                <strong>{n.title}</strong><br />{n.message}
              </div>
            ))}
          </div>
        )}

        <div style={{ background: card, border: `1px solid ${border}`, borderRadius: "16px", padding: "24px", marginBottom: "20px" }}>
          <h2>Pending Local DOS Approvals</h2>
          {pendingUsers.length === 0 ? <p style={{ color: "#888" }}>None</p> : pendingUsers.map(u => (
            <div key={u.id} style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: `1px solid ${border}` }}>
              <div><strong>{u.fullName}</strong><br /><span style={{ fontSize: "13px", color: "#666" }}>{u.institution}</span></div>
              <button className="glow-btn" onClick={() => approveUser(u.id)} style={{ background: "#22c55e", color: "#fff", border: "none", padding: "8px 16px", borderRadius: "6px" }}>Approve</button>
            </div>
          ))}
        </div>

        <div style={{ background: card, border: `1px solid ${border}`, borderRadius: "16px", padding: "24px", marginBottom: "20px" }}>
          <h2>Top Players ({revealStage})</h2>
          {displayed.map((p, i) => (
            <div key={p.id} style={{ padding: "6px 0" }}>{i + 1}. {p.fullName} — <strong>{p.totalPoints} pts</strong></div>
          ))}
        </div>

        <div style={{ background: card, border: `1px solid ${border}`, borderRadius: "16px", padding: "24px", marginBottom: "20px" }}>
          <h2>Events</h2>
          {events.map(ev => (
            <div key={ev.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: `1px solid ${border}` }}>
              <div><strong>{ev.name}</strong><br /><span style={{ fontSize: "13px", color: "#666" }}>{ev.date} • {ev.active ? "Active" : "Inactive"}</span></div>
              <button className="glow-btn" onClick={() => toggleEvent(ev.id)} style={{ background: ev.active ? "#ef4444" : "#22c55e", color: "#fff", border: "none", padding: "8px 14px", borderRadius: "6px" }}>
                {ev.active ? "Deactivate" : "Activate"}
              </button>
            </div>
          ))}
        </div>

        <div style={{ background: card, border: `1px solid ${border}`, borderRadius: "16px", padding: "24px" }}>
          <h2>Controls</h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "12px" }}>
            <button className="glow-btn" onClick={() => setRevealStage("top10")} style={btn}>Show Top 10</button>
            <button className="glow-btn" onClick={() => promptStage("top5")} style={btn}>Prompt Top 5</button>
            <button className="glow-btn" onClick={() => promptStage("top3")} style={btn}>Prompt Top 3</button>
            <button className="glow-btn" onClick={() => promptStage("winner")} style={btn}>Reveal Winner</button>
            <input type="number" value={maxChapters} onChange={e => setMaxChapters(Number(e.target.value))} style={{ width: 70, padding: 8, borderRadius: 6 }} />
            <button className="glow-btn" style={btn}>Update Chapters</button>
          </div>
        </div>
      </div>
    </div>
  );
}

const btn = { background: "#22c55e", color: "#fff", border: "none", padding: "10px 16px", borderRadius: "8px", cursor: "pointer" };