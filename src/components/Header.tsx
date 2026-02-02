import { NavLink } from "react-router-dom";
import { useStore } from "../state/StoreContext";

const logo = new URL("../assets/tienda_logo.png", import.meta.url).toString();

export default function Header() {
  const { state } = useStore();
  const cartCount = state.cart.reduce((a, c) => a + c.qty, 0);

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 20,
        backdropFilter: "blur(10px)",
      }}
    >
      <div
        style={{
          borderBottom: "1px solid var(--border)",
          background: "rgba(255,255,255,0.75)",
        }}
      >
        <div
          className="container"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "12px 0",
          }}
        >
          <img
            src={logo}
            alt="Logo"
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              border: "1px solid var(--border)",
            }}
          />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 900, letterSpacing: "-0.02em" }}>
              Urban Style EC
            </div>
            <div style={{ fontSize: 12, color: "var(--muted)" }}>
              Ropa • Pagos • Logística • Soporte • Devoluciones
            </div>
          </div>

          <nav
            style={{
              display: "flex",
              gap: 10,
              flexWrap: "wrap",
              justifyContent: "flex-end",
              alignItems: "flex-end",
            }}
          >
            <TopLink to="/">Inicio</TopLink>
            <TopLink to="/catalogo">Catálogo</TopLink>
            <TopLink to="/carrito">
              Carrito <span className="badge">{cartCount}</span>
            </TopLink>
            <TopLink to="/tracking">Tracking</TopLink>
            <TopLink to="/soporte">Soporte</TopLink>
            <TopLink to="/devoluciones">Devoluciones</TopLink>
          </nav>
        </div>
      </div>
    </header>
  );
}

function TopLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <NavLink
      to={to}
      className="btn"
      style={({ isActive }) => ({
        paddingTop: "12px",
        paddingBottom: "12px",
        borderColor: isActive ? "rgba(255,92,168,0.55)" : "var(--border)",
        boxShadow: isActive ? "0 0 0 3px rgba(255,92,168,0.15)" : "none",
        fontWeight: 700,
      })}
    >
      {children}
    </NavLink>
  );
}
