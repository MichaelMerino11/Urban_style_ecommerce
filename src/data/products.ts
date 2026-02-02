export type Product = {
  id: string;
  name: string;
  price: number;
  category: "Camisetas" | "Camisas" | "Buzos";
  description: string;
  images: string[];
  sku: string;
  stock: number;
};

const a = (file: string) =>
  new URL(`../assets/${file}`, import.meta.url).toString();

export const products: Product[] = [
  {
    id: "p1",
    name: "Camiseta tipo polo con mini print",
    price: 18,
    category: "Camisetas",
    description: "Corte moderno, tela cómoda y un mini print discreto.",
    images: [
      a("Camiseta tipo polo con mini print.png"),
      a("Camiseta tipo polo con mini print2.png"),
    ],
    sku: "US-POLO-MP-001",
    stock: 12,
  },
  {
    id: "p2",
    name: "Camiseta tipo polo con cierre en tela con textura",
    price: 22,
    category: "Camisetas",
    description: "Polo con cierre frontal y textura premium.",
    images: [
      a("Camiseta tipo polo con cierre en tela con textura.png"),
      a("Camiseta tipo polo con cierre en tela con textura2.png"),
    ],
    sku: "US-POLO-ZIP-002",
    stock: 9,
  },
  {
    id: "p3",
    name: "Camiseta tipo polo con bolsillo en frente",
    price: 20,
    category: "Camisetas",
    description: "Polo clásico con bolsillo. Versátil y limpio.",
    images: [
      a("Camiseta tipo polo con bolsillo en frente.png"),
      a("Camiseta tipo polo con bolsillo en frente2.png"),
    ],
    sku: "US-POLO-PCK-003",
    stock: 15,
  },
  {
    id: "p4",
    name: "Camiseta manga larga con botones funcionales y logo en frente",
    price: 24,
    category: "Camisetas",
    description: "Manga larga con botones funcionales y logo frontal.",
    images: [
      a("Camiseta manga larga con botones funcionales y logo en frente.png"),
      a("Camiseta manga larga con botones funcionales y logo en frente2.png"),
    ],
    sku: "US-ML-BTN-004",
    stock: 8,
  },
  {
    id: "p5",
    name: "Camiseta manga corta con estampado continuo",
    price: 19,
    category: "Camisetas",
    description: "Estampado continuo, fresca y cómoda para el día a día.",
    images: [
      a("Camiseta manga corta con estampado continuo.png"),
      a("Camiseta manga corta con estampado continuo2.png"),
    ],
    sku: "US-MC-PRT-005",
    stock: 13,
  },
  {
    id: "p6",
    name: "Camiseta con cuello henley y botones funcionales",
    price: 21,
    category: "Camisetas",
    description: "Cuello henley con botones. Clásico moderno.",
    images: [
      a("Camiseta con cuello henley y botones funcionales.png"),
      a("Camiseta con cuello henley y botones funcionales2.png"),
    ],
    sku: "US-HENLEY-006",
    stock: 10,
  },
  {
    id: "p7",
    name: "Camisa manga corta cuello nerú en tela tipo lino",
    price: 27,
    category: "Camisas",
    description: "Tela tipo lino y cuello nerú. Ideal para clima cálido.",
    images: [
      a("Camisa manga corta cuello nerú en tela tipo lino.png"),
      a("Camisa manga corta cuello nerú en tela tipo lino2.png"),
    ],
    sku: "US-LINO-007",
    stock: 7,
  },
  {
    id: "p8",
    name: "Buzo manga larga con capucha y tiras de ajuste",
    price: 32,
    category: "Buzos",
    description: "Hoodie cómodo con tiras de ajuste. Estilo urbano.",
    images: [
      a("Buzo manga larga con capucha y tiras de ajuste.png"),
      a("Buzo manga larga con capucha y tiras de ajuste2.png"),
    ],
    sku: "US-HOOD-008",
    stock: 6,
  },
];
