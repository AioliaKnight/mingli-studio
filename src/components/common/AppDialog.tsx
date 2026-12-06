"use client";

import React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";

interface AppDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  icon?: React.ReactNode;
  maxWidthClass?: string;
  contentClassName?: string;
  bodyClassName?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Accessible Radix UI Dialog primitive styled for MingLi Studio
 * - Desktop: sleek centered editorial modal with imperial hairline accent
 * - Mobile: ergonomic rounded bottom sheet with drag handle & safe-area padding
 * - Built-in focus trap, Esc key close, sticky footer slot, and scroll lock
 */
export function AppDialog({
  open,
  onOpenChange,
  title,
  description,
  icon,
  maxWidthClass = "sm:max-w-lg",
  contentClassName = "max-h-[88vh]",
  bodyClassName = "overflow-y-auto flex-1 overscroll-contain",
  footer,
  children,
}: AppDialogProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[95] bg-black/55 backdrop-blur-[4px] animate-in fade-in duration-150" />
        <Dialog.Content
          className={`fixed z-[96] left-1/2 -translate-x-1/2 bottom-0 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 w-full ${maxWidthClass} ${contentClassName} surface-card rounded-t-3xl sm:rounded-3xl border border-[var(--border-strong)] shadow-2xl overflow-hidden flex flex-col focus:outline-none animate-sheet-up`}
        >
          {/* Imperial Top Accent Hairline + Mobile Handle */}
          <div className="h-[3px] w-full bg-gradient-to-r from-[var(--accent-cinnabar)] via-[var(--accent-gold)] to-[var(--accent-jade)] shrink-0" />
          <div className="sm:hidden flex justify-center pt-2 pb-0.5 shrink-0">
            <span className="w-10 h-1 rounded-full bg-[var(--border-strong)]/70" />
          </div>

          {/* Header */}
          <div className="px-5 py-3.5 sm:py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              {icon && (
                <div className="w-9 h-9 rounded-xl btn-imperial flex items-center justify-center shrink-0 shadow-xs">
                  {icon}
                </div>
              )}
              <div className="min-w-0">
                <Dialog.Title className="font-serif-editorial font-extrabold text-base truncate">
                  {title}
                </Dialog.Title>
                {description && (
                  <Dialog.Description className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                    {description}
                  </Dialog.Description>
                )}
              </div>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                className="p-2 rounded-xl surface-elevated hover:border-[var(--border-strong)] cursor-pointer active:scale-95 shrink-0 transition-colors"
                aria-label="關閉視窗"
              >
                <X className="w-4 h-4" />
              </button>
            </Dialog.Close>
          </div>

          {/* Body */}
          <div className={`${bodyClassName} ${footer ? "pb-3" : "pb-[max(1.25rem,env(safe-area-inset-bottom))]"}`}>
            {children}
          </div>

          {/* Optional Sticky Footer (e.g. Prev/Next Navigation) */}
          {footer && (
            <div className="px-5 py-3 border-t border-[var(--border-subtle)] surface-elevated/70 shrink-0 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              {footer}
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
