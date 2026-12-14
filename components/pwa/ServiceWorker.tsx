"use client";

import { useEffect } from "react";

/*
 * Registers public/sw.js, which makes the installed app open instantly and
 * work offline. Production only: in development a service worker would
 * serve stale code between edits.
 */
export default function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;

    const register = () => {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .catch(() => {
          // The site works the same without it; nothing to tell the visitor.
        });
    };

    // Wait for the page to finish loading so registering doesn't compete
    // with the first paint.
    if (document.readyState === "complete") register();
    else {
      window.addEventListener("load", register, { once: true });
      return () => window.removeEventListener("load", register);
    }
  }, []);

  return null;
}
