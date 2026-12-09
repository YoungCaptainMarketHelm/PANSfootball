"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const [secretKey, setSecretKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const saved = localStorage.getItem("darkMode");
    if (saved === "true") setDarkMode(true);
  }, []);

  const toggleDark = () => {
    const next = !darkMode;
    setDarkMode(next);
    localStorage.setItem("darkMode", String(next));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("https://pansfootball-api-production.up.railway.app/api/auth/national-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secretKey })
      });
      if (res.ok) {
        router.push("/admin-dashboard");
      } else {
        alert("Invalid secret key");
      }
    } catch {
      alert("Cannot reach backend");
    }
  };

  const bg = darkMode ? "#000" : "#fff";
  const card = darkMode ? "#111" : "#fff";
  const text = darkMode ? "#fff" : "#000";
  const border = darkMode ? "#333" : "#ddd";

  return (
    <div style={{ minHeight: "100vh", background: bg, color: text, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
      <style>{`.glow-btn:hover{transform:translateY(-2px);box-shadow:0 0 12px #22c55e}.glow-btn:active{transform:translateY(1px)}`}</style>
      <div style={{ width: "100%", maxWidth: "400px" }}>
        <div style={{ textAlign: "right", marginBottom: "16px" }}>
          <button onClick={toggleDark} style={{ background: "transparent", border: `1px solid ${border}`, borderRadius: "20px", padding: "6px 12px", color: text }}>
            {darkMode ? "☀️" : "🌙"}
          </button>
        </div>
        <div style={{ background: card, border: `1px solid ${border}`, borderRadius: "16px", padding: "32px" }}>
          <h1 style={{ textAlign: "center", marginBottom: "8px" }}>Admin Login</h1>
          <p style={{ textAlign: "center", color: "#666", marginBottom: "24px", fontSize: "14px" }}>National PANS DOS Access</p>
          <form onSubmit={handleSubmit}>
            <div style={{ position: "relative", marginBottom: "16px" }}>
              <input
                type={showKey ? "text" : "password"}
                placeholder="Enter Secret Access Key"
                value={secretKey}
                onChange={(e) => setSecretKey(e.target.value)}
                style={{ width: "100%", padding: "14px 40px 14px 14px", borderRadius: "8px", border: `1px solid ${border}`, background: darkMode ? "#1a1a1a" : "#f9f9f9", color: text }}
                required
              />
              <span onClick={() => setShowKey(!showKey)} style={{ position: "absolute", right: 12, top: 14, cursor: "pointer", fontSize: "18px" }}>
                {showKey ? "🙈" : "👁️"}
              </span>
            </div>
            <button type="submit" className="glow-btn" style={{ width: "100%", padding: "14px", background: "#22c55e", color: "#fff", border: "none", borderRadius: "8px", fontWeight: "600" }}>
              Login as National DOS
            </button>
          </form>
          <button
            onClick={() => router.push("/get-access")}
            className="glow-btn"
            style={{ width: "100%", marginTop: "16px", padding: "12px", background: "transparent", color: text, border: `1px solid ${border}`, borderRadius: "8px" }}
          >
            GET ACCESS (Committee Members)
          </button>
          <button onClick={() => router.push("/login")} style={{ width: "100%", marginTop: "12px", padding: "10px", background: "transparent", color: "#22c55e", border: "none" }}>
            Back to Login
          </button>
        </div>
      </div>
    </div>
  );
}