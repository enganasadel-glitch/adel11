import { useEffect, useRef, type ReactNode } from "react";
import { create } from "zustand";
import { toast } from "sonner";
import { useRouterState } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useLangStore, useT } from "@/lib/i18n";
import { useDemoStore } from "@/lib/demo/store";

export const useAppReady = create<{ ready: boolean }>(() => ({ ready: false }));

function beep() {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    [0, 0.22].forEach((offset) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = 880;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + offset);
      g.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + offset + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + offset + 0.18);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + offset);
      o.stop(ctx.currentTime + offset + 0.2);
    });
  } catch {
    /* audio not available */
  }
}

/** Rehydrates persisted state, syncs tabs, and turns shared demo events into notifications. */
export function DemoRuntime() {
  const t = useT();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const events = useDemoStore((s) => s.events);
  const lastSeen = useRef<number | null>(null);

  useEffect(() => {
    Promise.all([useLangStore.persist.rehydrate(), useDemoStore.persist.rehydrate()]).then(() => {
      const evs = useDemoStore.getState().events;
      lastSeen.current = evs.length ? evs[evs.length - 1].id : 0;
      useAppReady.setState({ ready: true });
    });
    const onStorage = (e: StorageEvent) => {
      if (e.key === "fr911-demo") useDemoStore.persist.rehydrate();
      if (e.key === "fr911-lang") useLangStore.persist.rehydrate();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (lastSeen.current == null) return;
    const fresh = events.filter((e) => e.id > (lastSeen.current ?? 0));
    if (!fresh.length) return;
    lastSeen.current = fresh[fresh.length - 1].id;
    if (pathname === "/") return;
    for (const e of fresh) {
      const fn = e.tone === "critical" ? toast.error : e.tone === "success" ? toast.success : e.tone === "warning" ? toast.warning : toast.info;
      fn(t(e.text));
      if (e.tone === "critical") beep();
    }
  }, [events, pathname, t]);

  return null;
}

/** Renders demo content only after client state is restored (prevents stale/mismatched UI). */
export function ClientGate({ children }: { children: ReactNode }) {
  const ready = useAppReady((s) => s.ready);
  const t = useT();
  if (!ready)
    return (
      <div className="flex min-h-[50vh] items-center justify-center gap-3 text-muted-foreground">
        <Loader2 className="size-5 animate-spin" /> {t("جارٍ تحميل بيئة المحاكاة…", "Loading simulation environment…", "Chargement de la simulation…")}
      </div>
    );
  return <>{children}</>;
}
