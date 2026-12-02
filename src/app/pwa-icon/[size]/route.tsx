import { ImageResponse } from "next/og";

const SIZES = [180, 192, 512] as const;

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return SIZES.map((s) => ({ size: String(s) }));
}

/** Icono PNG generado en build (sin archivos de imagen externos) */
export async function GET(_req: Request, { params }: { params: Promise<{ size: string }> }) {
  const { size: raw } = await params;
  const size = SIZES.includes(Number(raw) as (typeof SIZES)[number]) ? Number(raw) : 192;
  const bar = size * 0.09;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #059669 0%, #020617 85%)",
        }}
      >
        {/* Mancuerna estilizada (dentro de la zona segura de iconos maskable) */}
        <div style={{ display: "flex", alignItems: "center" }}>
          <div style={{ width: bar, height: size * 0.34, background: "#fbbf24", borderRadius: bar / 2 }} />
          <div style={{ width: bar, height: size * 0.24, background: "#fbbf24", borderRadius: bar / 2, marginLeft: size * 0.02 }} />
          <div style={{ width: size * 0.2, height: size * 0.06, background: "#f8fafc" }} />
          <div style={{ width: bar, height: size * 0.24, background: "#fbbf24", borderRadius: bar / 2, marginRight: size * 0.02 }} />
          <div style={{ width: bar, height: size * 0.34, background: "#fbbf24", borderRadius: bar / 2 }} />
        </div>
      </div>
    ),
    { width: size, height: size },
  );
}
