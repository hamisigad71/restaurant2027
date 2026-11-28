"use client"

import { useEffect, useState } from "react"
import {
  ArrowDownTrayIcon,
  CheckIcon,
  ShieldCheckIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { FAST_TRANSITION } from "@/lib/motion"

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>
}

const DISMISS_KEY = "tabletap_pwa_dismissed_at"
const DISMISS_TTL_MS = 7 * 24 * 60 * 60 * 1000

function wasRecentlyDismissed(): boolean {
  try {
    const raw = localStorage.getItem(DISMISS_KEY)
    if (!raw) return false
    const ts = Number(raw)
    return Number.isFinite(ts) && Date.now() - ts < DISMISS_TTL_MS
  } catch {
    return false
  }
}

export function PwaInstallPrompt() {
  const reduceMotion = useReducedMotion()
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [isIosSafari, setIsIosSafari] = useState(false)
  const [showIosTip, setShowIosTip] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (typeof window === "undefined") return
    if ((window as Window & { Cypress?: unknown }).Cypress) return

    const nav = navigator as Navigator & { standalone?: boolean }
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true
    if (isStandalone) return

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {})
    }

    if (wasRecentlyDismissed()) return

    const ua = navigator.userAgent
    const ios = /iphone|ipad|ipod/i.test(ua) && !/CriOS|FxiOS|EdgiOS/i.test(ua)
    if (ios) {
      setIsIosSafari(true)
      setVisible(true)
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
      setIsIosSafari(false)
      if (!wasRecentlyDismissed()) {
        setVisible(true)
      }
    }

    const onInstalled = () => {
      setVisible(false)
      setDeferredPrompt(null)
      toast.success("TableTap installed!", {
        description: "Launch TableTap anytime from your home screen.",
      })
    }

    window.addEventListener("beforeinstallprompt", onBeforeInstall)
    window.addEventListener("appinstalled", onInstalled)

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall)
      window.removeEventListener("appinstalled", onInstalled)
    }
  }, [])

  const handleDismiss = () => {
    setVisible(false)
    setShowIosTip(false)
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()))
    } catch {
      // Ignore storage write errors
    }
  }

  const handleInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice
      setDeferredPrompt(null)
      if (outcome === "accepted") {
        setVisible(false)
      } else {
        handleDismiss()
      }
      return
    }

    if (isIosSafari) {
      setShowIosTip((prev) => !prev)
    }
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          aria-label="Install TableTap App"
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
          transition={FAST_TRANSITION}
          className="pointer-events-auto fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 right-4 sm:left-auto sm:right-5 sm:w-[400px] z-50 rounded-2xl border border-white/15 bg-[#062421]/95 backdrop-blur-xl text-white shadow-2xl overflow-hidden"
        >
          <div className="p-4 flex items-start gap-3.5">
            <div className="relative shrink-0">
              <div className="flex size-12 items-center justify-center rounded-xl border border-white/15 bg-white/10 p-1.5">
                <img
                  src="/logo-icon.png"
                  alt="TableTap"
                  className="size-full object-contain"
                />
              </div>
              <span
                aria-hidden="true"
                className="absolute -bottom-1 -right-1 flex size-5 items-center justify-center rounded-full bg-[#7AE72A] text-[#051A18] ring-2 ring-[#062421]"
              >
                <CheckIcon className="size-3 stroke-[2.5]" />
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="font-heading text-sm font-bold text-white leading-snug">
                Install TableTap App
              </h2>
              <p className="mt-0.5 text-xs text-white/70 leading-relaxed">
                Add to home screen for instant access to tables, KDS, and payments.
              </p>
            </div>

            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Dismiss install prompt"
              className="shrink-0 rounded-lg p-1 text-white/60 hover:bg-white/10 hover:text-white transition-colors"
            >
              <XMarkIcon className="size-4" />
            </button>
          </div>

          {showIosTip && isIosSafari && (
            <div className="mx-4 mb-3 rounded-lg border border-[#7AE72A]/25 bg-[#0B3B36] px-3 py-2 text-[11px] text-white/85">
              Tap the <span className="font-semibold text-white">Share</span> button in Safari, then choose{" "}
              <span className="font-semibold text-[#7AE72A]">Add to Home Screen</span>.
            </div>
          )}

          <div className="border-t border-white/10 px-4 py-3 flex items-center justify-between gap-2 bg-black/15">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7AE72A]">
              <ShieldCheckIcon className="size-4 shrink-0" />
              <span>Zero download size</span>
            </div>

            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleDismiss}
                className="text-white/80 hover:text-white hover:bg-white/10"
              >
                Not now
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={handleInstall}
                className="gap-1.5 bg-[#7AE72A] text-[#051A18] hover:bg-[#7AE72A]/90 font-semibold"
              >
                <ArrowDownTrayIcon className="size-3.5" />
                <span>Install App</span>
              </Button>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
