"use client";

import { useEffect, useRef } from "react";

/** The parts of Cloudflare's Turnstile script this widget uses. */
type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let loading: Promise<TurnstileApi> | null = null;

/** Loads Cloudflare's script once for the whole site. */
function loadTurnstile() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  loading ??= new Promise<TurnstileApi>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SCRIPT;
    s.async = true;
    s.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("Turnstile did not load")));
    s.onerror = () => {
      loading = null;
      reject(new Error("Turnstile did not load"));
    };
    document.head.appendChild(s);
  });
  return loading;
}

/**
 * Cloudflare's "I'm not a robot" check. Most people see a tick appear on its own; a few are asked to click.
 * `onToken` gets the one-time token, or "" when it expired or failed. Change `resetKey` to get a new token
 * (after the server has used the last one). Inside a form, the token is also sent as `cf-turnstile-response`.
 */
export function Turnstile({ siteKey, action, onToken, resetKey }: { siteKey: string; action: string; onToken: (token: string) => void; resetKey: number }) {
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const tokenCb = useRef(onToken);
  useEffect(() => {
    tokenCb.current = onToken;
  });

  useEffect(() => {
    let cancelled = false;
    loadTurnstile()
      .then((t) => {
        if (cancelled || !box.current) return;
        widget.current = t.render(box.current, {
          sitekey: siteKey,
          action,
          theme: "light",
          callback: (token: string) => tokenCb.current(token),
          "expired-callback": () => tokenCb.current(""),
          "error-callback": () => tokenCb.current(""),
        });
      })
      .catch(() => tokenCb.current(""));
    return () => {
      cancelled = true;
      tokenCb.current("");
      if (widget.current) window.turnstile?.remove(widget.current);
      widget.current = null;
    };
  }, [siteKey, action]);

  useEffect(() => {
    if (resetKey === 0 || !widget.current) return;
    tokenCb.current("");
    window.turnstile?.reset(widget.current);
  }, [resetKey]);

  return <div ref={box} className="mt-6 min-h-[65px]" />;
}
