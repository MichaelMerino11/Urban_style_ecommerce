import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Stepper from "../components/Stepper";
import { products } from "../data/products";
import { useStore } from "../state/StoreContext";

export default function ProductDetail() {
  const { id } = useParams();
  const p = useMemo(() => products.find((x) => x.id === id), [id]);
  const [imgIdx, setImgIdx] = useState(0);
  const [size, setSize] = useState<"S" | "M" | "L" | "XL">("M");
  const [qty, setQty] = useState(1);
  const { dispatch } = useStore();

  if (!p)
    return (
      <div className="card" style={{ padding: 16 }}>
        Producto no encontrado.
      </div>
    );

  return (
    <div className="grid" style={{ gap: 16 }}>
      <Stepper current={0} />

      <div className="card" style={{ padding: 16 }}>
        <div
          className="row"
          style={{ alignItems: "center", justifyContent: "space-between" }}
        >
          <div>
            <div className="badge">
              {p.category} • SKU {p.sku}
            </div>
            <div className="h2" style={{ fontWeight: 950, marginTop: 10 }}>
              {p.name}
            </div>
            <div className="p">{p.description}</div>
          </div>
          <Link className="btn" to="/catalogo">
            ← Volver
          </Link>
        </div>

        <hr className="sep" />

        <div
          className="grid"
          style={{ gridTemplateColumns: "1fr 1fr", gap: 16 }}
        >
          <div className="card" style={{ padding: 10, boxShadow: "none" }}>
            <div
              style={{
                aspectRatio: "1/1",
                overflow: "hidden",
                borderRadius: 14,
              }}
            >
              <img
                src={p.images[imgIdx]}
                alt={p.name}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
            <div className="row" style={{ marginTop: 10 }}>
              {p.images.map((src, i) => (
                <button
                  key={src}
                  className="btn"
                  onClick={() => setImgIdx(i)}
                  style={{
                    padding: 0,
                    width: 54,
                    height: 54,
                    borderRadius: 14,
                    overflow: "hidden",
                    borderColor:
                      i === imgIdx ? "rgba(255,92,168,0.55)" : "var(--border)",
                  }}
                >
                  <img
                    src={src}
                    alt={`thumb-${i}`}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding: 14, boxShadow: "none" }}>
            <div
              className="row"
              style={{ alignItems: "center", justifyContent: "space-between" }}
            >
              <div style={{ fontSize: 28, fontWeight: 950 }}>
                ${p.price.toFixed(2)}
              </div>
              <div className="badge">Stock: {p.stock}</div>
            </div>

            <div style={{ marginTop: 12, display: "grid", gap: 10 }}>
              <label>
                <div style={{ fontWeight: 900, marginBottom: 6 }}>Talla</div>
                <select
                  className="input"
                  value={size}
                  onChange={(e) => setSize(e.target.value as any)}
                >
                  <option value="S">S</option>
                  <option value="M">M</option>
                  <option value="L">L</option>
                  <option value="XL">XL</option>
                </select>
              </label>

              <label>
                <div style={{ fontWeight: 900, marginBottom: 6 }}>Cantidad</div>
                <input
                  className="input"
                  type="number"
                  min={1}
                  value={qty}
                  onChange={(e) => setQty(parseInt(e.target.value || "1", 10))}
                />
              </label>

              <button
                className="btn btnPrimary"
                onClick={() =>
                  dispatch({
                    type: "ADD_TO_CART",
                    payload: { product: p, qty, size },
                  })
                }
              >
                Agregar al carrito
              </button>

              <Link className="btn" to="/carrito">
                Ir al carrito →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
