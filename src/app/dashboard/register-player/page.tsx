"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const API_URL = "https://pansfootball-api-production.up.railway.app/api/players";

const MAX_SIDE = 480;              // longest side in pixels
const MAX_PHOTO_BYTES = 50 * 1024; // target size: 50KB

const TEXT_FIELDS = [
  { name: "fullName", placeholder: "Full Name", required: true },
  { name: "matricNumber", placeholder: "Matric Number", required: false },
  { name: "phoneNumber", placeholder: "Phone Number", required: false },
] as const;

const POSITIONS = [
  ["GK", "Goalkeeper"],
  ["CB", "Center Back"],
  ["LB", "Left Back"],
  ["RB", "Right Back"],
  ["LWB", "Left Wing Back"],
  ["RWB", "Right Wing Back"],
  ["CDM", "Defensive Midfielder"],
  ["CM", "Central Midfielder"],
  ["CAM", "Attacking Midfielder"],
  ["LM", "Left Midfielder"],
  ["RM", "Right Midfielder"],
  ["LW", "Left Winger"],
  ["RW", "Right Winger"],
  ["ST", "Striker"],
  ["CF", "Center Forward"],
  ["SS", "Second Striker"],
] as const;

// Scales the image down and lowers JPEG quality until it is under the size limit
async function shrinkPhoto(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);

  const ctx = canvas.getContext("2d");
  if (!ctx) return file;
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

  const toBlob = (quality: number) =>
    new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/jpeg", quality));

  let quality = 0.72;
  let blob = await toBlob(quality);
  while (blob && blob.size > MAX_PHOTO_BYTES && quality > 0.2) {
    quality -= 0.08;
    blob = await toBlob(quality);
  }

  return blob ? new File([blob], "passport.jpg", { type: "image/jpeg" }) : file;
}

export default function RegisterPlayer() {
  const router = useRouter();
  const [form, setForm] = useState({
    fullName: "",
    matricNumber: "",
    phoneNumber: "",
    position: "ST",
    jerseyNumber: 10,
  });
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const update = (key: keyof typeof form, value: string | number) =>
    setForm(prev => ({ ...prev, [key]: value }));

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const resized = await shrinkPhoto(file);
      if (preview) URL.revokeObjectURL(preview);
      setPhoto(resized);
      setPreview(URL.createObjectURL(resized));
    } catch {
      alert("Could not read that image. Please try a JPG or PNG photo.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) => formData.append(key, String(value)));
      if (photo) formData.append("photo", photo); // already resized in handlePhoto

      const res = await fetch(API_URL, { method: "POST", body: formData });
      if (!res.ok) throw new Error("Request failed");

      const data = await res.json();
      router.push(`/dashboard/player/${data.id}`);
    } catch {
      alert("Registration failed");
      setSubmitting(false);
    }
  };

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        <h1 style={{ textAlign: "center", marginBottom: "8px" }}>Register Player</h1>
        <p style={{ textAlign: "center", color: "#666", marginBottom: "24px", fontSize: "14px" }}>
          Add a new player to your chapter
        </p>

        <form onSubmit={handleSubmit}>
          {TEXT_FIELDS.map(({ name, placeholder, required }) => (
            <input
              key={name}
              placeholder={placeholder}
              value={form[name]}
              onChange={e => update(name, e.target.value)}
              required={required}
              style={inputStyle}
            />
          ))}

          <select
            value={form.position}
            onChange={e => update("position", e.target.value)}
            style={inputStyle}
          >
            {POSITIONS.map(([code, label]) => (
              <option key={code} value={code}>
                {label} ({code})
              </option>
            ))}
          </select>

          <input
            type="number"
            placeholder="Jersey Number"
            value={form.jerseyNumber}
            onChange={e => update("jerseyNumber", Number(e.target.value))}
            style={inputStyle}
          />

          <div style={{ marginBottom: "16px" }}>
            <label style={{ display: "block", marginBottom: "6px", fontSize: "14px", color: "#444" }}>
              Passport Photo{" "}
              <span style={{ color: "#888", fontSize: "12px" }}>(resized automatically)</span>
            </label>
            <input type="file" accept="image/*" onChange={handlePhoto} />
            {preview && (
              <img
                src={preview}
                alt="Preview"
                style={{ width: 80, height: 80, objectFit: "cover", borderRadius: "8px", marginTop: "8px" }}
              />
            )}
          </div>

          <button type="submit" className="glow-btn" disabled={submitting} style={submitStyle}>
            {submitting ? "Registering..." : "Register Player"}
          </button>
        </form>

        <button
          type="button"
          onClick={() => router.push("/dashboard")}
          style={{ width: "100%", marginTop: "12px", padding: "10px", background: "transparent", border: "none", color: "#22c55e" }}
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}

const pageStyle: React.CSSProperties = {
  minHeight: "100vh",
  background: "#f8fafc",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "20px",
};

const cardStyle: React.CSSProperties = {
  width: "100%",
  maxWidth: "480px",
  background: "#fff",
  borderRadius: "16px",
  padding: "32px",
  boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "12px 14px",
  borderRadius: "8px",
  border: "1px solid #ddd",
  marginBottom: "12px",
  fontSize: "15px",
};

const submitStyle: React.CSSProperties = {
  width: "100%",
  padding: "14px",
  background: "#22c55e",
  color: "#fff",
  border: "none",
  borderRadius: "8px",
  fontWeight: 600,
};