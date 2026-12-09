"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isGoogle = searchParams.get("google") === "true";
  const googleEmail = searchParams.get("email") || "";

  const [darkMode, setDarkMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [form, setForm] = useState({
    fullName: "",
    email: googleEmail,
    password: "",
    matricNumber: "",
    institution: "",
    phone: ""
  });

  useEffect(() => {
    const saved = localStorage.getItem("darkMode");
    if (saved === "true") setDarkMode(true);
    if (googleEmail) setForm(prev => ({ ...prev, email: googleEmail }));
  }, [googleEmail]);

  const toggleDark = () => {
    const next = !darkMode;
    setDarkMode(next);
    localStorage.setItem("darkMode", String(next));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const passwordValid = form.password.length >= 8 && /[A-Z]/.test(form.password) && /[0-9]/.test(form.password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isGoogle) {
      if (form.password !== confirmPassword) {
        alert("Passwords do not match");
        return;
      }
      if (!passwordValid) {
        alert("Password must be at least 8 characters, with 1 uppercase letter and 1 number");
        return;
      }
    }

    const payload = {
      fullName: form.fullName,
      email: form.email,
      password: isGoogle ? "" : form.password,
      matricNumber: form.matricNumber,
      institution: form.institution,
      isGoogleUser: isGoogle
    };

    try {
      const res = await fetch("https://pansfootball-api-production.up.railway.app/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        alert("Registration successful. Waiting for National DOS approval.");
        router.push("/login");
      } else {
        const error = await res.json();
        alert(error[0]?.description || "Registration failed");
      }
    } catch {
      alert("Cannot reach backend");
    }
  };

  const bg = darkMode ? "#000" : "#fff";
  const card = darkMode ? "#111" : "#fff";
  const text = darkMode ? "#fff" : "#000";
  const border = darkMode ? "#333" : "#ddd";
  const inputBg = darkMode ? "#1a1a1a" : "#f9f9f9";

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "12px 14px",
    borderRadius: "8px",
    border: `1px solid ${border}`,
    background: inputBg,
    color: text,
    fontSize: "15px",
    marginBottom: "12px"
  };

  return (
    <div style={{ minHeight: "100vh", background: bg, color: text, padding: "40px 20px" }}>
      <style>{`.glow-btn:hover{transform:translateY(-2px);box-shadow:0 0 12px #22c55e}.glow-btn:active{transform:translateY(1px)}`}</style>
      <div style={{ maxWidth: "480px", margin: "0 auto" }}>
        <div style={{ textAlign: "right", marginBottom: "16px" }}>
          <button onClick={toggleDark} style={{ background: "transparent", border: `1px solid ${border}`, borderRadius: "20px", padding: "6px 12px", color: text }}>
            {darkMode ? "☀️" : "🌙"}
          </button>
        </div>
        <div style={{ background: card, border: `1px solid ${border}`, borderRadius: "16px", padding: "32px" }}>
          <h1 style={{ textAlign: "center", marginBottom: "8px" }}>DOS Register</h1>
          <p style={{ textAlign: "center", color: "#666", marginBottom: "24px", fontSize: "14px" }}>
            {isGoogle ? "Complete your details (Google account)" : "Fill in your details for National DOS verification"}
          </p>
          <form onSubmit={handleSubmit}>
            <input name="fullName" placeholder="Full Name" value={form.fullName} onChange={handleChange} style={inputStyle} required />
            {!isGoogle && (
              <>
                <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} style={inputStyle} required />
                <div style={{ position: "relative" }}>
                  <input name="password" type={showPassword ? "text" : "password"} placeholder="Password" value={form.password} onChange={handleChange} style={inputStyle} required />
                  <span onClick={() => setShowPassword(!showPassword)} style={{ position: "absolute", right: 12, top: 12, cursor: "pointer" }}>
                    {showPassword ? "🙈" : "👁️"}
                  </span>
                </div>
                <input type={showPassword ? "text" : "password"} placeholder="Confirm Password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} style={inputStyle} required />
                <p style={{ fontSize: "12px", color: passwordValid ? "#22c55e" : "#888", marginTop: -8, marginBottom: 12 }}>
                  Min 8 characters, 1 uppercase, 1 number
                </p>
              </>
            )}
            {isGoogle && <input value={form.email} disabled style={{ ...inputStyle, background: "#333" }} />}
            <input name="matricNumber" placeholder="Matric Number" value={form.matricNumber} onChange={handleChange} style={inputStyle} required />
            <input name="institution" placeholder="Institution / University" value={form.institution} onChange={handleChange} style={inputStyle} required />
            <input name="phone" placeholder="Phone Number" value={form.phone} onChange={handleChange} style={inputStyle} required />
            <button type="submit" className="glow-btn" style={{ width: "100%", padding: "14px", background: "#22c55e", color: "#fff", border: "none", borderRadius: "8px", fontWeight: "600", marginTop: "8px" }}>
              Submit for Verification
            </button>
          </form>
          <div style={{ textAlign: "center", marginTop: "20px" }}>
            <button onClick={() => router.push("/login")} style={{ background: "transparent", border: "none", color: "#22c55e", cursor: "pointer" }}>
              Back to Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>Loading...</div>}>
      <RegisterForm />
    </Suspense>
  );
}