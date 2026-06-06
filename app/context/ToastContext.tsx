"use client";

import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import { Check, X } from "lucide-react";

interface Toast {
  id: string;
  message: string;
  type: "success" | "error";
}

interface ToastContextType {
  addToast: (message: string, type?: "success" | "error") => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((message: string, type: "success" | "error" = "success") => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      {/* Toast Container */}
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`px-5 py-3 rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.12)] flex items-center gap-3 animate-in slide-in-from-top-4 fade-in duration-300 pointer-events-auto border ${
              toast.type === "success"
                ? "bg-slate-900 text-white border-slate-800"
                : "bg-red-900 text-white border-red-800"
            }`}
          >
            <div className={`rounded-full p-1 shadow-sm ${
              toast.type === "success"
                ? "bg-[#f15286]"
                : "bg-red-500"
            }`}>
              {toast.type === "success" ? (
                <Check size={14} strokeWidth={3} />
              ) : (
                <X size={14} strokeWidth={3} />
              )}
            </div>
            <p className="font-semibold text-sm tracking-wide">{toast.message}</p>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
