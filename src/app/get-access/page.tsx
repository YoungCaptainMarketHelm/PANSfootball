"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function GetAccessPage() {
  const [form, setForm] = useState({
    fullName: "", matricNumber: "", institution: "", email: "",
    phoneNumber: "", positionInCommittee: "", reason: ""
  });
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("https://pansfootball-api-production.up.railway.app/api/accessrequests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      if (res.ok) {
        alert("Request submitted. National DOS will review it.");
        router.push("/admin-login");
      } else {
        alert("Failed to submit");
      }
    } catch {
      alert("Backend not running or error");
    }
  };

  const inputStyle = { width: "100%", padding: "12px", marginBottom: "12px", borderRadius: "8px", border: "1px solid #ddd" };

  return (
    <div style={{ minHeight: "100vh", background: "#fff", padding: "40px 20px" }}>
      <div style={{ maxWidth: "500px", margin: "0 auto", background: "#fff", border: "1px solid #ddd", borderRadius: "16px", padding: "32px" }}>
        <h1 style={{ textAlign: "center" }}>GET ACCESS</h1>
        <p style={{ textAlign: "center", color: "#666", marginBottom: "20px" }}>Committee Member Request</p>
        <form onSubmit={handleSubmit}>
          <input name="fullName" placeholder="Full Name" value={form.fullName} onChange={handleChange} style={inputStyle} required />
          <input name="matricNumber" placeholder="Matric Number" value={form.matricNumber} onChange={handleChange} style={inputStyle} required />
          <input name="institution" placeholder="Institution" value={form.institution} onChange={handleChange} style={inputStyle} required />
          <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} style={inputStyle} required />
          <input name="phoneNumber" placeholder="Phone Number" value={form.phoneNumber} onChange={handleChange} style={inputStyle} required />
          <input name="positionInCommittee" placeholder="Position in Committee" value={form.positionInCommittee} onChange={handleChange} style={inputStyle} required />
          <textarea name="reason" placeholder="Reason for access" value={form.reason} onChange={handleChange} style={{ ...inputStyle, height: "80px" }} required />
          <button type="submit" style={{ width: "100%", padding: "14px", background: "#22c55e", color: "#fff", border: "none", borderRadius: "8px", fontWeight: "600" }}>
            Submit Request
          </button>
        </form>
        <button onClick={() => router.push("/admin-login")} style={{ width: "100%", marginTop: "12px", padding: "10px", background: "transparent", color: "#555", border: "none" }}>
          Back
        </button>
      </div>
    </div>
  );
}