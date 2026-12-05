import { ImageResponse } from "next/og";

export const alt = "pyqs.site — past exam papers, sorted by what repeats.";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: "linear-gradient(135deg, #f8fbff 0%, #eef5ff 55%, #e3efff 100%)",
          color: "#162032",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <svg width="44" height="44" viewBox="0 0 96 96" fill="none">
              <path
                d="M 12 20 A 14 14 0 0 1 26 6 H 55 A 29 29 0 0 1 55 64 H 27.5 A 10.5 10.5 0 0 0 27.5 85 H 57 A 2.5 2.5 0 0 1 57 90 H 27.5 A 15.5 15.5 0 0 1 12 74.5 V 20 Z"
                fill="#2563eb"
              />
              <rect x="24" y="72" width="35.5" height="5" rx="2.5" fill="#2563eb" />
            </svg>
            <span style={{ fontSize: "28px", fontWeight: 700, letterSpacing: "-0.03em" }}>
              pyqs.site
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span
              style={{
                padding: "8px 16px",
                borderRadius: "9999px",
                backgroundColor: "#e8f0fe",
                color: "#1d4ed8",
                fontSize: "17px",
                fontWeight: 600,
              }}
            >
              no signup needed
            </span>
            <span
              style={{
                padding: "8px 16px",
                borderRadius: "9999px",
                backgroundColor: "#eaf4ed",
                color: "#1e5e3a",
                fontSize: "17px",
                fontWeight: 600,
              }}
            >
              free
            </span>
            <span
              style={{
                padding: "8px 16px",
                borderRadius: "9999px",
                backgroundColor: "#f2eefa",
                color: "#5d3b9e",
                fontSize: "17px",
                fontWeight: 600,
              }}
            >
              saved on pc
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "920px" }}>
          <div
            style={{
              fontSize: "68px",
              fontWeight: 800,
              lineHeight: 1.06,
              letterSpacing: "-0.04em",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span>past exam papers,</span>
            <span>
              sorted by <span style={{ color: "#1d4ed8" }}>what repeats.</span>
            </span>
          </div>
          <div style={{ fontSize: "24px", color: "#52627a", lineHeight: 1.4 }}>
            drop pdfs or screenshots in your browser for recurring questions, clean math steps, and cropped diagrams.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div
            style={{
              padding: "12px 22px",
              borderRadius: "14px",
              backgroundColor: "#ffffff",
              boxShadow: "0 6px 20px rgba(15, 23, 42, 0.06)",
              display: "flex",
              alignItems: "center",
              gap: "10px",
              fontSize: "18px",
              fontWeight: 600,
            }}
          >
            <span
              style={{
                padding: "4px 10px",
                borderRadius: "9999px",
                backgroundColor: "#dbeafe",
                color: "#1d4ed8",
                fontSize: "15px",
              }}
            >
              4x
            </span>
            <span>repeated questions grouped automatically</span>
          </div>
          <div
            style={{
              padding: "12px 22px",
              borderRadius: "14px",
              backgroundColor: "#ffffff",
              boxShadow: "0 6px 20px rgba(15, 23, 42, 0.06)",
              display: "flex",
              alignItems: "center",
              gap: "10px",
              fontSize: "18px",
              fontWeight: 600,
            }}
          >
            <span
              style={{
                padding: "4px 10px",
                borderRadius: "9999px",
                backgroundColor: "#eaf4ed",
                color: "#1e5e3a",
                fontSize: "15px",
              }}
            >
              offline
            </span>
            <span>clean math &amp; pc folder sync</span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
