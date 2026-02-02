import { useMemo, useState } from "react";
import ProductCard from "../components/ProductCard";
import Stepper from "../components/Stepper";
import { products } from "../data/products";

export default function Catalog() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<"Todas" | "Camisetas" | "Camisas" | "Buzos">(
    "Todas",
  );

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const okCat = cat === "Todas" ? true : p.category === cat;
      const okQ = (p.name + " " + p.description)
        .toLowerCase()
        .includes(q.toLowerCase().trim());
      return okCat && okQ;
    });
  }, [q, cat]);

  return (
    <div className="grid" style={{ gap: 16 }}>
      <Stepper current={0} />

      <div className="card" style={{ padding: 16 }}>
        <div
          className="row"
          style={{ alignItems: "center", justifyContent: "space-between" }}
        >
          <div>
            <div className="h2" style={{ fontWeight: 950 }}>
              Catálogo
            </div>
            <div className="p">Explora productos y revisa detalles.</div>
          </div>

          <div className="row" style={{ gap: 10, alignItems: "center" }}>
            <input
              className="input"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar producto…"
              style={{ width: 240 }}
            />
            <select
              className="input"
              value={cat}
              onChange={(e) => setCat(e.target.value as any)}
              style={{ width: 170 }}
            >
              <option value="Todas">Todas</option>
              <option value="Camisetas">Camisetas</option>
              <option value="Camisas">Camisas</option>
              <option value="Buzos">Buzos</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid products">
        {filtered.map((p) => (
          <ProductCard key={p.id} p={p} />
        ))}
      </div>
    </div>
  );
}
