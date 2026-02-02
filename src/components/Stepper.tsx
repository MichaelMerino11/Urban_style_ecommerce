export default function Stepper({ current }: { current: number }) {
  const steps = [
    "Catálogo",
    "Carrito",
    "Checkout",
    "Pago",
    "Logística",
    "Tracking",
    "Entrega",
    "Soporte/Devolución",
  ];

  return (
    <div className="card" style={{ padding: 14 }}>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {steps.map((s, i) => {
          const active = i === current;
          const done = i < current;
          return (
            <div
              key={s}
              className="badge"
              style={{
                borderColor: active ? "rgba(255,92,168,0.45)" : "var(--border)",
                background: active
                  ? "linear-gradient(90deg, rgba(255,92,168,0.16), rgba(255,213,74,0.16))"
                  : done
                    ? "rgba(255,213,74,0.18)"
                    : "rgba(255,255,255,0.75)",
                color: active ? "#111" : "var(--muted)",
                fontWeight: active ? 900 : 700,
              }}
            >
              {done ? "✅" : active ? "⭐" : "•"} {s}
            </div>
          );
        })}
      </div>
    </div>
  );
}
