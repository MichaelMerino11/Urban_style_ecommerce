import type { Product } from "../data/products";

export type CartItem = {
  product: Product;
  qty: number;
  size: "S" | "M" | "L" | "XL";
};

export type PaymentMethod = "Tarjeta" | "Transferencia" | "Pasarela";
export type ShippingMethod =
  | "Courier"
  | "Delivery Regular"
  | "Delivery Express";

export type OrderStatus =
  | "Creado"
  | "Pago Pendiente"
  | "Pago Aprobado"
  | "Preparación"
  | "Enviado"
  | "En Reparto"
  | "Entregado"
  | "Devolución Solicitada"
  | "Devolución Aprobada"
  | "Reembolsado";

export type Order = {
  id: string;
  createdAtISO: string;
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
  };
  paymentMethod: PaymentMethod;
  shippingMethod: ShippingMethod;
  subtotal: number;
  shippingCost: number;
  total: number;
  trackingCode: string;
  status: OrderStatus;
  timeline: { atISO: string; label: string; detail: string }[];
};

export type StoreState = {
  cart: CartItem[];
  toast: string | null;
  lastOrder: Order | null;
};

export type Action =
  | {
      type: "ADD_TO_CART";
      payload: { product: Product; qty: number; size: CartItem["size"] };
    }
  | {
      type: "REMOVE_FROM_CART";
      payload: { productId: string; size: CartItem["size"] };
    }
  | {
      type: "UPDATE_QTY";
      payload: { productId: string; size: CartItem["size"]; qty: number };
    }
  | { type: "CLEAR_CART" }
  | { type: "TOAST"; payload: string | null }
  | { type: "SET_ORDER"; payload: Order | null }
  | { type: "ADVANCE_STATUS" }
  | { type: "REQUEST_RETURN" }
  | { type: "APPROVE_RETURN" }
  | { type: "REFUND" };
