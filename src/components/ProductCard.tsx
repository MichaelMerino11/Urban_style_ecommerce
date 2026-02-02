import { Link } from "react-router-dom";
import type { Product } from "../data/products";

export default function ProductCard({ p }: { p: Product }) {
  return (
    <div className="card" style={{ overflow: "hidden" }}>
      <div style={{ aspectRatio: "1/1", background: "rgba(0,0,0,0.03)" }}>
        <img
          src={p.images[0]}
          alt={p.name}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>
      <div style={{ padding: 14 }}>
        <div className="badge">{p.category}</div>
        <div
          style={{ marginTop: 10, fontWeight: 900, letterSpacing: "-0.02em" }}
        >
          {p.name}
        </div>
        <div
          style={{
            marginTop: 6,
            color: "var(--muted)",
            fontSize: 13,
            lineHeight: 1.4,
          }}
        >
          {p.description}
        </div>
        <div
          style={{
            marginTop: 12,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <div style={{ fontWeight: 950, fontSize: 18 }}>
            ${p.price.toFixed(2)}
          </div>
          <Link className="btn btnPrimary" to={`/producto/${p.id}`}>
            Ver detalle
          </Link>
        </div>
      </div>
    </div>
  );
}
