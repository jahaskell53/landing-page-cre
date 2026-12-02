import { ImageResponse } from "next/og";

// Route segment config
export const runtime = "edge";

// Image metadata
export const alt = "OM Logo";
/**
 * Google Search displays a site's favicon only when it is square and larger
 * than 48px (a multiple of 48px keeps it crisp). Browser tabs still get the
 * 16px and 32px sizes from `favicon.ico`.
 */
export const size = {
    width: 192,
    height: 192,
};
export const contentType = "image/png";

// Image generation
export default function Icon() {
    return new ImageResponse(
        <div
            style={{
                fontSize: 108,
                background: "#1e3a8a",
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                borderRadius: "36px",
                fontWeight: "bold",
                fontFamily: "sans-serif",
            }}
        >
            OM
        </div>,
        { ...size },
    );
}
