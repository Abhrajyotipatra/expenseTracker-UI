import { createContext, useContext, useState } from "react";

const ToastContext = createContext();

// a small message at the bottom, with an optional Undo button
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);

  const close = () => setToast(null);

  const showToast = (text, onUndo) => {
    const id = Date.now();
    setToast({ id, text, onUndo });
    setTimeout(() => setToast((t) => (t && t.id === id ? null : t)), 6000);
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-[70] flex max-w-[calc(100%-48px)] -translate-x-1/2 items-center gap-3.5 rounded-xl border border-white/15 bg-[#1e293b] px-4 py-3 text-sm shadow-[0_8px_32px_rgba(0,0,0,0.5)]"
        >
          <span>{toast.text}</span>
          {toast.onUndo && (
            <button
              type="button"
              onClick={() => {
                toast.onUndo();
                close();
              }}
              className="cursor-pointer rounded-lg bg-brand px-3 py-1.5 text-[13px] font-semibold text-white"
            >
              Undo
            </button>
          )}
          <button type="button" aria-label="Dismiss" onClick={close} className="cursor-pointer text-lg leading-none text-sub">
            ×
          </button>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
