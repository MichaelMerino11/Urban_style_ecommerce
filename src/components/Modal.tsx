export default function Modal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!open) return null;

  return (
    <div className="backdrop" onMouseDown={onClose}>
      <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modalHeader">
          <div style={{ fontWeight: 950 }}>{title}</div>
          <button className="btn" onClick={onClose}>
            Cerrar
          </button>
        </div>
        <div className="modalBody">{children}</div>
      </div>
    </div>
  );
}
