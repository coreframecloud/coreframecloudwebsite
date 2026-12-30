/**
 * Can this device run Coreframe Connect? Connect is a Windows / macOS desktop
 * app; a phone or tablet download does nothing (owner, 30 Dec 2026). iPadOS
 * reports itself as a Mac, so a touch "Mac" counts as a tablet.
 */
export function isPhoneOrTablet(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  if (/Android|iPhone|iPad|iPod|Mobile|Silk|Kindle/i.test(ua)) return true;
  return /Macintosh/.test(ua) && (navigator.maxTouchPoints || 0) > 1;
}
