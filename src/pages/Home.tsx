import { Link } from "react-router-dom";
import Stepper from "../components/Stepper";

export default function Home() {
  return (
    <div
      className="grid"
      style={{ gridTemplateColumns: "1.25fr 0.75fr", alignItems: "start" }}
    >
      <div className="card" style={{ padding: 18 }}>
        <div className="badge">Urban Style EC</div>
        <h1 className="h1" style={{ marginTop: 10 }}>
          Tienda Virtual{" "}
          <span style={{ color: "var(--pink)" }}>Profesional</span>
        </h1>
        <p className="p">
          Catálogo, carrito y checkout con pagos. Flujo logístico con
          courier/delivery, seguimiento, soporte y devoluciones.
        </p>

        <div className="row" style={{ marginTop: 14 }}>
          <Link className="btn btnPrimary" to="/catalogo">
            Ver catálogo
          </Link>
          <Link className="btn" to="/tracking">
            Tracking
          </Link>
          <Link className="btn" to="/soporte">
            Soporte
          </Link>
        </div>

        <hr className="sep" />

        <div className="row">
          <div className="kpi" style={{ flex: "1 1 220px" }}>
            <div style={{ fontWeight: 950 }}>Pagos</div>
            <div style={{ color: "var(--muted)", marginTop: 6 }}>
              Tarjeta, transferencia o pasarela.
            </div>
          </div>
          <div className="kpi" style={{ flex: "1 1 220px" }}>
            <div style={{ fontWeight: 950 }}>Logística</div>
            <div style={{ color: "var(--muted)", marginTop: 6 }}>
              Courier y delivery (regular/express).
            </div>
          </div>
          <div className="kpi" style={{ flex: "1 1 220px" }}>
            <div style={{ fontWeight: 950 }}>Atención</div>
            <div style={{ color: "var(--muted)", marginTop: 6 }}>
              Chat, correo y tickets de reclamo.
            </div>
          </div>
        </div>
      </div>

      <div className="grid" style={{ gap: 16 }}>
        <Stepper current={0} />
        <div className="card" style={{ padding: 16 }}>
          <div style={{ fontWeight: 950 }}>Acceso rápido</div>
          <div className="row" style={{ marginTop: 12 }}>
            <Link className="btn" to="/catalogo">
              Catálogo
            </Link>
            <Link className="btn" to="/carrito">
              Carrito
            </Link>
            <Link className="btn" to="/checkout">
              Checkout
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
