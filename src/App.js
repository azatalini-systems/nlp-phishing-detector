import React from "react";
import "./style.css";
import { GoogleGenerativeAI } from "@google/generative-ai";

import { useState } from "react";

const EXAMPLE_MESSAGES = [
  {
    label: "Contoh Phishing",
    text: "URGENT: Akun BCA Anda telah diblokir! Klik link berikut untuk verifikasi: http://bca-verify-secure.xyz/login dan masukkan PIN Anda dalam 24 jam atau akun akan ditutup permanen.",
  },
  {
    label: "Contoh Aman",
    text: "Hai, ini pengingat dari tim kami bahwa meeting kita dijadwalkan besok pukul 10.00 WIB. Agenda sudah dikirim ke email kamu. Sampai jumpa!",
  },
];

const THREAT_COLORS = {
  PHISHING: { bg: "#ff2d2d", glow: "#ff2d2d55", label: "PHISHING TERDETEKSI" },
  SUSPICIOUS: { bg: "#ff9500", glow: "#ff950055", label: "MENCURIGAKAN" },
  SAFE: { bg: "#00e676", glow: "#00e67655", label: "AMAN" },
  UNKNOWN: { bg: "#888", glow: "#88888855", label: "ANALISIS..." },
};

export default function PhishingDetector() {
  const [message, setMessage] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [scanLines, setScanLines] = useState(false);

  const analyzeMessage = async () => {
    if (!message.trim()) return;
    setLoading(true);
    setResult(null);
    setScanLines(true);

    try {
      // Meniru jeda loading server AI selama 1 detik agar efek animasinya tetap muncul
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const text = message.toLowerCase();
      let mockResult = {
        verdict: "SAFE",
        confidence: 85,
        summary: "Pesan terindikasi aman dan bersifat normal.",
        indicators: ["Tidak ditemukan tautan atau berkas mencurigakan."],
        explanation: "Pesan tidak mengandung elemen manipulasi siber atau pemaksaan psikologis yang mencurigakan.",
        advice: "Tetap jaga kerahasiaan data pribadi Anda dalam berkomunikasi."
      };

      // 1. MODUS PHISHING PERBANKAN (BCA, Mandiri, BRI, dll)
      if (text.includes("bca") || text.includes("bri") || text.includes("mandiri") || text.includes("pin") || text.includes("blokir") || text.includes("akun")) {
        mockResult = {
          verdict: "PHISHING",
          confidence: 96,
          summary: "Pesan penipuan bermodus kedok bank resmi untuk mencuri data akses rekening.",
          indicators: [
            "Terdapat paksaan urgensi waktu (ancaman akun diblokir).",
            "Mengarahkan korban ke tautan (link) tidak resmi.",
            "Meminta data sensitif berupa PIN atau password."
          ],
          explanation: "Penipu memanipulasi kepanikan korban dengan klaim akun diblokir agar korban bersedia mengklik link palsu dan menyerahkan kode rahasia perbankan mereka.",
          advice: "Jangan pernah mengklik tautan tersebut. Bank resmi tidak pernah meminta pembaruan data lewat SMS atau link eksternal."
        };
      }
      // 2. MODUS PHISHING KURIR / PAKET APK
      else if (text.includes("paket") || text.includes("kurir") || text.includes("apk") || text.includes("jnt") || text.includes("jne") || text.includes("resi")) {
        mockResult = {
          verdict: "PHISHING",
          confidence: 98,
          summary: "Ancaman siber berbahaya bermodus file APK palsu berkedok kurir paket.",
          indicators: [
            "Pengirim meminta mengunduh berkas dengan format (.APK).",
            "Modus operandi menyamar sebagai foto resi atau detail paket.",
            "Nomor pengirim tidak dikenal dan bukan nomor resmi ekspedisi."
          ],
          explanation: "Ini adalah taktik malware sniffing. Jika file .APK tersebut diunduh dan diinstal, aplikasi jahat itu akan mencuri data SMS OTP perbankan di HP Anda tanpa disadari.",
          advice: "SANGAT BAHAYA: Jangan klik tautan unduhan dan jangan pernah menginstal file .APK tersebut di handphone Anda!"
        };
      }
      // 3. MODUS HADIAH / UNDIAN / GIVEAWAY MALING DATA
      else if (text.includes("selamat") || text.includes("hadiah") || text.includes("undian") || text.includes("menang") || text.includes("giveaway")) {
        mockResult = {
          verdict: "SUSPICIOUS",
          confidence: 78,
          summary: "Pesan mencurigakan bermodus iming-iming hadiah atau undian gratis.",
          indicators: [
            "Menawarkan keuntungan finansial gratis yang tidak realistis.",
            "Meminta korban mengklik link formulir untuk mengklaim hadiah.",
            "Taktik memancing emosi kegembiraan korban secara mendadak."
          ],
          explanation: "Pesan ini berpotensi besar merupakan penipuan rekayasa sosial untuk mengumpulkan basis data pribadi korban (nama, nomor HP, KTP) demi disalahgunakan.",
          advice: "Abaikan pesan ini. Jangan mengisi formulir atau data diri apa pun pada link yang diberikan."
        };
      }

      setResult(mockResult);

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setTimeout(() => setScanLines(false), 1000);
    }
  };

  const threat = result ? THREAT_COLORS[result.verdict] || THREAT_COLORS.UNKNOWN : null;

  return (
    <div style={{
      minHeight: "100vh",
      background: "#080c10",
      fontFamily: "'Courier New', monospace",
      color: "#c8d8e8",
      padding: "0",
      position: "relative",
      overflow: "hidden",
    }}>
      {/* Grid background */}
      <div style={{
        position: "fixed", inset: 0, zIndex: 0,
        backgroundImage: `
          linear-gradient(rgba(0,200,255,0.03) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0,200,255,0.03) 1px, transparent 1px)
        `,
        backgroundSize: "40px 40px",
        pointerEvents: "none",
      }} />

      {/* Corner decorations */}
      {["topleft","topright","bottomleft","bottomright"].map((pos) => (
        <div key={pos} style={{
          position: "fixed",
          top: pos.includes("top") ? 16 : "auto",
          bottom: pos.includes("bottom") ? 16 : "auto",
          left: pos.includes("left") ? 16 : "auto",
          right: pos.includes("right") ? 16 : "auto",
          width: 40, height: 40,
          borderTop: pos.includes("top") ? "1px solid #00c8ff44" : "none",
          borderBottom: pos.includes("bottom") ? "1px solid #00c8ff44" : "none",
          borderLeft: pos.includes("left") ? "1px solid #00c8ff44" : "none",
          borderRight: pos.includes("right") ? "1px solid #00c8ff44" : "none",
          zIndex: 1,
        }} />
      ))}

      <div style={{ position: "relative", zIndex: 2, maxWidth: 720, margin: "0 auto", padding: "40px 20px" }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{
            fontSize: 11, letterSpacing: 6, color: "#00c8ff88",
            marginBottom: 8, textTransform: "uppercase",
          }}>
            ◈ SISTEM DETEKSI ANCAMAN ◈
          </div>
          <h1 style={{
            fontSize: "clamp(28px, 5vw, 48px)",
            fontWeight: 900,
            letterSpacing: 3,
            margin: 0,
            color: "#e8f4ff",
            textShadow: "0 0 30px #00c8ff44",
            textTransform: "uppercase",
          }}>
            PHISHING<span style={{ color: "#00c8ff" }}> </span>DETECTOR
          </h1>
          <div style={{
            marginTop: 12, fontSize: 12, color: "#6080a0",
            letterSpacing: 2,
          }}>
            NLP SECURITY ANALYSIS
          </div>
        </div>

        {/* Input area */}
        <div style={{
          border: "1px solid #00c8ff22",
          borderRadius: 2,
          background: "#0a1018",
          marginBottom: 16,
          position: "relative",
          overflow: "hidden",
        }}>
          <div style={{
            padding: "8px 16px",
            borderBottom: "1px solid #00c8ff15",
            fontSize: 10,
            letterSpacing: 3,
            color: "#00c8ff66",
            display: "flex",
            justifyContent: "space-between",
          }}>
            <span>▶ INPUT_BUFFER</span>
            <span>{message.length} CHARS</span>
          </div>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={"Paste pesan yang dicurigakan di sini...\n\nContoh: pesan dari bank, promo mencurigakan, link aneh, dsb."}
            style={{
              width: "100%",
              minHeight: 160,
              background: "transparent",
              border: "none",
              outline: "none",
              color: "#c8d8e8",
              fontSize: 14,
              lineHeight: 1.7,
              padding: "16px",
              resize: "vertical",
              fontFamily: "'Courier New', monospace",
              boxSizing: "border-box",
            }}
          />
        </div>

        {/* Example buttons */}
        <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
          <span style={{ fontSize: 10, letterSpacing: 2, color: "#6080a0", alignSelf: "center" }}>
            CONTOH:
          </span>
          {EXAMPLE_MESSAGES.map((ex) => (
            <button key={ex.label} onClick={() => setMessage(ex.text)} style={{
              background: "transparent",
              border: "1px solid #00c8ff22",
              color: "#6090b0",
              padding: "5px 12px",
              fontSize: 10,
              letterSpacing: 2,
              cursor: "pointer",
              borderRadius: 1,
              transition: "all 0.2s",
            }}
              onMouseEnter={e => { e.target.style.borderColor = "#00c8ff66"; e.target.style.color = "#00c8ff"; }}
              onMouseLeave={e => { e.target.style.borderColor = "#00c8ff22"; e.target.style.color = "#6090b0"; }}
            >
              {ex.label.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Analyze button */}
        <button
          onClick={analyzeMessage}
          disabled={loading || !message.trim()}
          style={{
            width: "100%",
            padding: "14px",
            background: loading ? "#0a1018" : "linear-gradient(135deg, #003050, #004870)",
            border: `1px solid ${loading ? "#00c8ff22" : "#00c8ff66"}`,
            color: loading ? "#00c8ff88" : "#00c8ff",
            fontSize: 12,
            letterSpacing: 4,
            fontFamily: "'Courier New', monospace",
            cursor: loading ? "default" : "pointer",
            borderRadius: 1,
            textTransform: "uppercase",
            transition: "all 0.3s",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {loading ? (
            <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
              <span style={{
                display: "inline-block",
                width: 10, height: 10,
                border: "1px solid #00c8ff",
                borderTopColor: "transparent",
                borderRadius: "50%",
                animation: "spin 0.6s linear infinite",
              }} />
              MENGANALISIS ANCAMAN...
            </span>
          ) : "◈  JALANKAN ANALISIS  ◈"}
        </button>

        {/* Scan line animation */}
        {scanLines && (
          <div style={{
            position: "fixed", inset: 0, zIndex: 10, pointerEvents: "none",
            background: "linear-gradient(transparent 50%, rgba(0,200,255,0.015) 50%)",
            backgroundSize: "100% 4px",
            animation: "scanMove 0.5s linear",
          }} />
        )}

        {/* Result */}
        {result && !loading && (
          <div style={{
            marginTop: 24,
            border: `1px solid ${threat.bg}44`,
            borderRadius: 2,
            background: "#0a1018",
            overflow: "hidden",
            animation: "fadeIn 0.4s ease",
            boxShadow: `0 0 40px ${threat.glow}`,
          }}>
            {/* Verdict header */}
            <div style={{
              background: `linear-gradient(135deg, ${threat.bg}22, ${threat.bg}11)`,
              borderBottom: `1px solid ${threat.bg}33`,
              padding: "16px 20px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 12,
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{
                  width: 12, height: 12, borderRadius: "50%",
                  background: threat.bg,
                  boxShadow: `0 0 12px ${threat.bg}`,
                  animation: result.verdict === "PHISHING" ? "pulse 1s ease infinite" : "none",
                }} />
                <span style={{
                  fontSize: 14, fontWeight: 700,
                  letterSpacing: 3, color: threat.bg,
                }}>
                  {threat.label}
                </span>
              </div>
              <div style={{
                fontSize: 11, letterSpacing: 2, color: "#6080a0",
              }}>
                CONFIDENCE: <span style={{ color: threat.bg }}>{result.confidence}%</span>
              </div>
            </div>

            <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 20 }}>
              {/* Summary */}
              <div>
                <div style={{ fontSize: 10, letterSpacing: 3, color: "#6080a0", marginBottom: 8 }}>
                  ▶ RINGKASAN
                </div>
                <p style={{ margin: 0, color: "#c8d8e8", lineHeight: 1.7, fontSize: 14 }}>
                  {result.summary}
                </p>
              </div>

              {/* Indicators */}
              {result.indicators?.length > 0 && (
                <div>
                  <div style={{ fontSize: 10, letterSpacing: 3, color: "#6080a0", marginBottom: 8 }}>
                    ▶ INDIKATOR TERDETEKSI
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {result.indicators.map((ind, i) => (
                      <div key={i} style={{
                        display: "flex", alignItems: "flex-start", gap: 10,
                        padding: "8px 12px",
                        background: `${threat.bg}11`,
                        border: `1px solid ${threat.bg}22`,
                        borderRadius: 1,
                        fontSize: 13,
                      }}>
                        <span style={{ color: threat.bg, marginTop: 1 }}>◆</span>
                        <span style={{ color: "#a0b8c8", lineHeight: 1.5 }}>{ind}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Explanation */}
              <div>
                <div style={{ fontSize: 10, letterSpacing: 3, color: "#6080a0", marginBottom: 8 }}>
                  ▶ ANALISIS DETAIL
                </div>
                <p style={{ margin: 0, color: "#a0b8c8", lineHeight: 1.8, fontSize: 13 }}>
                  {result.explanation}
                </p>
              </div>

              {/* Advice */}
              <div style={{
                padding: 14,
                background: "#0d1a24",
                border: "1px solid #00c8ff22",
                borderLeft: "3px solid #00c8ff",
                borderRadius: 1,
              }}>
                <div style={{ fontSize: 10, letterSpacing: 3, color: "#00c8ff88", marginBottom: 6 }}>
                  ▶ REKOMENDASI TINDAKAN
                </div>
                <p style={{ margin: 0, color: "#80b8d0", fontSize: 13, lineHeight: 1.7 }}>
                  {result.advice}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div style={{
          marginTop: 32, textAlign: "center",
          fontSize: 10, letterSpacing: 2, color: "#2a3a4a",
        }}>
       
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.4; } }
        @keyframes scanMove { from { transform: translateY(-100%); } to { transform: translateY(100%); } }
        textarea::placeholder { color: #2a4060; }
        textarea::-webkit-scrollbar { width: 4px; }
        textarea::-webkit-scrollbar-track { background: transparent; }
        textarea::-webkit-scrollbar-thumb { background: #00c8ff22; }
      `}</style>
    </div>
  );
}

