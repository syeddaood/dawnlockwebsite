import { ImageResponse } from "next/og";

// Alt text for the home page's share image (og:image:alt / twitter:image:alt).
// Same wording the other pages use for this image.
export const alt = "Cukkoo logo with the tagline: Solve it. Play it. Beat it. Get up!";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          background:
            "radial-gradient(120% 120% at 50% -10%, #5C2430 0%, #2B1526 45%, #0B0A10 85%)",
          color: "#F7F3ED",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: "50%",
              background: "#F7F3ED",
              display: "flex",
            }}
          />
          <div style={{ fontSize: 72, fontWeight: 700 }}>Cukkoo</div>
        </div>
        <div style={{ fontSize: 34, color: "#F2B84B", marginTop: 24 }}>
          Solve it. Play it. Beat it. Get up!
        </div>
      </div>
    ),
    { ...size }
  );
}
