import { ImageResponse } from "next/og"

export const dynamic = "force-static"

export function GET() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#FFFFFF", color: "#08090F", fontFamily: "sans-serif", position: "relative", padding: "64px 74px", flexDirection: "column", justifyContent: "space-between" }}>
        <div style={{ display: "flex", position: "absolute", left: 0, right: 0, top: 0, height: 12, background: "#750097" }} />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 50, fontWeight: 700, letterSpacing: "-2px" }}><span style={{ color: "#750097" }}>ADM</span><span>ulti</span></div>
          <div style={{ display: "flex", color: "#5E5863", fontSize: 23 }}>admulti.com.br</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", fontSize: 27, color: "#750097", fontWeight: 700 }}>Software, sistemas e automação</div>
          <div style={{ display: "flex", fontSize: 68, fontWeight: 700, letterSpacing: "-2.5px", lineHeight: 1.06 }}>Tecnologia para</div>
          <div style={{ display: "flex", fontSize: 68, fontWeight: 700, letterSpacing: "-2.5px", lineHeight: 1.06, color: "#750097" }}>pequenas empresas.</div>
          <div style={{ display: "flex", marginTop: 12, fontSize: 29, color: "#5E5863" }}>Clareza, controle e crescimento.</div>
        </div>
        <div style={{ display: "flex", borderTop: "2px solid #E5E2E8", paddingTop: 28, justifyContent: "space-between", color: "#750097", fontSize: 23, fontWeight: 700 }}>
          {["Webs", "Links", "NFC", "Analytics", "Support"].map(name => <span key={name}>{name}</span>)}
        </div>
      </div>
    ), { width: 1200, height: 630 }
  )
}
