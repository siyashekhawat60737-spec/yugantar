import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";

export const runtime = "edge";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const title = searchParams.get("title") || "Ideas That Change the Yuga";
    const category = searchParams.get("category") || "Philosophy";

    // Clean up title for better rendering
    const displayTitle = title.length > 70 ? title.substring(0, 70) + "..." : title;

    return new ImageResponse(
      (
        <div
          style={{
            height: "100%",
            width: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#0A0A0F",
            backgroundImage: "radial-gradient(circle at 20% 35%, rgba(160, 32, 240, 0.22) 0%, transparent 60%), radial-gradient(circle at 80% 65%, rgba(255, 45, 120, 0.18) 0%, transparent 60%)",
            padding: "80px",
            color: "#F3F4F6",
            fontFamily: "sans-serif",
            position: "relative",
          }}
        >
          {/* Border line overlay */}
          <div
            style={{
              position: "absolute",
              inset: 40,
              border: "1px solid rgba(255, 255, 255, 0.08)",
              borderRadius: "28px",
              pointerEvents: "none",
            }}
          />

          {/* Category Pill */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              position: "absolute",
              top: "75px",
              left: "80px",
            }}
          >
            <div
              style={{
                padding: "6px 16px",
                borderRadius: "9999px",
                background: "rgba(255, 255, 255, 0.04)",
                border: "1px solid rgba(255, 255, 255, 0.15)",
                fontSize: "12px",
                fontWeight: "bold",
                textTransform: "uppercase",
                letterSpacing: "0.2em",
                color: "#F3F4F6",
              }}
            >
              {category}
            </div>
          </div>

          {/* Core Content Box */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              marginTop: "40px",
              maxWidth: "1000px",
            }}
          >
            {/* Title */}
            <span
              style={{
                fontSize: "52px",
                fontWeight: "900",
                color: "#FFFFFF",
                lineHeight: "1.25",
                letterSpacing: "-0.02em",
                marginBottom: "20px",
              }}
            >
              {displayTitle}
            </span>
          </div>

          {/* Footer bar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "87%",
              position: "absolute",
              bottom: "75px",
            }}
          >
            {/* Brand Logo with gradient simulated by color */}
            <span
              style={{
                fontSize: "32px",
                fontWeight: "bold",
                color: "#FF2D78",
                letterSpacing: "0.02em",
              }}
            >
              Yugantar
            </span>
            <span
              style={{
                fontSize: "14px",
                color: "#9CA3AF",
                letterSpacing: "0.15em",
                textTransform: "uppercase",
                fontWeight: "600",
              }}
            >
              Shaping the Future of Knowledge
            </span>
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
      }
    );
  } catch (err) {
    console.error("Failed to generate OG Image:", err);
    return new Response("Failed to generate OG Image", { status: 500 });
  }
}
