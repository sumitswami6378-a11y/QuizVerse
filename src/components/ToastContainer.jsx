export default function ToastContainer({ toasts }) {
  return (
    <div className="toast-container" aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast${toast.variant !== "default" ? ` toast-${toast.variant}` : ""}`}
          role="status"
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
}
