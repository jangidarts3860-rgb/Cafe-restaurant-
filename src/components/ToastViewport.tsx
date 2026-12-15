import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useCafe } from '../context/CafeContext';

export function ToastViewport() {
  const { toasts, dismissToast } = useCafe();

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 top-16 z-50 flex w-[calc(100%-32px)] max-w-sm flex-col gap-2"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const Icon =
            toast.tone === 'success'
              ? CheckCircle2
              : toast.tone === 'warning'
                ? AlertCircle
                : Info;
          const iconColor =
            toast.tone === 'success'
              ? 'text-[#15803D]'
              : toast.tone === 'warning'
                ? 'text-[#B45309]'
                : 'text-[#D9531E]';

          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 450, damping: 30 }}
              role="status"
              className="pointer-events-auto flex items-center justify-between gap-3 rounded-xl border border-[#EFECE6] bg-[#FFFFFF] px-4 py-3 text-xs font-semibold text-[#1E1611] shadow-cafe-float"
            >
              <div className="flex items-center gap-2.5">
                <Icon className={`h-4 w-4 shrink-0 ${iconColor}`} />
                <span>{toast.message}</span>
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="rounded-md p-1 text-[#877367] hover:bg-[#F2ECE3] hover:text-[#1E1611] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
