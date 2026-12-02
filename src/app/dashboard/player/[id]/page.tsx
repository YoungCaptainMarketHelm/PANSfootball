"use client";

import { useEffect, useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";

function PlayerContent() {
  const { id } = useParams();
  const router = useRouter();
  const [player, setPlayer] = useState<any>(null);

  const load = async () => {
    const res = await fetch("https://pansfootball-api-production.up.railway.app/api/players");
    const players = await res.json();
    setPlayer(players.find((p: any) => p.id === id));
  };

  useEffect(() => { load(); }, [id]);

  const changePoints = async (change: number) => {
    await fetch(`https://pansfootball-api-production.up.railway.app/api/players/${id}/points`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ change })
    });
    load();
  };

  const addStat = async (statName: string) => {
    await fetch(`https://pansfootball-api-production.up.railway.app/api/players/${id}/add-stat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ statName })
    });
    load();
  };

  if (!player) return <div style={{ padding: 40, color: "#fff" }}>Loading player...</div>;

  const stats = [
    { name: "Goal", pts: 4 },
    { name: "Assist", pts: 3 },
    { name: "Clean Sheet", pts: 3 },
    { name: "Individual Match Award", pts: 3 },
    { name: "Individual Tournament Award", pts: 5 },
    { name: "Title Win (Pans League)", pts: 10 },
    { name: "Title Win (Deans Cup)", pts: 15 },
    { name: "Player of the Tournament", pts: 10 },
    { name: "GK Clean Sheet", pts: 4 },
    { name: "GK Assist", pts: 4 },
    { name: "GK Goal", pts: 5 },
    { name: "Defender Goal", pts: 5 },
    { name: "Defender Assist", pts: 4 },
    { name: "Yellow Card", pts: -2 },
    { name: "Red Card", pts: -3 },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#0f0f0f", color: "#fff", padding: "30px" }}>
      <button onClick={() => router.push("/dashboard")} style={{ background: "transparent", color: "#22c55e", border: "none", marginBottom: 20, cursor: "pointer" }}>
        ← Back to Dashboard
      </button>

      <div style={{ display: "flex", gap: 24, alignItems: "center", marginBottom: 30 }}>
        {player.photoUrl && (
          <img src={`https://pansfootball-api-production.up.railway.app${player.photoUrl}`} alt="" style={{ width: 100, height: 100, borderRadius: 12, objectFit: "cover" }} />
        )}
        <div>
          <h1 style={{ margin: 0 }}>{player.fullName}</h1>
          <p style={{ margin: "4px 0", color: "#aaa" }}>{player.position} • #{player.jerseyNumber}</p>
          <p style={{ fontSize: 28, fontWeight: "bold", color: "#22c55e" }}>{player.totalPoints} pts</p>
        </div>
      </div>

      <div style={{ marginBottom: 24 }}>
        <button onClick={() => changePoints(-1)} style={{ marginRight: 8, padding: "10px 18px", borderRadius: 8 }}>−1</button>
        <button onClick={() => changePoints(1)} style={{ padding: "10px 18px", borderRadius: 8 }}>+1</button>
      </div>

      <h3>Add Stat</h3>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 40 }}>
        {stats.map(s => (
          <button
            key={s.name}
            onClick={() => addStat(s.name)}
            style={{
              padding: "8px 14px",
              background: s.pts > 0 ? "#22c55e" : "#ef4444",
              color: "#fff",
              border: "none",
              borderRadius: 6,
              cursor: "pointer"
            }}
          >
            {s.name} ({s.pts > 0 ? "+" : ""}{s.pts})
          </button>
        ))}
      </div>

      <div style={{
        height: 520,
        backgroundColor: "#111",
        borderRadius: 16,
        backgroundImage: "url('/pitch.png')",
        backgroundSize: "contain",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center",
        position: "relative"
      }}>
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", textAlign: "center" }}>
          {player.photoUrl ? (
            <img src={`https://pansfootball-api-production.up.railway.app${player.photoUrl}`} alt="" style={{ width: 72, height: 72, borderRadius: "50%", objectFit: "cover", border: "3px solid #22c55e" }} />
          ) : (
            <div style={{ width: 72, height: 72, borderRadius: "50%", background: "#22c55e", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: 18 }}>
              {player.jerseyNumber}
            </div>
          )}
          <div style={{ marginTop: 8, fontSize: 13, background: "rgba(0,0,0,0.75)", padding: "4px 10px", borderRadius: 6 }}>
            {player.fullName.split(" ")[0]}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PlayerPage() {
  return (
    <Suspense fallback={<div style={{ padding: 40, color: "#fff", background: "#000", minHeight: "100vh" }}>Loading...</div>}>
      <PlayerContent />
    </Suspense>
  );
}