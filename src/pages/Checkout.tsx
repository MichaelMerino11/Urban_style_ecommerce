import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Stepper from "../components/Stepper";
import Modal from "../components/Modal";
import { useStore } from "../state/StoreContext";
import type {
  Order,
  PaymentMethod,
  ShippingMethod,
  OrderStatus,
} from "../state/types";

function money(n: number) {
  return `$${n.toFixed(2)}`;
}

function genOrderId() {
  return `#${Math.floor(100000 + Math.random() * 900000)}`;
}

function genTracking(prefix = "US") {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let s = `${prefix}-`;
  for (let i = 0; i < 10; i++)
    s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

function nowISO() {
  return new Date().toISOString();
}

// ===== Assets (logos / qr / motorizado) =====
const visaLogo = new URL("../assets/visa.png", import.meta.url).toString();
const mcLogo = new URL("../assets/mastercard.png", import.meta.url).toString();
const discoverLogo = new URL(
  "../assets/Discover-logo.png",
  import.meta.url,
).toString();
const dinersLogo = new URL(
  "../assets/Diners_Club_Logo3.png",
  import.meta.url,
).toString();
const motoImg = new URL("../assets/motorizado.png", import.meta.url).toString();
const qrImg = new URL("../assets/qr_demo.png", import.meta.url).toString();

type CardBrand = "Visa" | "Mastercard" | "Discover" | "Diners";
type CourierCompany =
  | "Servientrega"
  | "TramacoExpress"
  | "LAAR Courier"
  | "DHL"
  | "FedEx";
type Bank = "Banco Pichincha" | "Banco Guayaquil" | "Produbanco";

function brandLogo(b: CardBrand) {
  if (b === "Visa") return visaLogo;
  if (b === "Mastercard") return mcLogo;
  if (b === "Discover") return discoverLogo;
  return dinersLogo;
}

function randomFrom<T>(arr: T[]) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function genDriver() {
  const names = [
    "Carlos",
    "Kevin",
    "Jorge",
    "Luis",
    "Matías",
    "Andrés",
    "Bryan",
    "David",
  ];
  const last = [
    "Pérez",
    "Vera",
    "Mendoza",
    "Chávez",
    "Sánchez",
    "Cabrera",
    "Muñoz",
    "Torres",
  ];
  const moto = ["Yamaha", "Honda", "Suzuki", "TVS", "KTM"];
  const plates = ["PAA", "PBC", "PCQ", "PBX", "PBH", "PBT"];
  const name = `${randomFrom(names)} ${randomFrom(last)}`;
  const plate = `${randomFrom(plates)}-${Math.floor(100 + Math.random() * 900)}`;
  const phone = `09${Math.floor(10000000 + Math.random() * 89999999)}`;
  const vehicle = `${randomFrom(moto)} ${Math.floor(125 + Math.random() * 200)}cc`;
  return { name, plate, phone, vehicle };
}

export default function Checkout() {
  const { state, dispatch } = useStore();
  const nav = useNavigate();

  const [payment, setPayment] = useState<PaymentMethod>("Tarjeta");
  const [shipping, setShipping] = useState<ShippingMethod>("Courier");
  const [openConfirm, setOpenConfirm] = useState(false);

  // ===== Datos del cliente =====
  const [name, setName] = useState("Ayleen Torres");
  const [email, setEmail] = useState("ayleen.torres@gmail.com");
  const [phone, setPhone] = useState("0999999999");
  const [city, setCity] = useState("Quito");
  const [address, setAddress] = useState(
    "Av. Ejemplo y Calle Demo, Sector Centro",
  );

  // ===== Tarjeta =====
  const [cardBrand, setCardBrand] = useState<CardBrand>("Visa");
  const [cardName, setCardName] = useState("AYLEEN TORRES");
  const [cardNumber, setCardNumber] = useState("4111 1111 1111 1112");
  const [cardExp, setCardExp] = useState("12/28");
  const [cardCvv, setCardCvv] = useState("123");
  const [datafastOnDelivery, setDatafastOnDelivery] = useState(false);
  const [cardAuthorized, setCardAuthorized] = useState(false);

  // ===== Transferencia =====
  const [bank, setBank] = useState<Bank>("Banco Pichincha");
  const [transferRef, setTransferRef] = useState(
    `TRF-${Math.floor(100000 + Math.random() * 900000)}`,
  );
  const [transferProofUploaded, setTransferProofUploaded] = useState(false);

  // ===== Pasarela =====
  const [qrConfirmed, setQrConfirmed] = useState(false);

  // ===== Envío Courier =====
  const [courierCompany, setCourierCompany] =
    useState<CourierCompany>("Servientrega");
  const [guideGenerated, setGuideGenerated] = useState(false);
  const [guideNumber, setGuideNumber] = useState<string>("");

  // ===== Envío Regular/Express =====
  const [driverAssigned, setDriverAssigned] = useState(false);
  const [driver, setDriver] = useState<{
    name: string;
    plate: string;
    phone: string;
    vehicle: string;
  } | null>(null);
  const [eta, setEta] = useState<string>("");

  // Reset “sub-procesos” cuando cambias método
  useEffect(() => {
    setCardAuthorized(false);
    setDatafastOnDelivery(false);
  }, [payment]);

  useEffect(() => {
    setGuideGenerated(false);
    setGuideNumber("");
    setDriverAssigned(false);
    setDriver(null);
    setEta("");
  }, [shipping]);

  const subtotal = useMemo(
    () => state.cart.reduce((a, c) => a + c.qty * c.product.price, 0),
    [state.cart],
  );

  const shippingCost = useMemo(() => {
    if (state.cart.length === 0) return 0;
    if (shipping === "Courier") return 4.5;
    if (shipping === "Delivery Regular") return 2.5;
    return 5.0;
  }, [shipping, state.cart.length]);

  const total = subtotal + shippingCost;

  // ===== Validaciones “funcionales” =====
  const customerOk =
    name.trim().length >= 3 &&
    email.trim().includes("@") &&
    phone.trim().length >= 7 &&
    city.trim().length >= 2 &&
    address.trim().length >= 6;

  const paymentOk = useMemo(() => {
    if (payment === "Tarjeta") {
      // Si es Datafast al entregar: permitido aunque no esté autorizada (queda pendiente)
      if (datafastOnDelivery) return true;

      // Pago online con tarjeta: exige autorización
      return cardAuthorized;
    }
    if (payment === "Transferencia") {
      // Exige comprobante subido
      return transferProofUploaded;
    }
    // Pasarela: exige confirmación QR
    return qrConfirmed;
  }, [
    payment,
    datafastOnDelivery,
    cardAuthorized,
    transferProofUploaded,
    qrConfirmed,
  ]);

  const shippingOk = useMemo(() => {
    if (shipping === "Courier") return guideGenerated;
    // Regular y Express: requiere asignar motorizado
    return driverAssigned;
  }, [shipping, guideGenerated, driverAssigned]);

  const canConfirm =
    state.cart.length > 0 && customerOk && paymentOk && shippingOk;

  // ===== Acciones: Pago =====
  function normalizeDigits(s: string) {
    return (s || "").replace(/\D/g, "");
  }

  function authorizeCard() {
    // “Simulación” simple: último dígito par => aprobado
    const digits = normalizeDigits(cardNumber);
    if (digits.length < 12) {
      dispatch({ type: "TOAST", payload: "Número de tarjeta inválido." });
      setCardAuthorized(false);
      return;
    }
    const last = parseInt(digits[digits.length - 1], 10);
    const ok = !Number.isNaN(last) && last % 2 === 0;

    if (ok) {
      setCardAuthorized(true);
      dispatch({ type: "TOAST", payload: "Pago con tarjeta aprobado ✅" });
    } else {
      setCardAuthorized(false);
      dispatch({ type: "TOAST", payload: "Pago rechazado ❌ (simulación)" });
    }
  }

  function uploadTransferProof() {
    // Simula “subir archivo”
    setTransferProofUploaded(true);
    dispatch({ type: "TOAST", payload: "Comprobante subido ✅" });
  }

  function confirmQrPayment() {
    setQrConfirmed(true);
    dispatch({ type: "TOAST", payload: "Pago confirmado ✅" });
  }

  // ===== Acciones: Envío =====
  function generateGuide() {
    const g = genTracking("GUIA");
    setGuideNumber(g);
    setGuideGenerated(true);
    dispatch({ type: "TOAST", payload: `Guía generada ✅ (${g})` });
  }

  function assignDriver(kind: "regular" | "express") {
    const d = genDriver();
    setDriver(d);
    setDriverAssigned(true);

    if (kind === "regular") {
      setEta("Entrega estimada: 24 horas");
      dispatch({ type: "TOAST", payload: "Pedido asignado a motorizado ✅" });
    } else {
      setEta("Entrega estimada: 2 a 4 horas");
      dispatch({ type: "TOAST", payload: "Pedido EXPRESS asignado ✅" });
    }
  }

  function paymentTitleDetail() {
    if (payment === "Tarjeta") {
      if (datafastOnDelivery) {
        return {
          title: "Tarjeta con Datafast (cobro al entregar)",
          detail:
            "El repartidor llevará un Datafast para cobrar con tarjeta en el punto de entrega. El pedido queda pendiente hasta confirmar el cobro.",
        };
      }
      return {
        title: "Pago con tarjeta (online)",
        detail:
          "Autorización inmediata a través de un procesador de pagos. El sistema valida y confirma el pago.",
      };
    }

    if (payment === "Transferencia") {
      return {
        title: "Transferencia bancaria",
        detail:
          "El cliente realiza la transferencia a una cuenta bancaria y sube el comprobante. El pedido queda en verificación hasta validar el pago.",
      };
    }

    return {
      title: "Pasarela de pagos (QR)",
      detail:
        "Pago digital mediante app (PayPhone / PayPal). El cliente escanea el QR, confirma el pago y el sistema valida automáticamente.",
    };
  }

  function shippingTitleDetail() {
    if (shipping === "Courier") {
      return {
        title: "Courier",
        detail:
          "Se genera una guía con número de rastreo y se entrega al transportista. El cliente puede seguir el pedido por Tracking.",
      };
    }
    if (shipping === "Delivery Regular") {
      return {
        title: "Delivery regular",
        detail:
          "Entrega local estándar. Se asigna un motorizado y se notifica que el pedido fue asignado a un repartidor.",
      };
    }
    return {
      title: "Delivery express",
      detail:
        "Entrega local prioritaria. Se asigna un motorizado con alta prioridad y tiempos de entrega breves.",
    };
  }

  const paymentDetail = useMemo(paymentTitleDetail, [
    payment,
    datafastOnDelivery,
  ]);
  const shippingDetail = useMemo(shippingTitleDetail, [shipping]);

  // ===== Construcción de orden =====
  function buildOrder(): Order {
    const orderId = genOrderId();

    // trackingCode: si courier, usamos guía; si delivery, usamos código estándar
    const trackingCode =
      shipping === "Courier" && guideGenerated && guideNumber
        ? guideNumber
        : genTracking("TRACK");

    // Estado inicial según método:
    // - Tarjeta online: aprobado (si autorizado)
    // - Tarjeta datafast: pendiente
    // - Transferencia: pendiente (y luego auto-aprueba en 2s)
    // - Pasarela: aprobado (si confirmado)
    let initialStatus: OrderStatus = "Pago Pendiente";
    if (payment === "Tarjeta" && !datafastOnDelivery)
      initialStatus = "Pago Aprobado";
    if (payment === "Tarjeta" && datafastOnDelivery)
      initialStatus = "Pago Pendiente";
    if (payment === "Transferencia") initialStatus = "Pago Pendiente";
    if (payment === "Pasarela") initialStatus = "Pago Aprobado";

    const timeline: Order["timeline"] = [
      {
        atISO: nowISO(),
        label: "Orden creada",
        detail: `Orden ${orderId} registrada.`,
      },

      // Pago
      {
        atISO: nowISO(),
        label: `Pago: ${payment}`,
        detail:
          payment === "Tarjeta"
            ? datafastOnDelivery
              ? `Cobro con Datafast en entrega. Marca: ${cardBrand}.`
              : `Tarjeta ${cardBrand} autorizada correctamente.`
            : payment === "Transferencia"
              ? `Banco: ${bank} • Ref: ${transferRef} • Comprobante recibido.`
              : `Pago por QR confirmado (PayPhone/PayPal).`,
      },

      // Envío
      {
        atISO: nowISO(),
        label: `Envío: ${shipping}`,
        detail:
          shipping === "Courier"
            ? `Transportista: ${courierCompany} • Guía: ${trackingCode}.`
            : shipping === "Delivery Regular"
              ? `Motorizado asignado: ${driver?.name ?? "N/D"} • Placa: ${driver?.plate ?? "N/D"} • ${eta || "ETA por definir"}.`
              : `EXPRESS • Motorizado: ${driver?.name ?? "N/D"} • Placa: ${driver?.plate ?? "N/D"} • ${eta || "ETA por definir"}.`,
      },

      // Estado inicial
      {
        atISO: nowISO(),
        label: `Estado: ${initialStatus}`,
        detail:
          initialStatus === "Pago Pendiente"
            ? "Pendiente de verificación/confirmación del pago."
            : "Pago confirmado correctamente.",
      },
    ];

    return {
      id: orderId,
      createdAtISO: nowISO(),
      customer: {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        city: city.trim(),
      },
      paymentMethod: payment,
      shippingMethod: shipping,
      subtotal,
      shippingCost,
      total,
      trackingCode,
      status: initialStatus,
      timeline,
    };
  }

  function onCreateOrder() {
    if (!canConfirm) {
      dispatch({
        type: "TOAST",
        payload: "Completa el pago, el envío y los datos del cliente.",
      });
      return;
    }

    const order = buildOrder();
    dispatch({ type: "SET_ORDER", payload: order });
    dispatch({ type: "CLEAR_CART" });
    dispatch({ type: "TOAST", payload: "Pedido generado ✅" });
    setOpenConfirm(false);
    nav("/tracking");

    // ✅ Regla pedida: Transferencia pasa de Pendiente a Aprobado en 2s (simulación)
    if (payment === "Transferencia") {
      setTimeout(() => {
        dispatch({ type: "ADVANCE_STATUS" }); // Pago Pendiente -> Pago Aprobado
        dispatch({ type: "TOAST", payload: "Pago verificado ✅" });
      }, 2000);
    }
  }

  return (
    <div className="grid" style={{ gap: 16 }}>
      <Stepper current={2} />

      <div className="card" style={{ padding: 16 }}>
        <div
          className="row"
          style={{ alignItems: "center", justifyContent: "space-between" }}
        >
          <div>
            <div className="h2" style={{ fontWeight: 950 }}>
              Checkout
            </div>
            <div className="p">Datos del cliente, método de pago y envío.</div>
          </div>
          <Link className="btn" to="/carrito">
            ← Volver
          </Link>
        </div>

        <hr className="sep" />

        {state.cart.length === 0 ? (
          <div style={{ color: "var(--muted)" }}>
            No hay productos en el carrito.{" "}
            <Link to="/catalogo" style={{ textDecoration: "underline" }}>
              Ir al catálogo
            </Link>
          </div>
        ) : (
          <div
            className="grid"
            style={{ gridTemplateColumns: "1.1fr 0.9fr", gap: 16 }}
          >
            {/* LEFT */}
            <div className="card" style={{ padding: 14, boxShadow: "none" }}>
              <div style={{ fontWeight: 950, fontSize: 16 }}>
                Datos del cliente
              </div>

              <div
                className="grid"
                style={{
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                  marginTop: 12,
                }}
              >
                <label>
                  <div style={{ fontWeight: 900, marginBottom: 6 }}>Nombre</div>
                  <input
                    className="input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </label>

                <label>
                  <div style={{ fontWeight: 900, marginBottom: 6 }}>
                    Celular
                  </div>
                  <input
                    className="input"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </label>

                <label>
                  <div style={{ fontWeight: 900, marginBottom: 6 }}>Correo</div>
                  <input
                    className="input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </label>

                <label>
                  <div style={{ fontWeight: 900, marginBottom: 6 }}>Ciudad</div>
                  <input
                    className="input"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </label>

                <label style={{ gridColumn: "1 / -1" }}>
                  <div style={{ fontWeight: 900, marginBottom: 6 }}>
                    Dirección
                  </div>
                  <input
                    className="input"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </label>
              </div>

              <hr className="sep" />

              {/* ===== Pago ===== */}
              <div style={{ fontWeight: 950, fontSize: 16 }}>
                Método de pago
              </div>

              <div className="row" style={{ marginTop: 10, gap: 10 }}>
                <button
                  className={`btn ${payment === "Tarjeta" ? "btnPrimary" : ""}`}
                  onClick={() => setPayment("Tarjeta")}
                >
                  💳 Tarjeta
                </button>
                <button
                  className={`btn ${payment === "Transferencia" ? "btnPrimary" : ""}`}
                  onClick={() => setPayment("Transferencia")}
                >
                  🏦 Transferencia
                </button>
                <button
                  className={`btn ${payment === "Pasarela" ? "btnPrimary" : ""}`}
                  onClick={() => setPayment("Pasarela")}
                >
                  🔐 Pasarela
                </button>
              </div>

              <div
                className="card"
                style={{ padding: 12, marginTop: 12, boxShadow: "none" }}
              >
                <div style={{ fontWeight: 900 }}>{paymentDetail.title}</div>
                <div
                  style={{
                    color: "var(--muted)",
                    marginTop: 6,
                    lineHeight: 1.5,
                  }}
                >
                  {paymentDetail.detail}
                </div>

                {/* ==== TARJETA ==== */}
                {payment === "Tarjeta" && (
                  <>
                    <hr className="sep" />

                    <label
                      style={{ display: "flex", gap: 10, alignItems: "center" }}
                    >
                      <input
                        type="checkbox"
                        checked={datafastOnDelivery}
                        onChange={(e) => {
                          setDatafastOnDelivery(e.target.checked);
                          setCardAuthorized(false);
                        }}
                      />
                      <div style={{ fontWeight: 900 }}>
                        Cobro con{" "}
                        <span className="badge" style={{ fontWeight: 900 }}>
                          Datafast
                        </span>{" "}
                        al entregar (presencial)
                      </div>
                    </label>

                    <div style={{ marginTop: 12, display: "grid", gap: 10 }}>
                      <div style={{ fontWeight: 900 }}>Tipo de tarjeta</div>

                      <div className="row" style={{ gap: 10 }}>
                        {(
                          [
                            "Visa",
                            "Mastercard",
                            "Discover",
                            "Diners",
                          ] as CardBrand[]
                        ).map((b) => (
                          <button
                            key={b}
                            className="btn"
                            onClick={() => setCardBrand(b)}
                            style={{
                              borderColor:
                                cardBrand === b
                                  ? "rgba(255,92,168,0.55)"
                                  : "var(--border)",
                              display: "flex",
                              gap: 10,
                              alignItems: "center",
                              padding: "10px 12px",
                            }}
                            type="button"
                          >
                            <img
                              src={brandLogo(b)}
                              alt={b}
                              style={{
                                width: 34,
                                height: 22,
                                objectFit: "contain",
                              }}
                            />
                            <span style={{ fontWeight: 900 }}>{b}</span>
                          </button>
                        ))}
                      </div>

                      {!datafastOnDelivery && (
                        <>
                          <div
                            className="grid"
                            style={{ gridTemplateColumns: "1fr 1fr", gap: 12 }}
                          >
                            <label>
                              <div style={{ fontWeight: 900, marginBottom: 6 }}>
                                Titular
                              </div>
                              <input
                                className="input"
                                value={cardName}
                                onChange={(e) => setCardName(e.target.value)}
                              />
                            </label>

                            <label>
                              <div style={{ fontWeight: 900, marginBottom: 6 }}>
                                Número
                              </div>
                              <input
                                className="input"
                                value={cardNumber}
                                onChange={(e) => setCardNumber(e.target.value)}
                              />
                            </label>

                            <label>
                              <div style={{ fontWeight: 900, marginBottom: 6 }}>
                                Exp (MM/AA)
                              </div>
                              <input
                                className="input"
                                value={cardExp}
                                onChange={(e) => setCardExp(e.target.value)}
                              />
                            </label>

                            <label>
                              <div style={{ fontWeight: 900, marginBottom: 6 }}>
                                CVV
                              </div>
                              <input
                                className="input"
                                value={cardCvv}
                                onChange={(e) => setCardCvv(e.target.value)}
                              />
                            </label>
                          </div>

                          <div
                            className="row"
                            style={{
                              marginTop: 10,
                              justifyContent: "space-between",
                              alignItems: "center",
                            }}
                          >
                            <button
                              className="btn btnPrimary"
                              type="button"
                              onClick={authorizeCard}
                            >
                              Autorizar pago
                            </button>
                            <span className="badge" style={{ fontWeight: 900 }}>
                              Estado:{" "}
                              {cardAuthorized ? "Aprobado ✅" : "No autorizado"}
                            </span>
                          </div>
                        </>
                      )}

                      {datafastOnDelivery && (
                        <div className="badge" style={{ fontWeight: 900 }}>
                          Pago quedará <b>Pendiente</b> hasta el cobro en
                          entrega.
                        </div>
                      )}
                    </div>
                  </>
                )}

                {/* ==== TRANSFERENCIA ==== */}
                {payment === "Transferencia" && (
                  <>
                    <hr className="sep" />

                    <div
                      className="grid"
                      style={{ gridTemplateColumns: "1fr 1fr", gap: 12 }}
                    >
                      <label>
                        <div style={{ fontWeight: 900, marginBottom: 6 }}>
                          Banco
                        </div>
                        <select
                          className="input"
                          value={bank}
                          onChange={(e) => setBank(e.target.value as Bank)}
                        >
                          <option>Banco Pichincha</option>
                          <option>Banco Guayaquil</option>
                          <option>Produbanco</option>
                        </select>
                      </label>

                      <label>
                        <div style={{ fontWeight: 900, marginBottom: 6 }}>
                          Referencia
                        </div>
                        <input
                          className="input"
                          value={transferRef}
                          onChange={(e) => setTransferRef(e.target.value)}
                        />
                      </label>
                    </div>

                    <div
                      className="card"
                      style={{ padding: 12, marginTop: 12, boxShadow: "none" }}
                    >
                      <div style={{ fontWeight: 950 }}>Cuentas (simuladas)</div>
                      <div
                        style={{
                          color: "var(--muted)",
                          marginTop: 6,
                          lineHeight: 1.5,
                        }}
                      >
                        <b>{bank}:</b>{" "}
                        {bank === "Banco Pichincha"
                          ? "CTA 2100456789 • Urban Style EC • RUC 1799999999001"
                          : bank === "Banco Guayaquil"
                            ? "CTA 0012345678 • Urban Style EC • RUC 1799999999001"
                            : "CTA 9876543210 • Urban Style EC • RUC 1799999999001"}
                        <br />
                        <span style={{ fontSize: 12 }}>
                          (El cliente transfiere el total y sube el comprobante)
                        </span>
                      </div>
                    </div>

                    <div
                      className="row"
                      style={{
                        marginTop: 12,
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <button
                        className="btn btnPrimary"
                        type="button"
                        onClick={uploadTransferProof}
                      >
                        Subir comprobante
                      </button>
                      <span className="badge" style={{ fontWeight: 900 }}>
                        {transferProofUploaded
                          ? "Comprobante cargado ✅"
                          : "Comprobante pendiente"}
                      </span>
                    </div>
                  </>
                )}

                {/* ==== PASARELA ==== */}
                {payment === "Pasarela" && (
                  <>
                    <hr className="sep" />

                    <div
                      className="row"
                      style={{
                        alignItems: "center",
                        gap: 14,
                        flexWrap: "wrap",
                      }}
                    >
                      <div
                        className="card"
                        style={{
                          padding: 10,
                          boxShadow: "none",
                          width: 210,
                        }}
                      >
                        <img
                          src={qrImg}
                          alt="QR demo"
                          style={{
                            width: "100%",
                            height: 200,
                            objectFit: "contain",
                            borderRadius: 12,
                            border: "1px solid var(--border)",
                            background: "rgba(255,255,255,0.7)",
                          }}
                        />
                      </div>

                      <div style={{ flex: "1 1 260px" }}>
                        <div style={{ fontWeight: 950, fontSize: 14 }}>
                          Escanea el código QR
                        </div>
                        <div
                          style={{
                            color: "var(--muted)",
                            marginTop: 6,
                            lineHeight: 1.5,
                          }}
                        >
                          Abre <b>PayPhone</b> o <b>PayPal</b>, escanea el QR y
                          confirma el pago.
                        </div>

                        <div
                          className="row"
                          style={{
                            marginTop: 12,
                            alignItems: "center",
                            justifyContent: "space-between",
                          }}
                        >
                          <button
                            className="btn btnPrimary"
                            type="button"
                            onClick={confirmQrPayment}
                          >
                            Confirmar pago
                          </button>
                          <span className="badge" style={{ fontWeight: 900 }}>
                            {qrConfirmed ? "Pago confirmado ✅" : "Pendiente"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>

              <hr className="sep" />

              {/* ===== Envío ===== */}
              <div style={{ fontWeight: 950, fontSize: 16 }}>
                Método de envío
              </div>

              <div className="row" style={{ marginTop: 10, gap: 10 }}>
                <button
                  className={`btn ${shipping === "Courier" ? "btnPrimary" : ""}`}
                  onClick={() => setShipping("Courier")}
                >
                  🚚 Courier
                </button>
                <button
                  className={`btn ${shipping === "Delivery Regular" ? "btnPrimary" : ""}`}
                  onClick={() => setShipping("Delivery Regular")}
                >
                  🛵 Regular
                </button>
                <button
                  className={`btn ${shipping === "Delivery Express" ? "btnPrimary" : ""}`}
                  onClick={() => setShipping("Delivery Express")}
                >
                  ⚡ Express
                </button>
              </div>

              <div
                className="card"
                style={{ padding: 12, marginTop: 12, boxShadow: "none" }}
              >
                <div style={{ fontWeight: 900 }}>{shippingDetail.title}</div>
                <div
                  style={{
                    color: "var(--muted)",
                    marginTop: 6,
                    lineHeight: 1.5,
                  }}
                >
                  {shippingDetail.detail}
                </div>

                {/* ==== COURIER ==== */}
                {shipping === "Courier" && (
                  <>
                    <hr className="sep" />

                    <div
                      className="grid"
                      style={{ gridTemplateColumns: "1fr 1fr", gap: 12 }}
                    >
                      <label>
                        <div style={{ fontWeight: 900, marginBottom: 6 }}>
                          Empresa
                        </div>
                        <select
                          className="input"
                          value={courierCompany}
                          onChange={(e) =>
                            setCourierCompany(e.target.value as CourierCompany)
                          }
                        >
                          <option>Servientrega</option>
                          <option>TramacoExpress</option>
                          <option>LAAR Courier</option>
                          <option>DHL</option>
                          <option>FedEx</option>
                        </select>
                      </label>

                      <label>
                        <div style={{ fontWeight: 900, marginBottom: 6 }}>
                          Guía
                        </div>
                        <input
                          className="input"
                          value={guideNumber}
                          readOnly
                          placeholder="Genera una guía..."
                        />
                      </label>
                    </div>

                    <div
                      className="row"
                      style={{
                        marginTop: 12,
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <button
                        className="btn btnPrimary"
                        type="button"
                        onClick={generateGuide}
                      >
                        Generar guía
                      </button>
                      <span className="badge" style={{ fontWeight: 900 }}>
                        {guideGenerated ? "Guía lista ✅" : "Guía pendiente"}
                      </span>
                    </div>
                  </>
                )}

                {/* ==== REGULAR / EXPRESS ==== */}
                {(shipping === "Delivery Regular" ||
                  shipping === "Delivery Express") && (
                  <>
                    <hr className="sep" />

                    <div
                      className="row"
                      style={{
                        alignItems: "center",
                        gap: 14,
                        flexWrap: "wrap",
                      }}
                    >
                      {/* Imagen SOLO cuando ya está asignado */}
                      {driverAssigned && driver ? (
                        <div
                          className="card"
                          style={{
                            padding: 10,
                            boxShadow: "none",
                            width: 240,
                          }}
                        >
                          <img
                            src={motoImg}
                            alt="Motorizado"
                            style={{
                              width: "100%",
                              height: 180,
                              objectFit: "cover",
                              borderRadius: 12,
                              border: "1px solid var(--border)",
                              background: "rgba(255,255,255,0.7)",
                            }}
                          />
                        </div>
                      ) : (
                        <div
                          className="card"
                          style={{
                            padding: 12,
                            boxShadow: "none",
                            width: 240,
                            height: 180,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "var(--muted)",
                            borderStyle: "dashed",
                          }}
                        >
                          Sin motorizado asignado
                        </div>
                      )}

                      <div style={{ flex: "1 1 260px" }}>
                        <div style={{ fontWeight: 950, fontSize: 14 }}>
                          {shipping === "Delivery Express"
                            ? "Asignación EXPRESS (alta prioridad)"
                            : "Asignación de motorizado"}
                        </div>

                        <div
                          style={{
                            color: "var(--muted)",
                            marginTop: 6,
                            lineHeight: 1.5,
                          }}
                        >
                          {driverAssigned && driver ? (
                            <>
                              <div>
                                <b>Repartidor:</b> {driver.name}
                              </div>
                              <div>
                                <b>Moto:</b> {driver.vehicle}
                              </div>
                              <div>
                                <b>Placa:</b> {driver.plate}
                              </div>
                              <div>
                                <b>Contacto:</b> {driver.phone}
                              </div>
                              <div style={{ marginTop: 6 }} className="badge">
                                {eta}
                              </div>
                            </>
                          ) : (
                            "No hay repartidor asignado todavía."
                          )}
                        </div>

                        <div
                          className="row"
                          style={{
                            marginTop: 12,
                            justifyContent: "space-between",
                            alignItems: "center",
                          }}
                        >
                          {shipping === "Delivery Express" ? (
                            <button
                              className="btn btnPrimary"
                              type="button"
                              onClick={() => assignDriver("express")}
                            >
                              Asignar motorizado express
                            </button>
                          ) : (
                            <button
                              className="btn btnPrimary"
                              type="button"
                              onClick={() => assignDriver("regular")}
                            >
                              Asignar motorizado
                            </button>
                          )}

                          <span className="badge" style={{ fontWeight: 900 }}>
                            {driverAssigned ? "Asignado ✅" : "Pendiente"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* RIGHT */}
            <div className="card" style={{ padding: 14, boxShadow: "none" }}>
              <div style={{ fontWeight: 950 }}>Resumen</div>

              <hr className="sep" />

              <div className="grid" style={{ gap: 10 }}>
                {state.cart.map((c) => (
                  <div
                    key={`${c.product.id}-${c.size}`}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 10,
                      color: "var(--muted)",
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 900, color: "#111" }}>
                        {c.product.name}
                      </div>
                      <div style={{ fontSize: 12 }}>
                        {c.qty} × {money(c.product.price)} • Talla {c.size}
                      </div>
                    </div>
                    <div style={{ fontWeight: 950, color: "#111" }}>
                      {money(c.qty * c.product.price)}
                    </div>
                  </div>
                ))}
              </div>

              <hr className="sep" />

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  color: "var(--muted)",
                }}
              >
                <div>Subtotal</div>
                <div style={{ fontWeight: 950, color: "#111" }}>
                  {money(subtotal)}
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  color: "var(--muted)",
                  marginTop: 8,
                }}
              >
                <div>Envío</div>
                <div style={{ fontWeight: 950, color: "#111" }}>
                  {money(shippingCost)}
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: 12,
                }}
              >
                <div style={{ fontWeight: 950, fontSize: 18 }}>Total</div>
                <div style={{ fontWeight: 950, fontSize: 18 }}>
                  {money(total)}
                </div>
              </div>

              <hr className="sep" />

              <button
                className="btn btnPrimary"
                onClick={() => setOpenConfirm(true)}
                disabled={!canConfirm}
                title={
                  !canConfirm
                    ? "Completa: datos del cliente, pago y envío."
                    : "Confirmar pedido"
                }
                style={{
                  opacity: canConfirm ? 1 : 0.6,
                  cursor: canConfirm ? "pointer" : "not-allowed",
                }}
              >
                Confirmar pedido →
              </button>

              <div
                style={{
                  marginTop: 10,
                  fontSize: 12,
                  color: "var(--muted)",
                  lineHeight: 1.5,
                }}
              >
                Para confirmar: el pago debe estar listo (o comprobante/QR), y
                el envío debe generar guía o asignar motorizado.
              </div>
            </div>
          </div>
        )}
      </div>

      <Modal
        open={openConfirm}
        title="Confirmación de pedido"
        onClose={() => setOpenConfirm(false)}
      >
        <div style={{ color: "var(--muted)", lineHeight: 1.7 }}>
          <div>
            <b>Cliente:</b> {name}
          </div>
          <div>
            <b>Pago:</b> {payment}
            {payment === "Tarjeta" && (
              <>
                {" "}
                • <b>{cardBrand}</b>{" "}
                {datafastOnDelivery ? (
                  <span className="badge">Datafast en entrega</span>
                ) : cardAuthorized ? (
                  <span className="badge">Autorizado</span>
                ) : null}
              </>
            )}
          </div>
          <div>
            <b>Envío:</b> {shipping}
            {shipping === "Courier" && guideGenerated && guideNumber && (
              <>
                {" "}
                • <span className="badge">Guía {guideNumber}</span>
              </>
            )}
            {(shipping === "Delivery Regular" ||
              shipping === "Delivery Express") &&
              driverAssigned &&
              driver && (
                <>
                  {" "}
                  • <span className="badge">{driver.name}</span>
                </>
              )}
          </div>
          <div>
            <b>Total:</b> {money(total)}
          </div>
        </div>

        <div
          className="row"
          style={{ justifyContent: "flex-end", marginTop: 14 }}
        >
          <button className="btn" onClick={() => setOpenConfirm(false)}>
            Cancelar
          </button>
          <button className="btn btnPrimary" onClick={onCreateOrder}>
            Crear pedido
          </button>
        </div>
      </Modal>
    </div>
  );
}
