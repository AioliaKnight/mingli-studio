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
  children: React.ReactNode;
}

/**
 * Accessible Radix UI Dialog primitive styled for MingLi Studio
 * - Desktop: sleek centered editorial modal
 * - Mobile: ergonomic rounded bottom sheet with safe-area padding
 * - Built-in focus trap, Esc key close, and scroll lock
 */
export function AppDialog({
  open,
  onOpenChange,
  title,
  description,
  icon,
  maxWidthClass = "sm:max-w-lg",
  contentClassName = "max-h-[88vh]",
  bodyClassName = "overflow-y-auto flex-1 overscroll-contain pb-[max(1.25rem,env(safe-area-inset-bottom))]",
  children,
}: AppDialogProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[95] bg-black/55 backdrop-blur-[3px] animate-in fade-in duration-150" />
        <Dialog.Content
          className={`fixed z-[96] left-1/2 -translate-x-1/2 bottom-0 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 w-full ${maxWidthClass} ${contentClassName} surface-card rounded-t-3xl sm:rounded-3xl border border-[var(--border-strong)] shadow-2xl overflow-hidden flex flex-col focus:outline-none animate-sheet-up`}
        >
          {/* Header */}
          <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              {icon && (
                <div className="w-9 h-9 rounded-xl btn-imperial flex items-center justify-center shrink-0">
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
                className="p-2 rounded-xl surface-elevated hover:border-[var(--border-strong)] cursor-pointer active:scale-95 shrink-0"
                aria-label="關閉視窗"
              >
                <X className="w-4 h-4" />
              </button>
            </Dialog.Close>
          </div>

          {/* Body */}
          <div className={bodyClassName}>
            {children}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
