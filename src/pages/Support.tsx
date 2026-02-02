import { useState } from "react";
import { Link } from "react-router-dom";
import Stepper from "../components/Stepper";
import Modal from "../components/Modal";
import { useStore } from "../state/StoreContext";

type TicketType = "Chat" | "Correo" | "Reclamo";

type Ticket = {
  id: string;
  createdAtISO: string;
  type: TicketType;
  subject: string;
  message: string;
  status: "Abierto" | "En Proceso" | "Resuelto";
};

function genTicketId() {
  return `TCK-${Math.floor(10000 + Math.random() * 90000)}`;
}

export default function Support() {
  const { state, dispatch } = useStore();
  const order = state.lastOrder;

  const [type, setType] = useState<TicketType>("Chat");
  const [subject, setSubject] = useState("Consulta de pedido");
  const [message, setMessage] = useState("Hola, necesito ayuda con mi pedido.");
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [open, setOpen] = useState(false);

  function createTicket() {
    if (!subject.trim() || !message.trim()) {
      dispatch({ type: "TOAST", payload: "Completa asunto y mensaje." });
      return;
    }
    const t: Ticket = {
      id: genTicketId(),
      createdAtISO: new Date().toISOString(),
      type,
      subject: subject.trim(),
      message: message.trim(),
      status: "Abierto",
    };
    setTickets((prev) => [t, ...prev]);
    setOpen(true);

    if (order) {
      dispatch({ type: "TOAST", payload: `Ticket creado: ${t.id}` });
    } else {
      dispatch({ type: "TOAST", payload: `Ticket creado: ${t.id}` });
    }
  }

  function resolveTicket(id: string) {
    setTickets((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: "Resuelto" } : t)),
    );
    dispatch({ type: "TOAST", payload: `Ticket resuelto: ${id}` });
  }

  return (
    <div className="grid" style={{ gap: 16 }}>
      <Stepper current={7} />

      <div className="card" style={{ padding: 16 }}>
        <div
          className="row"
          style={{ alignItems: "center", justifyContent: "space-between" }}
        >
          <div>
            <div className="h2" style={{ fontWeight: 950 }}>
              Soporte
            </div>
            <div className="p">Canales: chat, correo y reclamos.</div>
          </div>
          <div className="row">
            <Link className="btn" to="/tracking">
              Tracking
            </Link>
            <Link className="btn" to="/devoluciones">
              Devoluciones
            </Link>
          </div>
        </div>

        <hr className="sep" />

        <div
          className="grid"
          style={{ gridTemplateColumns: "1.05fr 0.95fr", gap: 16 }}
        >
          <div className="card" style={{ padding: 14, boxShadow: "none" }}>
            <div className="badge">Contexto</div>
            <div
              style={{ marginTop: 10, color: "var(--muted)", lineHeight: 1.6 }}
            >
              {order ? (
                <>
                  <b>Pedido:</b> {order.id} • <b>Estado:</b> {order.status} •{" "}
                  <b>Tracking:</b> {order.trackingCode}
                </>
              ) : (
                <>No existe un pedido registrado aún.</>
              )}
            </div>

            <hr className="sep" />

            <div style={{ fontWeight: 950 }}>Crear ticket</div>

            <div className="row" style={{ gap: 10, marginTop: 10 }}>
              <button
                className={`btn ${type === "Chat" ? "btnPrimary" : ""}`}
                onClick={() => setType("Chat")}
              >
                💬 Chat
              </button>
              <button
                className={`btn ${type === "Correo" ? "btnPrimary" : ""}`}
                onClick={() => setType("Correo")}
              >
                📧 Correo
              </button>
              <button
                className={`btn ${type === "Reclamo" ? "btnPrimary" : ""}`}
                onClick={() => setType("Reclamo")}
              >
                📢 Reclamo
              </button>
            </div>

            <div className="grid" style={{ gap: 10, marginTop: 12 }}>
              <label>
                <div style={{ fontWeight: 900, marginBottom: 6 }}>Asunto</div>
                <input
                  className="input"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </label>

              <label>
                <div style={{ fontWeight: 900, marginBottom: 6 }}>Mensaje</div>
                <textarea
                  className="input"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </label>

              <button className="btn btnPrimary" onClick={createTicket}>
                Crear ticket
              </button>
            </div>
          </div>

          <div className="card" style={{ padding: 14, boxShadow: "none" }}>
            <div style={{ fontWeight: 950 }}>Tickets</div>
            <div className="p">Historial de atención.</div>

            <hr className="sep" />

            {tickets.length === 0 ? (
              <div style={{ color: "var(--muted)" }}>Sin tickets.</div>
            ) : (
              <div className="grid" style={{ gap: 10 }}>
                {tickets.map((t) => (
                  <div
                    key={t.id}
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
                      <div>
                        <div className="badge">
                          {t.type} • {t.id}
                        </div>
                        <div style={{ marginTop: 8, fontWeight: 950 }}>
                          {t.subject}
                        </div>
                        <div
                          style={{
                            marginTop: 6,
                            color: "var(--muted)",
                            lineHeight: 1.5,
                          }}
                        >
                          {t.message}
                        </div>
                        <div
                          style={{
                            marginTop: 8,
                            fontSize: 12,
                            color: "var(--muted)",
                          }}
                        >
                          {new Date(t.createdAtISO).toLocaleString()}
                        </div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div
                          className="badge"
                          style={{ fontWeight: 950, color: "#111" }}
                        >
                          {t.status}
                        </div>
                        {t.status !== "Resuelto" && (
                          <button
                            className="btn"
                            style={{ marginTop: 10 }}
                            onClick={() => resolveTicket(t.id)}
                          >
                            Marcar resuelto
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal
        open={open}
        title="Ticket registrado"
        onClose={() => setOpen(false)}
      >
        <div style={{ color: "var(--muted)", lineHeight: 1.6 }}>
          Se registró el ticket correctamente y queda disponible para
          seguimiento interno.
        </div>
        <div
          className="row"
          style={{ justifyContent: "flex-end", marginTop: 14 }}
        >
          <button className="btn btnPrimary" onClick={() => setOpen(false)}>
            Aceptar
          </button>
        </div>
      </Modal>
    </div>
  );
}
