"use client";

import { useEffect, useState } from "react";

const API = "https://pansfootball-api-production.up.railway.app/api";

type RevealStage = "none" | "top10" | "top5" | "top3" | "winner";

const STAGE_COUNT: Record<RevealStage, number> = {
  none: 0,
  top10: 10,
  top5: 5,
  top3: 3,
  winner: 1,
};

export default function AdminDashboard() {
  const [darkMode, setDarkMode] = useState(false);
  const [pendingUsers, setPendingUsers] = useState<any[]>([]);
  const [accessRequests, setAccessRequests] = useState<any[]>([]);
  const [topPlayers, setTopPlayers] = useState<any[]>([]);
  const [showNotifs, setShowNotifs] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [revealStage, setRevealStage] = useState<RevealStage>("top10");
  const [maxChapters, setMaxChapters] = useState(40);
  const [events, setEvents] = useState<any[]>([]);
  const [draft, setDraft] = useState({ name: "", eventDate: "", rules: "", qualifiedTeams: "" });
  const [localDos, setLocalDos] = useState<any[]>([]);
  const [selectedDos, setSelectedDos] = useState<any>(null);

  const bg = darkMode ? "#0f0f0f" : "#f8fafc";
  const card = darkMode ? "#1a1a1a" : "#ffffff";
  const text = darkMode ? "#ffffff" : "#111827";
  const border = darkMode ? "#333" : "#e5e7eb";

  const cardStyle = {
    background: card,
    border: `1px solid ${border}`,
    borderRadius: "16px",
    padding: "24px",
    marginBottom: "20px",
  };

  useEffect(() => {
    if (localStorage.getItem("darkMode") === "true") setDarkMode(true);
  }, []);

  const toggleDark = () => {
    const next = !darkMode;
    setDarkMode(next);
    localStorage.setItem("darkMode", String(next));
  };

  const loadData = () => {
    fetch(`${API}/auth/pending-users`).then(r => r.json()).then(setPendingUsers).catch(() => {});
    fetch(`${API}/accessrequests`).then(r => r.json()).then(setAccessRequests).catch(() => {});
    fetch(`${API}/players`)
      .then(r => r.json())
      .then(data => setTopPlayers([...data].sort((a, b) => b.totalPoints - a.totalPoints).slice(0, 10)))
      .catch(() => {});
  };

  const loadNotifs = () => {
    fetch(`${API}/auth/notifications`).then(r => r.json()).then(setNotifications).catch(() => {});
  };

  const loadStage = () => {
    fetch(`${API}/settings/reveal`)
      .then(r => r.json())
      .then(d => d.stage && setRevealStage(d.stage))
      .catch(() => {});
  };

  const loadEvents = () => fetch(`${API}/events`).then(r => r.json()).then(setEvents).catch(() => {});

  const loadDos = () => {
    fetch(`${API}/auth/local-dos`).then(r => r.json()).then(setLocalDos).catch(() => {});
  };

  useEffect(() => {
    loadData();
    loadNotifs();
    loadStage();
    loadEvents();
    loadDos();
  }, []);

  const approveUser = async (id: string) => {
    await fetch(`${API}/auth/approve-user/${id}`, { method: "POST" });
    loadData();
    loadDos();
    alert("Approved");
  };

  const promptStage = async (stage: RevealStage) => {
    setRevealStage(stage);
    try {
      const res = await fetch(`${API}/settings/reveal`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage }),
      });
      if (!res.ok) throw new Error();

      if (stage !== "none") {
        await fetch(`${API}/auth/notifications`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: `Pharma d’Or: ${stage}`,
            message: `National DOS activated the ${stage} stage`,
            targetRole: "LocalDOS",
          }),
        });
      }
    } catch {
      alert("Could not save the stage. Please try again.");
    }
  };

  const saveEvent = async (ev: any) => {
    await fetch(ev.id ? `${API}/events/${ev.id}` : `${API}/events`, {
      method: ev.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(ev)
    });
    setDraft({ name: "", eventDate: "", rules: "", qualifiedTeams: "" });
    loadEvents();
  };

  const displayed = topPlayers.slice(0, STAGE_COUNT[revealStage]);

  const stageButtons: [string, RevealStage][] = [
    ["Show Top 10", "top10"],
    ["Prompt Top 5", "top5"],
    ["Prompt Top 3", "top3"],
    ["Reveal Winner", "winner"],
    ["Hide", "none"],
  ];

  return (
    <div style={{ minHeight: "100vh", background: bg, color: text, padding: "30px" }}>
      <style>{`.glow-btn:hover{transform:translateY(-2px);box-shadow:0 0 12px #22c55e}.glow-btn:active{transform:translateY(1px)}`}</style>

      <div style={{ maxWidth: "1100px", margin: "0 auto", position: "relative" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px" }}>
          <h1>National PANS DOS</h1>
          <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
            <button
              onClick={toggleDark}
              style={{ background: "transparent", border: `1px solid ${border}`, borderRadius: "20px", padding: "6px 12px", color: text }}
            >
              {darkMode ? "☀️" : "🌙"}
            </button>
            <span
              onClick={() => { setShowNotifs(!showNotifs); loadNotifs(); }}
              style={{ fontSize: "26px", cursor: "pointer" }}
            >
              🔔
            </span>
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

        <div style={cardStyle}>
          <h2>Pending Local DOS Approvals</h2>
          {pendingUsers.length === 0 ? (
            <p style={{ color: "#888" }}>None</p>
          ) : (
            pendingUsers.map(u => (
              <div key={u.id} style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: `1px solid ${border}` }}>
                <div>
                  <strong>{u.fullName}</strong><br />
                  <span style={{ fontSize: "13px", color: "#666" }}>{u.institution}</span>
                </div>
                <button className="glow-btn" onClick={() => approveUser(u.id)} style={{ ...btn, padding: "8px 16px", borderRadius: "6px" }}>
                  Approve
                </button>
              </div>
            ))
          )}
        </div>

        <div style={cardStyle}>
          <h2>Registered Local DOS</h2>
          {localDos.length === 0 ? (
            <p style={{ color: "#888" }}>None yet</p>
          ) : (
            localDos.map(d => (
              <div key={d.id} onClick={() => setSelectedDos(d)} style={{ padding: "12px 0", borderBottom: `1px solid ${border}`, cursor: "pointer" }}>
                <strong>{d.fullName}</strong> — {d.institution}<br />
                <span style={{ fontSize: "13px", color: "#666" }}>{d.email} • {d.isApproved ? "Approved" : "Pending"}</span>
              </div>
            ))
          )}
          {selectedDos && (
            <div style={{ marginTop: 16, padding: 16, background: darkMode ? "#222" : "#f4f4f5", borderRadius: 8 }}>
              <strong>{selectedDos.fullName}</strong><br />
              Institution: {selectedDos.institution}<br />
              Email: {selectedDos.email}<br />
              Status: {selectedDos.isApproved ? "Approved" : "Waiting"}
              <button onClick={() => setSelectedDos(null)} style={{ marginTop: 8, background: "transparent", border: "none", color: "#22c55e", cursor: "pointer" }}>Close</button>
            </div>
          )}
        </div>

        <div style={cardStyle}>
          <h2>Top Players ({revealStage === "none" ? "hidden" : revealStage})</h2>
          {displayed.length === 0 ? (
            <p style={{ color: "#888" }}>Hidden</p>
          ) : (
            displayed.map((p, i) => (
              <div key={p.id} style={{ padding: "6px 0" }}>
                {i + 1}. {p.fullName} — <strong>{p.totalPoints} pts</strong>
              </div>
            ))
          )}
        </div>

        <div style={cardStyle}>
          <h2>Events</h2>
          {events.map(ev => (
            <div key={ev.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: `1px solid ${border}` }}>
              <div>
                <strong>{ev.name}</strong><br />
                <span style={{ fontSize: "13px", color: "#666" }}>{ev.eventDate} • {ev.isActive ? "Active" : "Inactive"}</span>
              </div>
              <button
                className="glow-btn"
                onClick={() => saveEvent({ ...ev, isActive: !ev.isActive })}
                style={{ ...btn, background: ev.isActive ? "#ef4444" : "#22c55e", padding: "8px 14px", borderRadius: "6px" }}
              >
                {ev.isActive ? "Deactivate" : "Activate"}
              </button>
            </div>
          ))}
          <div style={{ marginTop: 16 }}>
            <input placeholder="Event name" value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} style={{ padding: 8, marginRight: 8, borderRadius: 6 }} />
            <input type="date" value={draft.eventDate} onChange={e => setDraft({ ...draft, eventDate: e.target.value })} style={{ padding: 8, marginRight: 8, borderRadius: 6 }} />
            <button className="glow-btn" onClick={() => saveEvent(draft)} style={btn}>Add Event</button>
          </div>
        </div>

        <div style={cardStyle}>
          <h2>Controls</h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "12px" }}>
            {stageButtons.map(([label, stage]) => (
              <button
                key={stage}
                className="glow-btn"
                onClick={() => promptStage(stage)}
                style={{ ...btn, outline: revealStage === stage ? "2px solid #fff" : "none" }}
              >
                {label}
              </button>
            ))}
            <input
              type="number"
              value={maxChapters}
              onChange={e => setMaxChapters(Number(e.target.value))}
              style={{ width: 70, padding: 8, borderRadius: 6 }}
            />
            <button className="glow-btn" style={btn}>Update Chapters</button>
          </div>
        </div>
      </div>
    </div>
  );
}

const btn: React.CSSProperties = {
  background: "#22c55e",
  color: "#fff",
  border: "none",
  padding: "10px 16px",
  borderRadius: "8px",
  cursor: "pointer",
};