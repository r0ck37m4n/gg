import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Button } from './Primitives';
import { cn } from '../../lib/utils';

export const Toaster: React.FC = () => {
  const { toasts, dismissToast } = useStore();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 w-full max-w-sm pointer-events-none"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            'pointer-events-auto flex items-start gap-3 p-4 rounded-xl border shadow-lg bg-[#FFFFFF] dark:bg-[#171716] text-[#171717] dark:text-[#F5F5F4]',
            toast.variant === 'error'
              ? 'border-[#DC2626]/40'
              : toast.variant === 'success'
                ? 'border-[#16A34A]/40'
                : 'border-[#E5E5E5] dark:border-[#2E2E2B]'
          )}
        >
          {toast.variant === 'success' && (
            <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
          )}
          {toast.variant === 'error' && (
            <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
          )}
          {toast.variant === 'default' && (
            <Info className="w-4 h-4 text-[#737373] shrink-0 mt-0.5" />
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium">{toast.title}</p>
            {toast.description && (
              <p className="mt-0.5 text-xs text-[#737373] dark:text-[#A3A3A3]">{toast.description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="text-[#737373] hover:text-[#171717] dark:hover:text-[#F5F5F4] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};

export const EmptyState: React.FC<{
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, description, actionLabel, onAction }) => (
  <div className="flex flex-col items-center justify-center text-center py-16 px-6 rounded-xl border border-dashed border-[#E5E5E5] dark:border-[#2E2E2B] bg-[#F8F8F7]/60 dark:bg-[#171716]/50">
    <h3 className="text-base font-semibold text-[#171717] dark:text-[#F5F5F4]">{title}</h3>
    <p className="mt-1.5 text-sm text-[#737373] dark:text-[#A3A3A3] max-w-md">{description}</p>
    {actionLabel && onAction && (
      <Button variant="outline" size="sm" onClick={onAction} className="mt-5">
        {actionLabel}
      </Button>
    )}
  </div>
);

export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 4 }) => (
  <div className="space-y-3" aria-busy="true" aria-label="Loading records">
    {Array.from({ length: rows }).map((_, i) => (
      <div
        key={i}
        className="h-11 rounded-lg bg-[#F8F8F7] dark:bg-[#1F1F1D] border border-[#E5E5E5] dark:border-[#262624] animate-pulse"
      />
    ))}
  </div>
);
