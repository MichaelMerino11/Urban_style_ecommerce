import { Link, useNavigate } from "react-router-dom";
import Stepper from "../components/Stepper";
import { useStore } from "../state/StoreContext";

export default function Cart() {
  const { state, dispatch } = useStore();
  const nav = useNavigate();

  const subtotal = state.cart.reduce((a, c) => a + c.qty * c.product.price, 0);

  return (
    <div className="grid" style={{ gap: 16 }}>
      <Stepper current={1} />

      <div className="card" style={{ padding: 16 }}>
        <div
          className="row"
          style={{ alignItems: "center", justifyContent: "space-between" }}
        >
          <div>
            <div className="h2" style={{ fontWeight: 950 }}>
              Carrito
            </div>
            <div className="p">Revisa productos, cantidades y total.</div>
          </div>
          <Link className="btn" to="/catalogo">
            Seguir comprando
          </Link>
        </div>

        <hr className="sep" />

        {state.cart.length === 0 ? (
          <div style={{ color: "var(--muted)" }}>
            Tu carrito está vacío.{" "}
            <Link to="/catalogo" style={{ textDecoration: "underline" }}>
              Ir al catálogo
            </Link>
          </div>
        ) : (
          <div className="grid" style={{ gap: 12 }}>
            {state.cart.map((c) => (
              <div
                key={`${c.product.id}-${c.size}`}
                className="card"
                style={{ padding: 12, boxShadow: "none" }}
              >
                <div
                  className="row"
                  style={{
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div className="row" style={{ alignItems: "center" }}>
                    <img
                      src={c.product.images[0]}
                      alt={c.product.name}
                      style={{
                        width: 62,
                        height: 62,
                        borderRadius: 14,
                        objectFit: "cover",
                        border: "1px solid var(--border)",
                      }}
                    />
                    <div>
                      <div style={{ fontWeight: 950 }}>{c.product.name}</div>
                      <div style={{ color: "var(--muted)", fontSize: 13 }}>
                        Talla: <b>{c.size}</b> • ${c.product.price.toFixed(2)}{" "}
                        c/u
                      </div>
                    </div>
                  </div>

                  <div className="row" style={{ alignItems: "center" }}>
                    <input
                      className="input"
                      style={{ width: 90 }}
                      type="number"
                      min={1}
                      value={c.qty}
                      onChange={(e) =>
                        dispatch({
                          type: "UPDATE_QTY",
                          payload: {
                            productId: c.product.id,
                            size: c.size,
                            qty: parseInt(e.target.value || "1", 10),
                          },
                        })
                      }
                    />
                    <div
                      style={{ width: 90, textAlign: "right", fontWeight: 950 }}
                    >
                      ${(c.qty * c.product.price).toFixed(2)}
                    </div>
                    <button
                      className="btn"
                      onClick={() =>
                        dispatch({
                          type: "REMOVE_FROM_CART",
                          payload: { productId: c.product.id, size: c.size },
                        })
                      }
                    >
                      Quitar
                    </button>
                  </div>
                </div>
              </div>
            ))}

            <div className="card" style={{ padding: 16 }}>
              <div
                className="row"
                style={{
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div style={{ color: "var(--muted)" }}>
                  Items: <b>{state.cart.reduce((a, c) => a + c.qty, 0)}</b>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ color: "var(--muted)" }}>Subtotal</div>
                  <div style={{ fontSize: 26, fontWeight: 950 }}>
                    ${subtotal.toFixed(2)}
                  </div>

                  <div
                    className="row"
                    style={{ justifyContent: "flex-end", marginTop: 10 }}
                  >
                    <button
                      className="btn"
                      onClick={() => dispatch({ type: "CLEAR_CART" })}
                    >
                      Vaciar
                    </button>
                    <button
                      className="btn btnPrimary"
                      onClick={() => {
                        dispatch({
                          type: "TOAST",
                          payload: "Continuando a Checkout...",
                        });
                        nav("/checkout");
                      }}
                    >
                      Ir a Checkout →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
