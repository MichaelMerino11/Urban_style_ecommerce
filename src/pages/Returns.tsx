import { Link } from "react-router-dom";
import Stepper from "../components/Stepper";
import { useStore } from "../state/StoreContext";

function policyOk(orderCreatedISO?: string) {
  if (!orderCreatedISO) return false;
  const created = new Date(orderCreatedISO).getTime();
  const now = Date.now();
  const days = (now - created) / (1000 * 60 * 60 * 24);
  return days <= 7;
}

export default function Returns() {
  const { state, dispatch } = useStore();
  const order = state.lastOrder;

  const canRequest =
    !!order &&
    (order.status === "Entregado" ||
      order.status === "En Reparto" ||
      order.status === "Enviado") &&
    policyOk(order.createdAtISO);

  const canApprove = !!order && order.status === "Devolución Solicitada";
  const canRefund = !!order && order.status === "Devolución Aprobada";

  return (
    <div className="grid" style={{ gap: 16 }}>
      <Stepper current={7} />

      <div className="card" style={{ padding: 16 }}>
        <div
          className="row"
          style={{ alignItems: "center", justifyContent: "space-between" }}
        >
          <div>
            <div className="h2" style={{ fontWeight: 950 }}>
              Devoluciones
            </div>
            <div className="p">Gestión de devoluciones y reembolsos.</div>
          </div>
          <div className="row">
            <Link className="btn" to="/tracking">
              Tracking
            </Link>
            <Link className="btn" to="/soporte">
              Soporte
            </Link>
          </div>
        </div>

        <hr className="sep" />

        {!order ? (
          <div style={{ color: "var(--muted)" }}>
            No hay un pedido registrado.
          </div>
        ) : (
          <div
            className="grid"
            style={{ gridTemplateColumns: "1fr 1fr", gap: 16 }}
          >
            <div className="card" style={{ padding: 14, boxShadow: "none" }}>
              <div className="badge">Pedido {order.id}</div>
              <div style={{ marginTop: 10, fontWeight: 950, fontSize: 18 }}>
                Estado: {order.status}
              </div>

              <div
                style={{
                  marginTop: 10,
                  color: "var(--muted)",
                  lineHeight: 1.6,
                }}
              >
                <b>Tracking:</b> {order.trackingCode}
                <br />
                <b>Total:</b> ${order.total.toFixed(2)}
                <br />
                <b>Política:</b> Devoluciones hasta 7 días.
              </div>

              <hr className="sep" />

              <div className="row" style={{ gap: 10, flexWrap: "wrap" }}>
                <button
                  className="btn btnPrimary"
                  disabled={!canRequest}
                  onClick={() => dispatch({ type: "REQUEST_RETURN" })}
                >
                  Solicitar devolución
                </button>

                <button
                  className="btn"
                  disabled={!canApprove}
                  onClick={() => dispatch({ type: "APPROVE_RETURN" })}
                >
                  Aprobar devolución
                </button>

                <button
                  className="btn btnDanger"
                  disabled={!canRefund}
                  onClick={() => dispatch({ type: "REFUND" })}
                >
                  Procesar reembolso
                </button>
              </div>
            </div>

            <div className="card" style={{ padding: 14, boxShadow: "none" }}>
              <div style={{ fontWeight: 950 }}>Condiciones</div>
              <div className="p">
                Validación para autorización de devolución.
              </div>

              <hr className="sep" />

              <div className="grid" style={{ gap: 10 }}>
                <div
                  className="card"
                  style={{ padding: 12, boxShadow: "none" }}
                >
                  • Solicitud registrada
                </div>
                <div
                  className="card"
                  style={{ padding: 12, boxShadow: "none" }}
                >
                  • Validación de plazo y estado
                </div>
                <div
                  className="card"
                  style={{ padding: 12, boxShadow: "none" }}
                >
                  • Recepción y control de calidad
                </div>
                <div
                  className="card"
                  style={{ padding: 12, boxShadow: "none" }}
                >
                  • Reembolso o cambio
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
