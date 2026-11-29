import { ImageResponse } from "next/og";

export const alt = "FLASH: HYPE to anyone, in seconds.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#F4F1EA", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, color: "#121212" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 44, fontWeight: 800 }}>
          <svg width="60" height="60" viewBox="0 0 32 32"><rect width="32" height="32" rx="16" fill="#121212" /><path d="M18 5 8 18h7l-2 9 11-14h-7z" fill="#FFD400" /></svg>
          flash
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 120, fontWeight: 800, lineHeight: 0.92, letterSpacing: -5 }}>
          <span>HYPE to anyone,</span>
          <span style={{ display: "flex" }}><span style={{ background: "#FFD400", padding: "0 16px" }}>in seconds.</span></span>
        </div>
        <div style={{ fontSize: 30, color: "#3D3A35" }}>Send to a name · Pay by link · Bridge in · Cash out now</div>
      </div>
    ),
    size
  );
}
