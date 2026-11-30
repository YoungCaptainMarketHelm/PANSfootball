"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RegisterPlayer() {
  const router = useRouter();
  const [form, setForm] = useState({
    fullName: "",
    matricNumber: "",
    phoneNumber: "",
    position: "ST",
    jerseyNumber: 10
  });
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("Photo must be under 2MB");
        return;
      }
      setPhoto(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => formData.append(key, value.toString()));
    if (photo) formData.append("photo", photo);

    const res = await fetch("https://pansfootballapi-production.up.railway.app/api/players", {
      method: "POST",
      body: formData
    });

    if (res.ok) {
      const data = await res.json();
      router.push(`/dashboard/player/${data.id}`);
    } else {
      alert("Registration failed");
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
      <div style={{ width: "100%", maxWidth: "480px", background: "#fff", borderRadius: "16px", padding: "32px", boxShadow: "0 10px 30px rgba(0,0,0,0.08)" }}>
        <h1 style={{ textAlign: "center", marginBottom: "8px" }}>Register Player</h1>
        <p style={{ textAlign: "center", color: "#666", marginBottom: "24px", fontSize: "14px" }}>Add a new player to your chapter</p>

        <form onSubmit={handleSubmit}>
          <input placeholder="Full Name" value={form.fullName} onChange={e => setForm({...form, fullName: e.target.value})} required style={inputStyle} />
          <input placeholder="Matric Number" value={form.matricNumber} onChange={e => setForm({...form, matricNumber: e.target.value})} style={inputStyle} />
          <input placeholder="Phone Number" value={form.phoneNumber} onChange={e => setForm({...form, phoneNumber: e.target.value})} style={inputStyle} />

          <select value={form.position} onChange={e => setForm({...form, position: e.target.value})} style={inputStyle}>
            <option value="GK">Goalkeeper (GK)</option>
            <option value="CB">Center Back (CB)</option>
            <option value="LB">Left Back (LB)</option>
            <option value="RB">Right Back (RB)</option>
            <option value="LWB">Left Wing Back (LWB)</option>
            <option value="RWB">Right Wing Back (RWB)</option>
            <option value="CDM">Defensive Midfielder (CDM)</option>
            <option value="CM">Central Midfielder (CM)</option>
            <option value="CAM">Attacking Midfielder (CAM)</option>
            <option value="LM">Left Midfielder (LM)</option>
            <option value="RM">Right Midfielder (RM)</option>
            <option value="LW">Left Winger (LW)</option>
            <option value="RW">Right Winger (RW)</option>
            <option value="ST">Striker (ST)</option>
            <option value="CF">Center Forward (CF)</option>
            <option value="SS">Second Striker (SS)</option>
          </select>

          <input type="number" placeholder="Jersey Number" value={form.jerseyNumber} onChange={e => setForm({...form, jerseyNumber: Number(e.target.value)})} style={inputStyle} />

          <div style={{ marginBottom: "16px" }}>
            <label style={{ display: "block", marginBottom: "6px", fontSize: "14px", color: "#444" }}>
              Passport Photo <span style={{ color: "#888", fontSize: "12px" }}>(Max 2MB)</span>
            </label>
            <input type="file" accept="image/*" onChange={handlePhoto} />
            {preview && <img src={preview} alt="Preview" style={{ width: 80, height: 80, objectFit: "cover", borderRadius: "8px", marginTop: "8px" }} />}
          </div>

          <button type="submit" className="glow-btn" style={{ width: "100%", padding: "14px", background: "#22c55e", color: "#fff", border: "none", borderRadius: "8px", fontWeight: "600" }}>
            Register Player
          </button>
        </form>

        <button onClick={() => router.push("/dashboard")} style={{ width: "100%", marginTop: "12px", padding: "10px", background: "transparent", border: "none", color: "#22c55e" }}>
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "12px 14px",
  borderRadius: "8px",
  border: "1px solid #ddd",
  marginBottom: "12px",
  fontSize: "15px"
};