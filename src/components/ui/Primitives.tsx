import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'accent' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  children,
  ...props
}) => {
  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary:
      'bg-[#171717] text-white hover:bg-[#2E2E2E] dark:bg-[#F5F5F4] dark:text-[#171717] dark:hover:bg-[#E5E5E5]',
    accent: 'bg-[#FA6D45] text-white hover:bg-[#E85B33]',
    secondary:
      'bg-[#F8F8F7] text-[#171717] border border-[#E5E5E5] hover:bg-[#EFEFED] dark:bg-[#1F1F1D] dark:text-[#F5F5F4] dark:border-[#2E2E2B] dark:hover:bg-[#2A2A27]',
    outline:
      'bg-transparent text-[#171717] border border-[#E5E5E5] hover:bg-[#F8F8F7] dark:text-[#F5F5F4] dark:border-[#2E2E2B] dark:hover:bg-[#1F1F1D]',
    ghost:
      'bg-transparent text-[#737373] hover:text-[#171717] hover:bg-[#F8F8F7] dark:text-[#A3A3A3] dark:hover:text-[#F5F5F4] dark:hover:bg-[#1F1F1D]',
    danger: 'bg-[#DC2626] text-white hover:bg-[#B91C1C]',
  };

  const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'h-9 px-3.5 text-xs',
    md: 'h-10 px-5 text-sm',
    lg: 'h-11 px-6 text-sm',
  };

  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FA6D45] focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};

export const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = ({
  className,
  ...props
}) => (
  <input
    className={cn(
      'w-full h-10 px-3.5 text-sm rounded-lg bg-[#FFFFFF] text-[#171717] border border-[#E5E5E5] placeholder:text-[#737373] focus:outline-none focus:border-[#171717] focus:ring-1 focus:ring-[#171717] dark:bg-[#171716] dark:text-[#F5F5F4] dark:border-[#2E2E2B] dark:placeholder:text-[#737373] dark:focus:border-[#F5F5F4] dark:focus:ring-[#F5F5F4] transition-colors',
      className
    )}
    {...props}
  />
);

export const Textarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = ({
  className,
  ...props
}) => (
  <textarea
    className={cn(
      'w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#FFFFFF] text-[#171717] border border-[#E5E5E5] placeholder:text-[#737373] focus:outline-none focus:border-[#171717] focus:ring-1 focus:ring-[#171717] dark:bg-[#171716] dark:text-[#F5F5F4] dark:border-[#2E2E2B] dark:focus:border-[#F5F5F4] transition-colors',
      className
    )}
    {...props}
  />
);

export const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = ({
  className,
  children,
  ...props
}) => (
  <select
    className={cn(
      'w-full h-10 px-3 text-sm rounded-lg bg-[#FFFFFF] text-[#171717] border border-[#E5E5E5] focus:outline-none focus:border-[#171717] dark:bg-[#171716] dark:text-[#F5F5F4] dark:border-[#2E2E2B] dark:focus:border-[#F5F5F4] transition-colors',
      className
    )}
    {...props}
  >
    {children}
  </select>
);

export const Label: React.FC<React.LabelHTMLAttributes<HTMLLabelElement>> = ({
  className,
  children,
  ...props
}) => (
  <label
    className={cn('block text-xs font-medium text-[#171717] dark:text-[#F5F5F4] mb-1.5', className)}
    {...props}
  >
    {children}
  </label>
);

export const StatusLabel: React.FC<{
  tone?: 'neutral' | 'success' | 'error' | 'accent';
  children: React.ReactNode;
}> = ({ tone = 'neutral', children }) => {
  const tones = {
    neutral: 'text-[#737373] dark:text-[#A3A3A3]',
    success: 'text-[#16A34A] dark:text-[#22C55E]',
    error: 'text-[#DC2626] dark:text-[#EF4444]',
    accent: 'text-[#FA6D45]',
  };
  return <span className={cn('text-xs font-medium whitespace-nowrap', tones[tone])}>{children}</span>;
};

export interface BreadcrumbItem {
  label: string;
  href?: string;
  onClick?: () => void;
}

export const Breadcrumbs: React.FC<{ items: BreadcrumbItem[]; className?: string }> = ({
  items,
  className,
}) => (
  <nav aria-label="Breadcrumb" className={cn('flex items-center gap-2 text-xs text-[#737373] dark:text-[#A3A3A3]', className)}>
    {items.map((item, idx) => {
      const isLast = idx === items.length - 1;
      return (
        <React.Fragment key={item.label + idx}>
          {idx > 0 && <span aria-hidden="true">/</span>}
          {isLast || !item.onClick ? (
            <span className={isLast ? 'text-[#171717] dark:text-[#F5F5F4] font-medium truncate' : ''}>
              {item.label}
            </span>
          ) : (
            <button
              type="button"
              onClick={item.onClick}
              className="hover:text-[#171717] dark:hover:text-[#F5F5F4] transition-colors whitespace-nowrap cursor-pointer"
            >
              {item.label}
            </button>
          )}
        </React.Fragment>
      );
    })}
  </nav>
);

export interface TabOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

export function Tabs<T extends string>({
  options,
  value,
  onChange,
  className,
}: {
  options: TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={cn(
        'inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#F8F8F7] border border-[#E5E5E5] dark:bg-[#171716] dark:border-[#262624]',
        className
      )}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              'px-3.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer',
              active
                ? 'bg-[#FFFFFF] text-[#171717] shadow-xs dark:bg-[#262624] dark:text-[#F5F5F4]'
                : 'text-[#737373] hover:text-[#171717] dark:text-[#A3A3A3] dark:hover:text-[#F5F5F4]'
            )}
          >
            {opt.label}
            {typeof opt.count === 'number' && (
              <span className="ml-1.5 tabular-nums opacity-70">{opt.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export const Pagination: React.FC<{
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}> = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between pt-6 border-t border-[#E5E5E5] dark:border-[#262624]">
      <span className="text-xs text-[#737373] dark:text-[#A3A3A3] tabular-nums">
        Page {currentPage} of {totalPages}
      </span>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft className="w-4 h-4" />
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          aria-label="Next page"
        >
          Next
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};

export const Dialog: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, description, children }) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialog-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl bg-[#FFFFFF] dark:bg-[#171716] border border-[#E5E5E5] dark:border-[#2E2E2B] p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 id="dialog-title" className="text-lg font-semibold text-[#171717] dark:text-[#F5F5F4]">
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-sm text-[#737373] dark:text-[#A3A3A3]">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 rounded-lg text-[#737373] hover:text-[#171717] hover:bg-[#F8F8F7] dark:hover:text-[#F5F5F4] dark:hover:bg-[#262624] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export const DropdownMenu: React.FC<{
  trigger: React.ReactNode;
  align?: 'left' | 'right';
  children: (close: () => void) => React.ReactNode;
}> = ({ trigger, align = 'right', children }) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  return (
    <div ref={containerRef} className="relative inline-block">
      <div onClick={() => setOpen((o) => !o)} className="inline-flex items-center">
        {trigger}
      </div>
      {open && (
        <div
          className={cn(
            'absolute z-40 mt-2 w-60 rounded-xl bg-[#FFFFFF] dark:bg-[#171716] border border-[#E5E5E5] dark:border-[#2E2E2B] shadow-lg py-1.5',
            align === 'right' ? 'right-0' : 'left-0'
          )}
        >
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
};

export const DropdownTriggerButton: React.FC<{
  label: string;
  initials?: string;
}> = ({ label, initials }) => (
  <button
    type="button"
    className="inline-flex items-center gap-2 h-9 px-3 rounded-lg border border-[#E5E5E5] dark:border-[#2E2E2B] bg-[#FFFFFF] dark:bg-[#171716] text-xs font-medium text-[#171717] dark:text-[#F5F5F4] hover:bg-[#F8F8F7] dark:hover:bg-[#262624] whitespace-nowrap shrink-0 cursor-pointer"
  >
    {initials && (
      <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-[#171717] text-white dark:bg-[#F5F5F4] dark:text-[#171717] text-[10px] font-semibold">
        {initials}
      </span>
    )}
    <span>{label}</span>
    <ChevronDown className="w-3.5 h-3.5 text-[#737373]" />
  </button>
);
