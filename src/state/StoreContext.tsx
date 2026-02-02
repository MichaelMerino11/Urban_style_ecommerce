import React, { createContext, useContext, useMemo, useReducer } from "react";
import type { Action, StoreState, OrderStatus } from "./types";

const StoreCtx = createContext<{
  state: StoreState;
  dispatch: React.Dispatch<Action>;
} | null>(null);

const initialState: StoreState = {
  cart: [],
  toast: null,
  lastOrder: null,
};

function nowISO() {
  return new Date().toISOString();
}

function addTimeline(state: StoreState, label: string, detail: string) {
  if (!state.lastOrder) return state;
  const updated = {
    ...state.lastOrder,
    timeline: [{ atISO: nowISO(), label, detail }, ...state.lastOrder.timeline],
  };
  return { ...state, lastOrder: updated };
}

const statusFlow: OrderStatus[] = [
  "Creado",
  "Pago Pendiente",
  "Pago Aprobado",
  "Preparación",
  "Enviado",
  "En Reparto",
  "Entregado",
];

function reducer(state: StoreState, action: Action): StoreState {
  switch (action.type) {
    case "ADD_TO_CART": {
      const { product, qty, size } = action.payload;
      const idx = state.cart.findIndex(
        (c) => c.product.id === product.id && c.size === size,
      );
      const cart = [...state.cart];
      if (idx >= 0) cart[idx] = { ...cart[idx], qty: cart[idx].qty + qty };
      else cart.push({ product, qty, size });
      return { ...state, cart, toast: "Producto agregado al carrito ✅" };
    }

    case "REMOVE_FROM_CART": {
      const { productId, size } = action.payload;
      return {
        ...state,
        cart: state.cart.filter(
          (c) => !(c.product.id === productId && c.size === size),
        ),
      };
    }

    case "UPDATE_QTY": {
      const { productId, size, qty } = action.payload;
      const cart = state.cart.map((c) =>
        c.product.id === productId && c.size === size
          ? { ...c, qty: Math.max(1, qty) }
          : c,
      );
      return { ...state, cart };
    }

    case "CLEAR_CART":
      return { ...state, cart: [] };

    case "TOAST":
      return { ...state, toast: action.payload };

    case "SET_ORDER":
      return { ...state, lastOrder: action.payload };

    case "ADVANCE_STATUS": {
      if (!state.lastOrder) return state;
      const current = state.lastOrder.status;
      const i = statusFlow.indexOf(current);
      const next =
        i >= 0 && i < statusFlow.length - 1 ? statusFlow[i + 1] : current;

      const detailMap: Record<OrderStatus, string> = {
        Creado: "Orden generada en el sistema.",
        "Pago Pendiente": "Esperando confirmación del pago.",
        "Pago Aprobado": "Pago validado exitosamente.",
        Preparación: "Bodega empacando el pedido y generando guía.",
        Enviado: "Entrega al transportista realizada.",
        "En Reparto": "El repartidor está en ruta.",
        Entregado: "Pedido entregado al cliente.",
        "Devolución Solicitada": "Cliente solicitó devolución.",
        "Devolución Aprobada": "Devolución aprobada por soporte.",
        Reembolsado: "Reembolso ejecutado.",
      };

      const updated = { ...state.lastOrder, status: next };
      const s2 = { ...state, lastOrder: updated };
      return addTimeline(s2, `Estado: ${next}`, detailMap[next]);
    }

    case "REQUEST_RETURN": {
      if (!state.lastOrder) return state;
      const updated = {
        ...state.lastOrder,
        status: "Devolución Solicitada" as OrderStatus,
      };
      const s2 = {
        ...state,
        lastOrder: updated,
        toast: "Devolución solicitada 📦",
      };
      return addTimeline(
        s2,
        "Devolución solicitada",
        "Solicitud registrada y en validación.",
      );
    }

    case "APPROVE_RETURN": {
      if (!state.lastOrder) return state;
      const updated = {
        ...state.lastOrder,
        status: "Devolución Aprobada" as OrderStatus,
      };
      const s2 = {
        ...state,
        lastOrder: updated,
        toast: "Devolución aprobada ✅",
      };
      return addTimeline(
        s2,
        "Devolución aprobada",
        "Validación completada y autorizada.",
      );
    }

    case "REFUND": {
      if (!state.lastOrder) return state;
      const updated = {
        ...state.lastOrder,
        status: "Reembolsado" as OrderStatus,
      };
      const s2 = {
        ...state,
        lastOrder: updated,
        toast: "Reembolso procesado 💸",
      };
      return addTimeline(
        s2,
        "Reembolso",
        "Reembolso o cambio gestionado según política.",
      );
    }

    default:
      return state;
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
