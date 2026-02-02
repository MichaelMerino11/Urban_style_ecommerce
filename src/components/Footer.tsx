export default function Footer() {
  return (
    <footer
      style={{
        borderTop: "1px solid var(--border)",
        background: "rgba(255,255,255,0.65)",
      }}
    >
      <div
        className="container"
        style={{
          padding: "16px 0",
          display: "grid",
          gridTemplateColumns: "1.2fr 0.8fr",
          gap: 12,
          alignItems: "start",
        }}
      >
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              flexWrap: "wrap",
            }}
          >
            <span
              className="badge"
              style={{
                background:
                  "linear-gradient(90deg, rgba(255,92,168,0.16), rgba(255,213,74,0.16))",
                color: "#111",
                fontWeight: 900,
              }}
            >
              Urban Style EC
            </span>
            <span className="badge">E-commerce</span>
            <span className="badge">Ecuador</span>
          </div>

          <div
            style={{
              marginTop: 10,
              color: "var(--muted)",
              fontSize: 13,
              lineHeight: 1.6,
            }}
          >
            Plataforma de venta de ropa: catálogo, carrito, checkout, pagos,
            logística, tracking, soporte y devoluciones.
          </div>

          <div style={{ marginTop: 10, color: "var(--muted)", fontSize: 12 }}>
            © {new Date().getFullYear()} Urban Style EC. Todos los derechos
            reservados.
          </div>
        </div>

        <div
          className="card"
          style={{
            padding: 12,
            boxShadow: "none",
            background:
              "linear-gradient(90deg, rgba(255,92,168,0.10), rgba(255,213,74,0.10)), rgba(255,255,255,0.85)",
          }}
        >
          <div style={{ fontWeight: 950, marginBottom: 8 }}>Información</div>

          <div
            style={{
              display: "grid",
              gap: 8,
              color: "var(--muted)",
              fontSize: 13,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 10,
              }}
            >
              <span>Pagos</span>
              <span style={{ fontWeight: 900, color: "#111" }}>
                Tarjeta • Transferencia • Pasarela
              </span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 10,
              }}
            >
              <span>Envíos</span>
              <span style={{ fontWeight: 900, color: "#111" }}>
                Courier • Delivery • Express
              </span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 10,
              }}
            >
              <span>Soporte</span>
              <span style={{ fontWeight: 900, color: "#111" }}>
                Chat • Correo • Reclamos
              </span>
            </div>
          </div>

          <div
            style={{ marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap" }}
          >
            <span className="badge">React + TS</span>
            <span className="badge">Vite</span>
            <span className="badge">SPA</span>
          </div>
        </div>
      </div>

      <style>
        {`
          @media (max-width: 820px){
            footer .container{
              grid-template-columns: 1fr !important;
            }
          }
        `}
      </style>
    </footer>
  );
}
