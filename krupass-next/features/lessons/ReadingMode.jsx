"use client";

/**
 * ReadingMode
 *
 * Reading mode settings panel with adjustable font size, line spacing,
 * dark/light theme, focus mode, and reading progress.
 *
 * Settings persisted to localStorage under "kp_reading_settings".
 *
 * Milestone 14C — Reading Mode
 */
import { useState } from "react";

const STORAGE_KEY = "kp_reading_settings";

const DEFAULTS = {
  fontSize: 16,
  lineSpacing: 1.9,
  theme: "light",
  focusMode: false,
};

export function loadReadingSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

export function saveReadingSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch (e) {
    console.warn("ReadingMode: failed to save settings", e);
  }
}

export default function ReadingMode({ settings, onSettingsChange }) {
  const [open, setOpen] = useState(false);

  const updateSetting = (key, value) => {
    const next = { ...settings, [key]: value };
    onSettingsChange(next);
    saveReadingSettings(next);
  };

  const styles = {
    container: { position: "relative" },
    toggleBtn: {
      padding: "6px 12px",
      borderRadius: 6,
      border: "1.5px solid #e5e7eb",
      background: "white",
      cursor: "pointer",
      fontSize: 12,
      fontFamily: "inherit",
      fontWeight: 600,
      color: "#6b7280",
    },
    panel: {
      position: "absolute",
      top: "100%",
      right: 0,
      zIndex: 100,
      background: "white",
      borderRadius: 10,
      padding: 16,
      border: "1.5px solid #e5e7eb",
      boxShadow: "0 4px 16px rgba(0,0,0,0.1)",
      width: 280,
      marginTop: 4,
    },
    label: { fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 6, display: "block" },
    row: { marginBottom: 14 },
    slider: { width: "100%", margin: "4px 0" },
    value: { fontSize: 12, color: "#6b7280", textAlign: "right" },
    toggleRow: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
    toggleLabel: { fontSize: 13, color: "#374151" },
    switch: {
      width: 40,
      height: 22,
      borderRadius: 11,
      border: "none",
      cursor: "pointer",
      position: "relative",
      transition: "all 0.2s",
    },
    switchDot: {
      width: 18,
      height: 18,
      borderRadius: "50%",
      background: "white",
      position: "absolute",
      top: 2,
      transition: "all 0.2s",
    },
  };

  return (
    <div style={styles.container}>
      <button onClick={() => setOpen(!open)} style={styles.toggleBtn} aria-label="ตั้งค่าการอ่าน">
        ⚙️ ตั้งค่า
      </button>

      {open && (
        <div style={styles.panel}>
          {/* Font Size */}
          <div style={styles.row}>
            <label style={styles.label}>ขนาดตัวอักษร: {settings.fontSize}px</label>
            <input
              type="range"
              min={14}
              max={20}
              step={1}
              value={settings.fontSize}
              onChange={(e) => updateSetting("fontSize", Number(e.target.value))}
              style={styles.slider}
              aria-label="ปรับขนาดตัวอักษร"
            />
          </div>

          {/* Line Spacing */}
          <div style={styles.row}>
            <label style={styles.label}>ระยะบรรทัด: {settings.lineSpacing}</label>
            <input
              type="range"
              min={1.6}
              max={2.2}
              step={0.1}
              value={settings.lineSpacing}
              onChange={(e) => updateSetting("lineSpacing", Number(e.target.value))}
              style={styles.slider}
              aria-label="ปรับระยะบรรทัด"
            />
          </div>

          {/* Theme Toggle */}
          <div style={styles.toggleRow}>
            <span style={styles.toggleLabel}>ธีมกลางคืน</span>
            <button
              onClick={() => updateSetting("theme", settings.theme === "dark" ? "light" : "dark")}
              style={{
                ...styles.switch,
                background: settings.theme === "dark" ? "#1a1a2e" : "#d1d5db",
              }}
              aria-label={settings.theme === "dark" ? "เปลี่ยนเป็นธีมสว่าง" : "เปลี่ยนเป็นธีมมืด"}
            >
              <div style={{ ...styles.switchDot, left: settings.theme === "dark" ? 20 : 2 }} />
            </button>
          </div>

          {/* Focus Mode */}
          <div style={styles.toggleRow}>
            <span style={styles.toggleLabel}>โหมดโฟกัส (ซ่อนเมนู)</span>
            <button
              onClick={() => updateSetting("focusMode", !settings.focusMode)}
              style={{
                ...styles.switch,
                background: settings.focusMode ? "#16a34a" : "#d1d5db",
              }}
              aria-label={settings.focusMode ? "ปิดโหมดโฟกัส" : "เปิดโหมดโฟกัส"}
            >
              <div style={{ ...styles.switchDot, left: settings.focusMode ? 20 : 2 }} />
            </button>
          </div>

          <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 8, textAlign: "center" }}>
            การตั้งค่าถูกบันทึกโดยอัตโนมัติ
          </div>
        </div>
      )}
    </div>
  );
}