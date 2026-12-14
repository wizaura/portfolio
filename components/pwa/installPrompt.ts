/*
 * Whether this visitor can install the app, and how.
 *
 *   "prompt"  Chrome, Edge, Android: the browser handed us its install
 *             offer (beforeinstallprompt), so one tap installs.
 *   "ios"     Safari on iPhone/iPad: no install API, so we show the
 *             "Share → Add to Home Screen" steps instead.
 *   null      Already installed, opened as the app, or not installable.
 *
 * The browser fires beforeinstallprompt once, often before React loads, so
 * CAPTURE_SCRIPT (run in <head>) stores it on window for the button to use.
 */
export type InstallKind = "prompt" | "ios" | null;

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

declare global {
  interface Window {
    __installPrompt?: BeforeInstallPromptEvent | null;
  }
  interface Navigator {
    /** Safari: true when opened from the Home Screen. */
    standalone?: boolean;
  }
}

const CHANGE = "install-prompt-change";

export const CAPTURE_SCRIPT = `
window.addEventListener("beforeinstallprompt", function (e) {
  e.preventDefault();
  window.__installPrompt = e;
  window.dispatchEvent(new Event("${CHANGE}"));
});
window.addEventListener("appinstalled", function () {
  window.__installPrompt = null;
  window.dispatchEvent(new Event("${CHANGE}"));
});`;

function isStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    navigator.standalone === true
  );
}

function isIosSafari(): boolean {
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
  // Other iOS browsers (Chrome = CriOS, Firefox = FxiOS…) can't add to the
  // Home Screen the same way, so the steps would be wrong there.
  return ios && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
}

export function getInstallKind(): InstallKind {
  if (isStandalone()) return null;
  if (window.__installPrompt) return "prompt";
  if (isIosSafari()) return "ios";
  return null;
}

export function getServerInstallKind(): InstallKind {
  return null;
}

export function subscribeInstallKind(onChange: () => void): () => void {
  const display = window.matchMedia("(display-mode: standalone)");
  window.addEventListener(CHANGE, onChange);
  display.addEventListener("change", onChange);
  return () => {
    window.removeEventListener(CHANGE, onChange);
    display.removeEventListener("change", onChange);
  };
}

/** Shows the browser's install dialog. Resolves true if the visitor installed. */
export async function promptInstall(): Promise<boolean> {
  const event = window.__installPrompt;
  if (!event) return false;
  // Each offer can only be used once.
  window.__installPrompt = null;
  window.dispatchEvent(new Event(CHANGE));
  await event.prompt();
  const { outcome } = await event.userChoice;
  return outcome === "accepted";
}
