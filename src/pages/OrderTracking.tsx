import { Link } from "react-router-dom";
import Stepper from "../components/Stepper";
import { useStore } from "../state/StoreContext";
import type { OrderStatus } from "../state/types";

function formatDate(iso: string) {
  return new Date(iso).toLocaleString();
}

function statusStyle(status: OrderStatus): {
  bg: string;
  border: string;
  text: string;
} {
  // Paleta alineada a tu theme (rosado/amarillo) + tonos neutros
  switch (status) {
    case "Creado":
      return {
        bg: "rgba(148,163,184,0.25)",
        border: "rgba(148,163,184,0.55)",
        text: "#111",
      }; // slate
    case "Pago Pendiente":
      return {
        bg: "rgba(255,213,74,0.28)",
        border: "rgba(255,213,74,0.75)",
        text: "#111",
      }; // yellow
    case "Pago Aprobado":
      return {
        bg: "rgba(52,211,153,0.25)",
        border: "rgba(52,211,153,0.65)",
        text: "#111",
      }; // green
    case "Preparación":
      return {
        bg: "rgba(255,92,168,0.18)",
        border: "rgba(255,92,168,0.55)",
        text: "#111",
      }; // pink
    case "Enviado":
      return {
        bg: "rgba(59,130,246,0.18)",
        border: "rgba(59,130,246,0.55)",
        text: "#111",
      }; // blue
    case "En Reparto":
      return {
        bg: "rgba(99,102,241,0.18)",
        border: "rgba(99,102,241,0.55)",
        text: "#111",
      }; // indigo
    case "Entregado":
      return {
        bg: "rgba(34,197,94,0.20)",
        border: "rgba(34,197,94,0.65)",
        text: "#111",
      }; // emerald
    case "Devolución Solicitada":
      return {
        bg: "rgba(251,146,60,0.20)",
        border: "rgba(251,146,60,0.65)",
        text: "#111",
      }; // orange
    case "Devolución Aprobada":
      return {
        bg: "rgba(168,85,247,0.16)",
        border: "rgba(168,85,247,0.55)",
        text: "#111",
      }; // purple
    case "Reembolsado":
      return {
        bg: "rgba(20,20,20,0.08)",
        border: "rgba(20,20,20,0.28)",
        text: "#111",
      }; // neutral
    default:
      return {
        bg: "rgba(0,0,0,0.06)",
        border: "rgba(0,0,0,0.16)",
        text: "#111",
      };
  }
}

function statusFromLabel(label: string): OrderStatus | null {
  // Espera labels tipo: "Estado: Enviado"
  if (!label.startsWith("Estado:")) return null;
  const raw = label.replace("Estado:", "").trim();
  return raw as OrderStatus;
}

export default function OrderTracking() {
  const { state, dispatch } = useStore();
  const order = state.lastOrder;

  const statusColors = order ? statusStyle(order.status) : null;

  return (
    <div className="grid" style={{ gap: 16 }}>
      <Stepper current={5} />

      <div className="card" style={{ padding: 16 }}>
        <div
          className="row"
          style={{ alignItems: "center", justifyContent: "space-between" }}
        >
          <div>
            <div className="h2" style={{ fontWeight: 950 }}>
              Tracking
            </div>
            <div className="p">Seguimiento del pedido y su estado.</div>
          </div>
          <div className="row">
            <Link className="btn" to="/catalogo">
              Catálogo
            </Link>
            <Link className="btn" to="/soporte">
              Soporte
            </Link>
          </div>
        </div>

        <hr className="sep" />

        {!order ? (
          <div style={{ color: "var(--muted)" }}>
            No hay pedidos registrados todavía.
          </div>
        ) : (
          <div
            className="grid"
            style={{ gridTemplateColumns: "1fr 1fr", gap: 16 }}
          >
            {/* LEFT */}
            <div className="card" style={{ padding: 14, boxShadow: "none" }}>
              <div className="badge">Pedido {order.id}</div>

              <div style={{ marginTop: 10, fontWeight: 950, fontSize: 18 }}>
                Estado:{" "}
                <span
                  className="badge"
                  style={{
                    fontWeight: 950,
                    color: statusColors?.text ?? "#111",
                    background: statusColors?.bg ?? "rgba(0,0,0,0.06)",
                    borderColor: statusColors?.border ?? "rgba(0,0,0,0.12)",
                  }}
                >
                  {order.status}
                </span>
              </div>

              <div
                style={{
                  marginTop: 10,
                  color: "var(--muted)",
                  lineHeight: 1.6,
                }}
              >
                <b>Cliente:</b> {order.customer.name}
                <br />
                <b>Correo:</b> {order.customer.email}
                <br />
                <b>Ciudad:</b> {order.customer.city}
                <br />
                <b>Dirección:</b> {order.customer.address}
                <br />
                <br />
                <b>Pago:</b> {order.paymentMethod}
                <br />
                <b>Envío:</b> {order.shippingMethod}
                <br />
                <b>Tracking:</b> {order.trackingCode}
                <br />
                <b>Total:</b> ${order.total.toFixed(2)}
              </div>

              <hr className="sep" />

              <div className="row" style={{ gap: 10 }}>
                <button
                  className="btn btnPrimary"
                  onClick={() => dispatch({ type: "ADVANCE_STATUS" })}
                >
                  Avanzar estado →
                </button>

                {order.paymentMethod === "Transferencia" &&
                  order.status === "Pago Pendiente" && (
                    <button
                      className="btn"
                      onClick={() => {
                        dispatch({ type: "ADVANCE_STATUS" });
                        dispatch({
                          type: "TOAST",
                          payload: "Pago confirmado ✅",
                        });
                      }}
                    >
                      Confirmar pago
                    </button>
                  )}
              </div>
            </div>

            {/* RIGHT */}
            <div className="card" style={{ padding: 14, boxShadow: "none" }}>
              <div style={{ fontWeight: 950 }}>Historial</div>
              <div className="p">Eventos registrados del pedido.</div>

              <hr className="sep" />

              <div className="grid" style={{ gap: 10 }}>
                {order.timeline.map((t, idx) => {
                  const st = statusFromLabel(t.label);
                  const stColors = st ? statusStyle(st) : null;

                  return (
                    <div
                      key={`${t.atISO}-${idx}`}
                      className="card"
                      style={{
                        padding: 12,
                        boxShadow: "none",
                        borderLeft: stColors
                          ? `6px solid ${stColors.border}`
                          : "6px solid transparent",
                        background: stColors
                          ? stColors.bg
                          : "rgba(255,255,255,0.9)",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          gap: 10,
                        }}
                      >
                        <div
                          style={{
                            fontWeight: 950,
                            display: "flex",
                            gap: 10,
                            alignItems: "center",
                          }}
                        >
                          {t.label}
                          {st && (
                            <span
                              className="badge"
                              style={{
                                fontWeight: 900,
                                background: "rgba(255,255,255,0.65)",
                                borderColor: "rgba(20,20,20,0.12)",
                                color: "#111",
                              }}
                            >
                              {st}
                            </span>
                          )}
                        </div>

                        <div style={{ fontSize: 12, color: "var(--muted)" }}>
                          {formatDate(t.atISO)}
                        </div>
                      </div>

                      <div
                        style={{
                          marginTop: 6,
                          color: "var(--muted)",
                          lineHeight: 1.5,
                        }}
                      >
                        {t.detail}
                      </div>
                    </div>
                  );
                })}
              </div>

              <hr className="sep" />

              <div className="row" style={{ justifyContent: "flex-end" }}>
                <Link className="btn" to="/devoluciones">
                  Devoluciones →
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
