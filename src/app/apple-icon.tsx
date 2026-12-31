import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "radial-gradient(circle at 50% 40%, #172a6b 0%, #030612 100%)",
          borderRadius: 36,
          border: "3px solid rgba(212, 175, 55, 0.55)",
        }}
      >
        <div
          style={{
            width: 72,
            height: 94,
            borderRadius: "24px 24px 16px 16px",
            background: "linear-gradient(180deg, #d97426 0%, #ffbe55 62%, #fff7dc 100%)",
            boxShadow: "0 0 42px rgba(255, 214, 120, 0.8)",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            paddingBottom: 10,
          }}
        >
          <div
            style={{
              width: 18,
              height: 18,
              borderRadius: 999,
              background: "#fffef5",
            }}
          />
        </div>
      </div>
    ),
    { ...size }
  );
}
