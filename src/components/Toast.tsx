import { useEffect } from "react";
import { useStore } from "../state/StoreContext";

export default function Toast() {
  const { state, dispatch } = useStore();

  useEffect(() => {
    if (!state.toast) return;
    const t = setTimeout(
      () => dispatch({ type: "TOAST", payload: null }),
      2400,
    );
    return () => clearTimeout(t);
  }, [state.toast, dispatch]);

  if (!state.toast) return null;

  return (
    <div className="toastWrap">
      <div className="toast">
        <div style={{ fontWeight: 900 }}>Notificación</div>
        <div style={{ color: "var(--muted)", marginTop: 6 }}>{state.toast}</div>
      </div>
    </div>
  );
}
