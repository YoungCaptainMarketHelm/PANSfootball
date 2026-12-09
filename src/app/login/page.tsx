"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("https://pansfootball-api-production.up.railway.app/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      if (res.ok) {
        router.push("/dashboard");
      } else {
        alert("Invalid email or password, or account not yet approved");
      }
    } catch {
      alert("Cannot reach backend");
    }
  };

  const bg = darkMode ? "#000000" : "#ffffff";
  const cardBg = darkMode ? "#111" : "#fff";
  const text = darkMode ? "#ffffff" : "#000000";
  const border = darkMode ? "#333" : "#ddd";
  const inputBg = darkMode ? "#1a1a1a" : "#f9f9f9";

  return (
    <>
      <style jsx global>{`
        html, body { height: auto !important; min-height: 100% !important; overflow-y: auto !important; }
        .glow-btn { transition: all 0.2s ease; }
        .glow-btn:hover { transform: translateY(-2px); box-shadow: 0 0 12px #22c55e; }
        .glow-btn:active { transform: translateY(1px); }
      `}</style>

      <div style={{ background: bg, color: text, padding: "40px 20px 100px", minHeight: "120vh" }}>
        <div style={{ width: "100%", maxWidth: "400px", margin: "0 auto" }}>
          <div style={{ textAlign: "right", marginBottom: "20px" }}>
            <button onClick={toggleDark} style={{
              width: "50px", height: "26px", borderRadius: "13px",
              background: darkMode ? "#333" : "#ccc", border: "none",
              position: "relative", cursor: "pointer"
            }}>
              <div style={{
                position: "absolute", top: "3px", left: darkMode ? "27px" : "3px",
                width: "20px", height: "20px", borderRadius: "50%", background: "#fff",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "12px", color: darkMode ? "#f59e0b" : "#000", transition: "left 0.2s"
              }}>
                {darkMode ? "☀️" : "🌙"}
              </div>
            </button>
          </div>

          <div style={{ textAlign: "center", marginBottom: "30px" }}>
            <img src="/logo.png" alt="Logo" style={{ width: "56px", height: "56px" }} />
          </div>

          <div style={{
            background: cardBg,
            border: `1px solid ${border}`,
            borderRadius: "16px",
            padding: "32px",
            boxShadow: "0 8px 32px rgba(0,0,0,0.15)"
          }}>
            <h1 style={{ textAlign: "center", fontSize: "26px", marginBottom: "8px" }}>PANS Football</h1>
            <p style={{ textAlign: "center", color: "#22c55e", fontSize: "13px", letterSpacing: "3px", marginBottom: "28px" }}>
              PLAY • UNITE • EXCEL
            </p>

            <form onSubmit={handleLogin}>
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ width: "100%", padding: "14px", marginBottom: "16px", borderRadius: "8px", border: `1px solid ${border}`, background: inputBg, color: text, fontSize: "15px" }}
                required
              />
              <div style={{ position: "relative", marginBottom: "20px" }}>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ width: "100%", padding: "14px 40px 14px 14px", borderRadius: "8px", border: `1px solid ${border}`, background: inputBg, color: text, fontSize: "15px" }}
                  required
                />
                <span onClick={() => setShowPassword(!showPassword)} style={{ position: "absolute", right: 12, top: 14, cursor: "pointer", fontSize: "18px" }}>
                  {showPassword ? "🙈" : "👁️"}
                </span>
              </div>
              <button type="submit" className="glow-btn" style={{ width: "100%", padding: "14px", background: "#22c55e", color: "#fff", border: "none", borderRadius: "8px", fontSize: "16px", fontWeight: "600", cursor: "pointer" }}>
                Login
              </button>
              <button
                type="button"
                onClick={async () => {
                  const email = prompt("Enter your email:");
                  if (!email) return;
                  const res = await fetch("https://pansfootball-api-production.up.railway.app/api/auth/forgot-password", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email })
                  });
                  const data = await res.json();
                  alert(data.message + (data.token ? "\nToken: " + data.token : ""));
                }}
                style={{ width: "100%", marginTop: "8px", padding: "8px", background: "transparent", color: "#666", border: "none", fontSize: "13px", cursor: "pointer" }}
              >
                Forgot Password?
              </button>
            </form>

            <div style={{ textAlign: "center", margin: "24px 0", color: "#666", fontSize: "14px" }}>or</div>

            <button
              type="button"
              className="glow-btn"
              onClick={() => window.location.href = "https://pansfootball-api-production.up.railway.app/api/auth/google-login"}
              style={{ width: "100%", padding: "14px", border: `1px solid ${border}`, borderRadius: "8px", background: "transparent", color: text, fontSize: "15px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </button>

            <div style={{ marginTop: "24px", display: "flex", flexDirection: "column", gap: "12px" }}>
              <button
                onClick={() => router.push("/register")}
                className="glow-btn"
                style={{ width: "100%", padding: "14px", background: "transparent", color: "#22c55e", border: "1px solid #22c55e", borderRadius: "8px", fontWeight: "600", cursor: "pointer" }}
              >
                Create Account (DOS Register)
              </button>
              <button
                onClick={() => router.push("/admin-login")}
                className="glow-btn"
                style={{ width: "100%", padding: "14px", background: darkMode ? "#1a1a1a" : "#f4f4f5", color: darkMode ? "#ddd" : "#333", border: `1px solid ${border}`, borderRadius: "8px", fontWeight: "600", cursor: "pointer" }}
              >
                Admin Login
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}