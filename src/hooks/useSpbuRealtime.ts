"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

/**
 * Subscribe to Supabase Realtime updates for queue_status & spbu_fuels.
 * Automatically refreshes Next.js server components when a Petugas or Admin
 * updates SPBU status, with a light visibility-aware polling fallback.
 */
export function useSpbuRealtime(intervalMs = 30000) {
  const router = useRouter();

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    let channelCleanup: (() => void) | null = null;

    if (url && anonKey) {
      try {
        const supabase = createClient(url, anonKey, {
          auth: { persistSession: false, autoRefreshToken: false },
        });
        const channel = supabase
          .channel("bbmgo-spbu-realtime")
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "queue_status" },
            () => router.refresh()
          )
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "spbu_fuels" },
            () => router.refresh()
          )
          .subscribe();

        channelCleanup = () => {
          supabase.removeChannel(channel);
        };
      } catch {
        // Fallback to polling below
      }
    }

    const timer = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        router.refresh();
      }
    }, intervalMs);

    return () => {
      clearInterval(timer);
      channelCleanup?.();
    };
  }, [router, intervalMs]);
}
