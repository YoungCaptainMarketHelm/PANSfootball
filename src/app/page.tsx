"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const [stage, setStage] = useState<"video" | "logo">("video");
  const router = useRouter();

  useEffect(() => {
    // Play video for 10 seconds (full length), then show logo
    const videoTimer = setTimeout(() => {
      setStage("logo");
    }, 10000);

    // After logo shows for 3 seconds, go to login
    const logoTimer = setTimeout(() => {
      router.push("/login");
    }, 13000);

    return () => {
      clearTimeout(videoTimer);
      clearTimeout(logoTimer);
    };
  }, [router]);

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        backgroundColor: "#000",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {stage === "video" ? (
        <video
          autoPlay
          muted
          playsInline
          style={{
            maxWidth: "100%",
            maxHeight: "100%",
            width: "auto",
            height: "auto",
            objectFit: "contain",
          }}
        >
          <source src="/startup.mp4" type="video/mp4" />
        </video>
      ) : (
        <img
          src="/logo.png"
          alt="PANS Football"
          style={{
            width: "min(65vw, 380px)",
            height: "auto",
            maxHeight: "55vh",
            objectFit: "contain",
          }}
        />
      )}
    </div>
  );
}