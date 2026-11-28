"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Smartphone,
  Laptop,
  Maximize2,
  Monitor,
  RefreshCw,
  RotateCw,
  Sliders,
  Sparkles,
  Tablet,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

type DevicePreset = {
  id: string;
  name: string;
  category: "ios" | "android" | "tablet" | "desktop";
  width: number;
  height: number;
  os: string;
  frameType: "notch" | "punch-hole" | "tablet" | "laptop";
  dpr: number;
};

const devices: DevicePreset[] = [
  {
    id: "iphone-15-pro",
    name: "Apple iPhone 15 Pro (iOS)",
    category: "ios",
    width: 393,
    height: 852,
    os: "iOS 17",
    frameType: "notch",
    dpr: 3,
  },
  {
    id: "galaxy-s24",
    name: "Samsung Galaxy S24 (Android)",
    category: "android",
    width: 412,
    height: 915,
    os: "Android 14 / One UI",
    frameType: "punch-hole",
    dpr: 3,
  },
  {
    id: "ipad-air",
    name: "Apple iPad Air (Tablet)",
    category: "tablet",
    width: 820,
    height: 1180,
    os: "iPadOS 17",
    frameType: "tablet",
    dpr: 2,
  },
  {
    id: "macbook-pro",
    name: "MacBook Pro / Desktop",
    category: "desktop",
    width: 1280,
    height: 800,
    os: "macOS / Windows",
    frameType: "laptop",
    dpr: 2,
  },
];

export function DevicePreviewStudio() {
  const [selectedDevice, setSelectedDevice] = useState<DevicePreset>(devices[0]);
  const [orientation, setOrientation] = useState<"portrait" | "landscape">("portrait");
  const [scale, setScale] = useState<number>(0.85);
  const [targetPath, setTargetPath] = useState<string>("/");
  const [refreshKey, setRefreshKey] = useState<number>(0);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const activeWidth = orientation === "portrait" ? selectedDevice.width : selectedDevice.height;
  const activeHeight = orientation === "portrait" ? selectedDevice.height : selectedDevice.width;

  function reloadIframe() {
    setRefreshKey((prev) => prev + 1);
  }

  function navigateSection(anchor: string) {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      iframeRef.current.contentWindow.location.hash = anchor;
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#080808",
        color: "#fff",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {/* TOP CONTROL BAR */}
      <header
        style={{
          height: 64,
          background: "#121212",
          borderBottom: "1px solid var(--border)",
          padding: "0 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          zIndex: 100,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Link
            href="/admin"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              fontSize: 12,
              color: "var(--muted)",
              background: "#1c1c1c",
              padding: "6px 12px",
              borderRadius: 6,
              border: "1px solid var(--border)",
            }}
          >
            <ArrowLeft size={13} /> Kembali ke Admin
          </Link>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 16, fontWeight: 800, letterSpacing: "-0.04em" }}>
              SYAZTA<span style={{ color: "var(--accent)" }}>.</span>
            </span>
            <span
              style={{
                fontSize: 10,
                color: "var(--accent)",
                background: "rgba(255,143,184,0.12)",
                padding: "2px 8px",
                borderRadius: 999,
                fontWeight: 600,
              }}
            >
              RESPONSIVE DEVICE LAB
            </span>
          </div>
        </div>

        {/* DEVICE SELECTOR PILLS */}
        <div style={{ display: "flex", gap: 6, background: "#1c1c1c", padding: 4, borderRadius: 8, border: "1px solid var(--border)" }}>
          {devices.map((device) => {
            const isSelected = selectedDevice.id === device.id;
            return (
              <button
                key={device.id}
                type="button"
                onClick={() => setSelectedDevice(device)}
                style={{
                  background: isSelected ? "var(--accent)" : "transparent",
                  color: isSelected ? "#000" : "var(--muted)",
                  border: 0,
                  borderRadius: 6,
                  padding: "6px 12px",
                  fontSize: 11,
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  transition: "all 0.2s ease",
                }}
              >
                {device.category === "ios" && <Smartphone size={13} />}
                {device.category === "android" && <Smartphone size={13} />}
                {device.category === "tablet" && <Tablet size={13} />}
                {device.category === "desktop" && <Monitor size={13} />}
                <span>{device.name.split(" ")[1]}</span>
              </button>
            );
          })}
        </div>

        {/* TOOL CONTROLS: ORIENTATION, ZOOM, RELOAD */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {/* Orientation Flip */}
          {selectedDevice.category !== "desktop" && (
            <button
              type="button"
              onClick={() => setOrientation(orientation === "portrait" ? "landscape" : "portrait")}
              className="admin-button"
              style={{ minHeight: 32, padding: "0 10px", fontSize: 11 }}
              title="Putar Orientasi Layar (Portrait / Landscape)"
            >
              <RotateCw size={13} /> {orientation === "portrait" ? "Portrait" : "Landscape"}
            </button>
          )}

          {/* Zoom Level */}
          <div style={{ display: "flex", alignItems: "center", gap: 6, background: "#1c1c1c", padding: "4px 8px", borderRadius: 6, border: "1px solid var(--border)" }}>
            <button
              type="button"
              onClick={() => setScale((s) => Math.max(0.4, Math.round((s - 0.1) * 10) / 10))}
              style={{ background: "transparent", border: 0, color: "var(--muted)", cursor: "pointer" }}
              title="Perkecil"
            >
              <ZoomOut size={13} />
            </button>
            <span style={{ fontSize: 11, color: "#fff", minWidth: 36, textAlign: "center", fontWeight: 600 }}>
              {Math.round(scale * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setScale((s) => Math.min(1.2, Math.round((s + 0.1) * 10) / 10))}
              style={{ background: "transparent", border: 0, color: "var(--muted)", cursor: "pointer" }}
              title="Perbesar"
            >
              <ZoomIn size={13} />
            </button>
          </div>

          {/* Reload Button */}
          <button
            type="button"
            onClick={reloadIframe}
            className="admin-button"
            style={{ minHeight: 32, padding: "0 10px" }}
            title="Reload Halaman Preview"
          >
            <RefreshCw size={13} />
          </button>
        </div>
      </header>

      {/* QUICK SECTION JUMP BAR */}
      <div
        style={{
          height: 38,
          background: "#161616",
          borderBottom: "1px solid var(--border)",
          padding: "0 24px",
          display: "flex",
          alignItems: "center",
          gap: 16,
          fontSize: 11,
          color: "var(--muted)",
        }}
      >
        <span style={{ fontWeight: 600, color: "var(--accent)" }}>Lompat ke Section:</span>
        <button
          type="button"
          onClick={() => navigateSection("#top")}
          style={{ background: "transparent", border: 0, color: "var(--text)", cursor: "pointer", fontSize: 11 }}
        >
          Hero Cover
        </button>
        <span>·</span>
        <button
          type="button"
          onClick={() => navigateSection("#work")}
          style={{ background: "transparent", border: 0, color: "var(--text)", cursor: "pointer", fontSize: 11 }}
        >
          Selected Work
        </button>
        <span>·</span>
        <button
          type="button"
          onClick={() => navigateSection("#about")}
          style={{ background: "transparent", border: 0, color: "var(--text)", cursor: "pointer", fontSize: 11 }}
        >
          About Syazta
        </button>
        <span>·</span>
        <button
          type="button"
          onClick={() => navigateSection("#services")}
          style={{ background: "transparent", border: 0, color: "var(--text)", cursor: "pointer", fontSize: 11 }}
        >
          Services
        </button>
        <span>·</span>
        <button
          type="button"
          onClick={() => navigateSection("#process")}
          style={{ background: "transparent", border: 0, color: "var(--text)", cursor: "pointer", fontSize: 11 }}
        >
          Process
        </button>
        <span>·</span>
        <button
          type="button"
          onClick={() => navigateSection("#faq")}
          style={{ background: "transparent", border: 0, color: "var(--text)", cursor: "pointer", fontSize: 11 }}
        >
          FAQ
        </button>
        <span>·</span>
        <button
          type="button"
          onClick={() => navigateSection("#contact")}
          style={{ background: "transparent", border: 0, color: "var(--text)", cursor: "pointer", fontSize: 11 }}
        >
          Booking Form
        </button>

        <span style={{ marginLeft: "auto", color: "var(--muted)" }}>
          Ukuran: <strong>{activeWidth} × {activeHeight} px</strong> ({selectedDevice.os})
        </span>
      </div>

      {/* WORKSPACE PREVIEW CANVAS */}
      <div
        style={{
          flex: 1,
          overflow: "auto",
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-start",
          padding: "40px 20px 80px",
          background: "radial-gradient(circle at 50% 30%, #151515 0%, #070707 100%)",
        }}
      >
        <div
          style={{
            transform: `scale(${scale})`,
            transformOrigin: "top center",
            transition: "transform 0.2s ease",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {/* DEVICE SHELL FRAME */}
          <div
            style={{
              position: "relative",
              width: activeWidth,
              height: activeHeight,
              background: "#000",
              borderRadius:
                selectedDevice.frameType === "laptop"
                  ? "12px 12px 0 0"
                  : selectedDevice.frameType === "tablet"
                  ? 32
                  : 44,
              boxShadow:
                "0 30px 100px rgba(0,0,0,0.9), 0 0 0 12px #222, 0 0 0 14px rgba(255,255,255,0.1)",
              overflow: "hidden",
            }}
          >
            {/* Dynamic Island / Notch for iPhone */}
            {selectedDevice.frameType === "notch" && orientation === "portrait" && (
              <div
                style={{
                  position: "absolute",
                  top: 10,
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: 120,
                  height: 30,
                  borderRadius: 20,
                  background: "#000",
                  zIndex: 50,
                  pointerEvents: "none",
                  boxShadow: "0 0 4px rgba(0,0,0,0.5)",
                }}
              />
            )}

            {/* Punch-hole camera for Android */}
            {selectedDevice.frameType === "punch-hole" && orientation === "portrait" && (
              <div
                style={{
                  position: "absolute",
                  top: 12,
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: 14,
                  height: 14,
                  borderRadius: "50%",
                  background: "#000",
                  zIndex: 50,
                  pointerEvents: "none",
                  border: "1px solid #333",
                }}
              />
            )}

            {/* LIVE IFRAME RENDERING THE ACTUAL WEBSITE */}
            <iframe
              ref={iframeRef}
              key={refreshKey}
              src={targetPath}
              style={{
                width: "100%",
                height: "100%",
                border: 0,
                background: "#0A0A0A",
                display: "block",
              }}
              title={`Live Preview - ${selectedDevice.name}`}
            />
          </div>

          {/* Laptop Base Bottom if Desktop */}
          {selectedDevice.frameType === "laptop" && (
            <div
              style={{
                width: activeWidth + 80,
                height: 16,
                background: "#2a2a2a",
                borderRadius: "0 0 16px 16px",
                borderTop: "2px solid #1a1a1a",
                boxShadow: "0 20px 40px rgba(0,0,0,0.8)",
              }}
            />
          )}

          {/* Device Label Info */}
          <div
            style={{
              marginTop: 24,
              textAlign: "center",
              color: "var(--muted)",
              fontSize: 12,
            }}
          >
            <strong style={{ color: "#fff" }}>{selectedDevice.name}</strong> · Viewport: {activeWidth}×{activeHeight}px · DPR: {selectedDevice.dpr}x
          </div>
        </div>
      </div>
    </div>
  );
}
