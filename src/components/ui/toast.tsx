"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

interface Toast {
  id: number;
  text: string;
  tone: "good" | "bad" | "badge";
}
type Push = (text: string, tone?: Toast["tone"]) => void;

const ToastContext = createContext<Push>(() => {});
export const useToast = () => useContext(ToastContext);

const TONE = { good: "bg-ink text-bg", bad: "bg-bad-soft text-bad border border-bad", badge: "bg-saffron text-[#2b1a00]" };
const LIFETIME = 5000;
let nextId = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback<Push>((text, tone = "good") => {
    const id = ++nextId;
    setToasts((all) => [...all, { id, text, tone }]);
    setTimeout(() => setToasts((all) => all.filter((t) => t.id !== id)), LIFETIME);
  }, []);
  return (
    <ToastContext value={push}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-4 top-20 z-50 flex flex-col items-center gap-2 lg:top-auto lg:bottom-6">
        {toasts.map((t) => (
          <div key={t.id} className={`rise max-w-md rounded-[10px] px-4 py-3 text-[15px] font-medium shadow-lg ${TONE[t.tone]}`}>
            {t.text}
          </div>
        ))}
      </div>
    </ToastContext>
  );
}
