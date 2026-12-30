/**
 * "Open Gmail" / "Open Outlook" with the real marks, drawn inline (owner,
 * 30 Dec 2026). No image host: the marks are small SVGs in the page.
 * Used where we ask someone to open a link we emailed them.
 */

function GmailMark() {
  return (
    <svg width="18" height="14" viewBox="0 0 48 36" aria-hidden="true">
      <path fill="#4285F4" d="M3.3 36h7.6V17.5L0 9.4v23.3C0 34.5 1.5 36 3.3 36z" />
      <path fill="#34A853" d="M37.1 36h7.6c1.8 0 3.3-1.5 3.3-3.3V9.4l-10.9 8.1z" />
      <path fill="#FBBC04" d="M37.1 3.4v14.1L48 9.4V5c0-4.1-4.7-6.4-7.9-3.9z" />
      <path fill="#EA4335" d="M10.9 17.5V3.4L24 13.2l13.1-9.8v14.1L24 27.3z" />
      <path fill="#C5221F" d="M0 5v4.4l10.9 8.1V3.4L7.9 1.1C4.7-1.4 0 .9 0 5z" />
    </svg>
  );
}

function OutlookMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#0364B8" d="M44 25.6V40a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3V25.6l15 8.2z" />
      <path fill="#0A2767" d="M44 25.6 29 33.8l-15-8.2 15-9.1z" />
      <path fill="#28A8EA" d="M17 5h24a3 3 0 0 1 3 3v17.6L29 16.5 14 25.6V8a3 3 0 0 1 3-3z" />
      <path fill="#0078D4" d="M4 12.5h19a2 2 0 0 1 2 2v19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-19a2 2 0 0 1 2-2z" />
      <path fill="#fff" d="M13.5 29.6c-3.1 0-5.2-2.4-5.2-5.6 0-3.4 2.2-5.8 5.3-5.8 3.1 0 5.2 2.4 5.2 5.6 0 3.4-2.2 5.8-5.3 5.8zm.1-2.3c1.6 0 2.5-1.4 2.5-3.4s-.9-3.4-2.5-3.4-2.6 1.4-2.6 3.4.9 3.4 2.6 3.4z" />
    </svg>
  );
}

export function MailButtons({ className = "" }: { className?: string }) {
  // Two equal columns that fill the container (30 Dec 2026, gaps review).
  const btn = "cf-flow-btn cf-flow-btn-quiet w-full min-w-0 gap-2 whitespace-nowrap px-3! sm:px-5!";
  return (
    <div className={`grid grid-cols-2 gap-2 ${className}`}>
      <a href="https://mail.google.com/" target="_blank" rel="noopener noreferrer" className={btn}>
        <GmailMark />
        Open Gmail
      </a>
      <a href="https://outlook.live.com/mail/0/" target="_blank" rel="noopener noreferrer" className={btn}>
        <OutlookMark />
        Open Outlook
      </a>
    </div>
  );
}
