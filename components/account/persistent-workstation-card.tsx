"use client";

import { useCallback, useEffect, useState } from "react";
import { formatMoney, parseCurrency, type Currency } from "@/lib/money";
import { DiskArt } from "@/components/my-activity/disk-art";
import { useRateCard } from "@/lib/use-rate-card";
import { newDiskGpuSlug } from "@/lib/offer-ladder";
import { confettiBurst } from "@/lib/confetti";
import { errMsg, errorText, inputCls, jsonBody, okMsg, quietBtn, readJson, shortDate, solidBtn, teamApi } from "@/lib/team";
import { optionCardClass } from "@/lib/ui-states";

/**
 * My Activity: "Persistent workstation" (owner, 22 Oct 2026). The customer's own
 * Windows disk on the per-session workstations: set it up once (size chosen
 * once, first month taken from the wallet now), see its status, remove it.
 *
 * Reads GET /me/persistent-workstation and renders nothing when the API says
 * the feature is off or predates it. Wording never says "cloud" or names a
 * provider; the card lists the workstations it is available on and says
 * nothing about why another is not (owner, 21 Oct 2026). One account, one
 * dashboard: Connect shows the same status from the same endpoint.
 *
 * v2 (owner, 24 Oct 2026): the disk alone by default; "Also keep a backup" is a
 * paid add-on (a copy of the disk from the last session end), at setup or later
 * (the rest of the month charged now). Without it there is one copy only.
 *
 * GPU first (owner, 15 Nov 2026): the API's "choices" are GPU groups, each with
 * its own sizes and prices (the RTX 5080 only for accounts that can see it, no
 * backup add-on there). With more than one, the customer picks the GPU, then a
 * size; POST sends the choice id. An API without "choices" is one group made
 * of `options`.
 */

interface Option {
  size_gb: number;
  price: number;
  backup_price?: number;
  currency: string;
  // false = shown greyed out (e.g. "Coming soon") and not offered for purchase.
  available?: boolean;
  unavailable_text?: string | null;
  // 1 Dec 2026: an account's first disk ever, first month at this price (disk only; renewals full price).
  first_month_price?: number | null;
  first_month_percent?: number | null;
  // 6 Dec 2026: own-node sizes only; "Adobe Premiere Pro and After Effects installed." on 350 GB.
  adobe?: boolean;
  note?: string | null;
}

const isOpen = (o: Option) => o.available !== false;
const firstOpenSize = (opts: Option[]) => opts.find(isOpen)?.size_gb ?? null;

interface Choice {
  id: string;
  title: string;
  available_on_text?: string;
  options: Option[];
  backup_available?: boolean;
  // Short tag from the API, e.g. "Newest generation · faster" on the RTX 5080 (owner, 20 Nov 2026).
  badge?: string | null;
  // GB used by Windows and the preinstalled applications on this GPU's disk.
  system_gb?: number | null;
}

interface Workstation {
  id: number;
  status: string;
  size_gb: number;
  currency: string;
  monthly_price: number;
  backup?: boolean;
  backup_monthly_price?: number | null;
  monthly_total?: number;
  paid_through: string | null;
  /** Free window from a pass that includes My disk (Month pass 1 Dec 2026, Studio and Pro passes 21 Dec 2026), else absent/null. */
  included_until?: string | null;
  period_start: string | null;
  grace_until: string | null;
  in_use: boolean;
  saving?: boolean;
  boots: number;
  message?: string;
  backup_available?: boolean;
}

interface Status {
  enabled: boolean;
  name: string;
  line: string;
  currency: string;
  options: Option[];
  backup_line?: string;
  available_on: string[];
  available_on_text: string;
  grace_days: number;
  remove_confirm_word?: string;
  workstation: Workstation | null;
  wallet_pooled: boolean;
  choices?: Choice[];
  /** Loyalty perk (1 Dec 2026): +bonus_gb on the disk after min_paid lifetime top-ups; null while off. */
  loyalty?: { bonus_gb: number; min_paid: number; currency: string; paid_total: number; qualifies: boolean; applied: boolean } | null;
}

function choicesOf(s: Status): Choice[] {
  const list = (s.choices ?? []).filter((c) => c && c.id && c.options?.length);
  if (list.length) return list;
  return s.options.length
    ? [{ id: "", title: "", available_on_text: s.available_on_text, options: s.options, backup_available: true }]
    : [];
}

const STATUS_TEXT: Record<string, string> = {
  requested: "Being prepared",
  cloning: "Being prepared",
  snapshotting: "Being prepared",
  ready: "Ready",
  in_use: "In use",
  grace: "Payment due",
  quarantined: "Needs a check",
  deleting: "Being removed",
};

export default function PersistentWorkstationCard({
  onChanged,
  onHasDisk,
}: {
  onChanged?: () => void;
  /** Told once the status is read: does this customer already have a disk? (My Activity hides the disk tip then.) */
  onHasDisk?: (has: boolean) => void;
}) {
  const [status, setStatus] = useState<Status | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [choiceId, setChoiceId] = useState<string | null>(null);
  const [size, setSize] = useState<number | null>(null);
  const [backup, setBackup] = useState(false);
  const [confirmSetup, setConfirmSetup] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  // New disks only on the card the rate card sells them for (RTX 5080 today):
  // never offer a NEW disk on another card, whatever an older API lists.
  const rateCard = useRateCard();
  const sellSlug = newDiskGpuSlug(rateCard);

  const load = useCallback(async () => {
    try {
      const res = await teamApi("/me/persistent-workstation");
      const s = res.ok ? ((await res.json()) as Status) : null;
      setStatus(s);
      onHasDisk?.(Boolean(s?.workstation));
      const groups = s ? choicesOf(s) : [];
      if (s && size == null && groups.length === 1) setSize(firstOpenSize(groups[0].options));
    } catch {
      setStatus(null);
      onHasDisk?.(false);
    } finally {
      setLoaded(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- onHasDisk is a notifier, not an input
  }, [size]);

  useEffect(() => {
    void load();
  }, [load]);

  // A disk being prepared or saved changes state on its own: re-read now and then.
  useEffect(() => {
    const st = status?.workstation?.status;
    if (!st || !(["requested", "cloning", "snapshotting", "deleting"].includes(st) || status?.workstation?.saving)) return;
    const t = setInterval(() => void load(), 15000);
    return () => clearInterval(t);
  }, [status, load]);

  if (!loaded || !status || !status.enabled) return null;

  const cur: Currency = parseCurrency(status.currency) ?? "INR";
  const ws = status.workstation;
  const allGroups = choicesOf(status);
  const groups = sellSlug ? allGroups.filter((c) => c.id === sellSlug) : allGroups.filter((c) => c.id !== "");
  // Nothing to set up and no disk: no card (never an empty offer).
  if (!ws && groups.length === 0) return null;
  const group = groups.length === 1 ? groups[0] : groups.find((c) => c.id === choiceId) ?? null;
  const groupOptions = group?.options ?? [];
  const chosen = groupOptions.find((o) => o.size_gb === size && isOpen(o)) ?? (group ? groupOptions.find(isOpen) : undefined);
  const backupPrice = (o: Option | undefined) => Number(o?.backup_price ?? 0);
  const canBackup = Boolean(group && group.backup_available !== false && groupOptions.some((o) => o.backup_price != null));
  const withBackup = canBackup && backup;
  const hasBackupPrices = ws ? ws.backup_available !== false && status.options.some((o) => o.backup_price != null) : canBackup;
  const setupTotal = chosen ? chosen.price + (withBackup ? backupPrice(chosen) : 0) : 0;
  const firstOff = chosen?.first_month_price != null;
  const firstTotal = chosen ? (firstOff ? Number(chosen.first_month_price) : chosen.price) + (withBackup ? backupPrice(chosen) : 0) : 0;
  const fromPrice = (c: Choice) => Math.min(...(c.options.some(isOpen) ? c.options.filter(isOpen) : c.options).map((o) => o.price));

  const toggleBackup = async (on: boolean) => {
    setBusy(true);
    setMsg(null);
    try {
      const res = await teamApi("/me/persistent-workstation/backup", jsonBody("POST", { backup: on }));
      const body = await readJson(res);
      if (!res.ok) {
        setMsg({ ok: false, text: errorText(body, "The backup could not be changed.") });
        return;
      }
      setStatus(body as Status);
      const charged = Number((body as { charged?: number }).charged ?? 0);
      setMsg({
        ok: true,
        text: on
          ? charged > 0 ? `Backup on. ${formatMoney(charged, cur)} was taken for the rest of this month.` : "Backup on."
          : "Backup off. The backup copy is deleted after your next session ends; this month is not refunded.",
      });
      onChanged?.();
    } catch {
      setMsg({ ok: false, text: "Something went wrong. Please try again." });
    } finally {
      setBusy(false);
    }
  };

  const setup = async () => {
    if (!chosen) return;
    setBusy(true);
    setMsg(null);
    try {
      const res = await teamApi(
        "/me/persistent-workstation",
        jsonBody("POST", { size_gb: chosen.size_gb, backup: withBackup, ...(group?.id ? { choice: group.id } : {}) }),
      );
      const body = await readJson(res);
      if (!res.ok) {
        setMsg({ ok: false, text: errorText(body, "The persistent workstation could not be set up.") });
        return;
      }
      setStatus(body as Status);
      setConfirmSetup(false);
      setMsg({ ok: true, text: `Set up. ${formatMoney(firstTotal, cur)} was taken from your wallet for the first month.` });
      confettiBurst();
      onChanged?.();
    } catch {
      setMsg({ ok: false, text: "Something went wrong. Please try again." });
    } finally {
      setBusy(false);
    }
  };

  const confirmWord = status?.remove_confirm_word ?? "DELETE";

  const remove = async () => {
    if (typed.trim() !== confirmWord) return;
    setBusy(true);
    setMsg(null);
    try {
      const res = await teamApi("/me/persistent-workstation", jsonBody("DELETE", { confirm: typed.trim() }));
      const body = await readJson(res);
      if (!res.ok) {
        setMsg({ ok: false, text: errorText(body, "The persistent workstation could not be removed.") });
        return;
      }
      setStatus(body as Status);
      setConfirmRemove(false);
      setTyped("");
      setMsg({ ok: true, text: "Removed. Everything on the disk is deleted; the month already paid is not refunded." });
      onChanged?.();
    } catch {
      setMsg({ ok: false, text: "Something went wrong. Please try again." });
    } finally {
      setBusy(false);
    }
  };

  const wsCur = ws ? parseCurrency(ws.currency) ?? cur : cur;
  const busyStates = ["requested", "cloning", "snapshotting", "deleting"];
  const art = !ws ? "none" : ws.status === "grace" ? "due" : busyStates.includes(ws.status) || ws.saving ? "busy" : "ready";
  const pill = !ws
    ? null
    : ws.status === "grace"
      ? "border-destructive/30 bg-destructive/5 text-destructive"
      : art === "busy"
        ? "border-rule-strong bg-paper-2 text-ink-2"
        : "border-[#2a9d93]/30 bg-tint-mint text-[#1f6f66]";
  const loyalty = status.loyalty;
  const loyaltyLine = loyalty && loyalty.bonus_gb > 0
    ? loyalty.applied
      ? `+${loyalty.bonus_gb} GB loyalty bonus added to your disk, free.`
      : loyalty.qualifies
        ? `+${loyalty.bonus_gb} GB is added to your disk free while it is idle (loyalty bonus).`
        : loyalty.min_paid > 0
          ? `Top-ups of ${formatMoney(loyalty.min_paid, parseCurrency(loyalty.currency) ?? cur)} in total add ${loyalty.bonus_gb} GB to your disk, free${loyalty.paid_total > 0 ? ` (${formatMoney(Math.max(0, loyalty.min_paid - loyalty.paid_total), parseCurrency(loyalty.currency) ?? cur)} to go)` : ""}.`
          : null
    : null;
  const tick = (
    <span aria-hidden="true" className="mt-[3px] grid h-[18px] w-[18px] flex-none place-items-center rounded-full bg-tint-blue text-blue-ink">
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="h-[11px] w-[11px]">
        <path d="M3 8.5l3.2 3L13 4.5" />
      </svg>
    </span>
  );

  return (
    <section id="my-disk" className="cf-glass scroll-mt-20 p-5 sm:p-6" aria-labelledby="pw-heading" data-cf-section="my_disk">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-[168px_minmax(0,1fr)] sm:gap-7">
        <DiskArt state={art} className="mx-auto w-[160px] self-start sm:mx-0 sm:w-full sm:pt-1" />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <h2 id="pw-heading" className="font-heading text-[22px] leading-7 font-medium text-ink">
              {status.name}
            </h2>
            {ws && pill ? (
              <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[12.5px] font-semibold ${pill}`}>
                {STATUS_TEXT[ws.status] ?? ws.status}
              </span>
            ) : null}
          </div>

          {ws ? (
            <div className="mt-3 space-y-3">
              <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-[15px] text-ink">
                <span className="font-heading text-2xl leading-none font-bold tabular-nums">{ws.size_gb} GB</span>
                <span className="text-ink-2">
                  {formatMoney(ws.monthly_total ?? ws.monthly_price, wsCur)} a month
                  {ws.paid_through ? <> · renews {shortDate(ws.paid_through)}</> : null}
                  {ws.boots > 0 ? <> · {ws.boots} session{ws.boots === 1 ? "" : "s"}</> : null}
                </span>
              </p>
              {ws.included_until && Date.parse(ws.included_until) > Date.now() ? (
                <p className="text-[14px] leading-5 font-medium text-ink">Included with your GPU pass until {shortDate(ws.included_until)}.</p>
              ) : null}
              {status.available_on_text ? <p className="text-[13px] leading-5 text-ink-3">{status.available_on_text}.</p> : null}
              {ws.message && (
                <div className={`cf-glass-inset border-l-2! px-4 py-3 text-[13px] leading-5 ${ws.status === "grace" ? "border-l-destructive! text-ink" : "border-l-blue! text-ink-2"}`}>
                  {ws.message}
                </div>
              )}
              {loyaltyLine ? <p className="text-[13.5px] leading-5 font-medium text-ink">{loyaltyLine}</p> : null}
              {ws.status !== "deleting" && ws.status !== "quarantined" && !["requested", "cloning", "snapshotting"].includes(ws.status) && hasBackupPrices && (
                <div className="cf-glass-inset flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                  <span className="text-sm text-ink">
                    {ws.backup
                      ? <>Backup on · {formatMoney(Number(ws.backup_monthly_price ?? backupPrice(status.options.find((o) => o.size_gb === ws.size_gb))), cur)}/month</>
                      : <>Backup off · one copy of the disk</>}
                  </span>
                  <button type="button" className={quietBtn} disabled={busy} onClick={() => void toggleBackup(!ws.backup)}>
                    {ws.backup
                      ? "Turn backup off"
                      : `Turn backup on (+${formatMoney(backupPrice(status.options.find((o) => o.size_gb === ws.size_gb)), cur)}/month)`}
                  </button>
                </div>
              )}
              <p className="text-[13px] leading-5 text-ink-3">
                Renews monthly from your wallet; if it is short you have {status.grace_days} days to add funds before the disk is deleted.
                A new size means removing this disk and setting up another.
              </p>
              {ws.status !== "deleting" && ws.status !== "quarantined" && (
                confirmRemove ? (
                  <div className="cf-glass-inset border-l-2! border-l-destructive! px-4 py-3">
                    <p className="text-sm font-semibold text-ink">Remove My disk?</p>
                    <p className="mt-1 text-xs leading-5 text-ink-2">
                      Everything on it is deleted: the apps you installed and any files saved on it. Your N: drive is not
                      affected. The month already paid is not refunded.
                    </p>
                    <label className="mt-3 block text-xs text-ink-2">
                      Type <b className="font-mono text-ink">{confirmWord}</b> to confirm
                      <input
                        className={`${inputCls} mt-2 font-mono`}
                        value={typed}
                        onChange={(e) => setTyped(e.target.value)}
                        autoComplete="off"
                        spellCheck={false}
                        aria-label={`Type ${confirmWord} to confirm`}
                      />
                    </label>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        className={`${solidBtn} bg-destructive! hover:bg-destructive!`}
                        disabled={busy || typed.trim() !== confirmWord}
                        onClick={() => void remove()}
                      >
                        {busy ? "Removing…" : "Remove it"}
                      </button>
                      <button type="button" className={quietBtn} disabled={busy} onClick={() => { setConfirmRemove(false); setTyped(""); }}>
                        Keep it
                      </button>
                    </div>
                  </div>
                ) : (
                  <button type="button" className="inline-flex min-h-11 items-center text-[13px] font-medium text-ink-2 underline decoration-rule-strong underline-offset-4 hover:text-destructive disabled:opacity-50" disabled={busy || ws.in_use || Boolean(ws.saving)} onClick={() => setConfirmRemove(true)}>
                    Remove My disk
                  </button>
                )
              )}
              {ws.in_use && <p className="text-xs text-ink-3">End your session to remove it.</p>}
            </div>
          ) : (
            <div className="mt-3 space-y-4">
              <ul className="space-y-1.5 text-[14.5px] leading-5 text-ink">
                <li className="flex gap-2">{tick}<span>{status.line || "Your apps, settings and files stay between sessions."}</span></li>
                {/* The GROUP's own "Works on" line: the top-level one lists every card an
                    old-style disk works on (the A4000 too), which read as an A4000 offer. */}
                {groups.length === 1 && groups[0].available_on_text ? (
                  <li className="flex gap-2">{tick}<span>{groups[0].available_on_text}.</span></li>
                ) : null}
                <li className="flex gap-2">{tick}<span>Monthly from your wallet · remove any time</span></li>
              </ul>
              {groups.length > 1 && (
                <div>
                  <p className="text-[13px] font-semibold text-ink">Which GPU will you use it on?</p>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2" role="radiogroup" aria-label="GPU">
                    {groups.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        role="radio"
                        aria-checked={group?.id === c.id}
                        onClick={() => {
                          setChoiceId(c.id);
                          setSize(firstOpenSize(c.options));
                          setBackup(false);
                          setConfirmSetup(false);
                        }}
                        className={`${optionCardClass(group?.id === c.id)} rounded-[14px] px-3 py-3 text-left`}
                      >
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="text-[15px] font-semibold text-ink">{c.title}</span>
                          {c.badge && (
                            <span className="inline-flex items-center rounded-full border border-rule-strong px-2 py-0.5 text-[11px] leading-4 font-medium whitespace-nowrap text-ink-2">
                              {c.badge}
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 text-[13px] tabular-nums text-ink-2">from {formatMoney(fromPrice(c), cur)}/month</div>
                      </button>
                    ))}
                  </div>
                  {group?.available_on_text && <p className="mt-2 text-[13px] leading-5 text-ink-3">{group.available_on_text}.</p>}
                </div>
              )}
              {group && (
                <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 lg:grid-cols-3" role="radiogroup" aria-label="Disk size">
                  {groupOptions.map((o) => {
                    const on = chosen?.size_gb === o.size_gb;
                    return (
                      <button
                        key={o.size_gb}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        aria-disabled={!isOpen(o)}
                        disabled={!isOpen(o)}
                        onClick={() => {
                          if (!isOpen(o)) return;
                          setSize(o.size_gb);
                          setConfirmSetup(false);
                        }}
                        className={`relative rounded-[14px] px-4 py-3 text-left ${
                          !isOpen(o) ? "cursor-not-allowed border border-rule bg-paper opacity-50" : optionCardClass(on)
                        }`}
                      >
                        {on ? (
                          <span aria-hidden="true" className="absolute top-3 right-3 grid h-5 w-5 place-items-center rounded-full bg-ink text-paper">
                            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="h-3 w-3"><path d="M3 8.5l3.2 3L13 4.5" /></svg>
                          </span>
                        ) : null}
                        <div className="font-heading text-lg font-bold tabular-nums text-ink">{o.size_gb} GB</div>
                        <div className="mt-0.5 text-[13px] tabular-nums text-ink-2">
                          {!isOpen(o) ? (o.unavailable_text || "Not available yet")
                            : o.first_month_price != null ? (
                              <>
                                <s className="text-ink-3">{formatMoney(o.price, cur)}</s>{" "}
                                <b className="font-semibold text-ink">{formatMoney(o.first_month_price, cur)}</b> first month
                              </>
                            ) : `${formatMoney(o.price, cur)}/month`}
                        </div>
                        {isOpen(o) && o.first_month_price != null && (
                          <div className="mt-1.5 inline-block rounded-full bg-hl px-2 py-0.5 text-[11.5px] font-bold text-hl-ink">
                            {o.first_month_percent ?? 50}% off · then {formatMoney(o.price, cur)}/month
                          </div>
                        )}
                        {isOpen(o) && o.note ? <div className="mt-1.5 text-[13px] leading-5 text-ink-2">{o.note}</div> : null}
                      </button>
                    );
                  })}
                </div>
              )}
              {canBackup && chosen && (
                <label className="flex items-start gap-2 text-sm text-ink">
                  <input type="checkbox" className="mt-1" checked={backup} onChange={(e) => { setBackup(e.target.checked); setConfirmSetup(false); }} />
                  <span>
                    Also keep a backup (+{formatMoney(backupPrice(chosen), cur)}/month)
                    <span className="block text-xs leading-5 text-ink-3">
                      {status.backup_line ?? "A copy of the disk from your last session end, so a disk failure does not lose your apps and files."}
                    </span>
                  </span>
                </label>
              )}
              {loyaltyLine ? <p className="text-[13px] leading-5 text-ink-2">{loyaltyLine}</p> : null}
              <p className="text-[13px] leading-5 text-ink-3">
                The size is fixed once chosen; Windows and the preinstalled apps use about {group?.system_gb ?? 30} GB.
                If a renewal can&rsquo;t be paid, you have {status.grace_days} days before the disk is deleted. Also in Connect, under Disk.
              </p>
              {confirmSetup && chosen ? (
                <div className="cf-glass-inset border-l-2! border-l-blue! px-4 py-3">
                  <p className="text-sm font-semibold text-ink">
                    Set up a {chosen.size_gb} GB disk{groups.length > 1 && group ? ` for the ${group.title}` : ""}{withBackup ? " with backup" : ""} for {firstOff ? `${formatMoney(firstTotal, cur)} for the first month, then ${formatMoney(setupTotal, cur)} a month` : `${formatMoney(setupTotal, cur)} a month`}?
                  </p>
                  <p className="mt-1 text-xs leading-5 text-ink-2">
                    {formatMoney(firstTotal, cur)} is taken from {status.wallet_pooled ? "your team's wallet" : "your wallet"} now.
                    Ready in {group?.backup_available === false ? "a few minutes" : "about 10 minutes"}.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" className="cf-btn-primary" disabled={busy} aria-busy={busy} onClick={() => void setup()} data-cf-cta="my_disk_confirm">
                      {busy ? "Setting up…" : `Confirm · ${formatMoney(firstTotal, cur)}`}
                    </button>
                    <button type="button" className="cf-btn-secondary" disabled={busy} aria-busy={busy} onClick={() => setConfirmSetup(false)}>
                      Not now
                    </button>
                  </div>
                </div>
              ) : (
                <button type="button" className="cf-btn-primary w-full sm:w-auto" disabled={!chosen} onClick={() => setConfirmSetup(true)} data-cf-cta="my_disk_setup">
                  {chosen ? `Set up My disk · ${formatMoney(firstTotal, cur)}` : "Set up My disk"}
                </button>
              )}
            </div>
          )}
          {msg && <p className={`mt-3 ${msg.ok ? okMsg : errMsg}`} role="status">{msg.text}</p>}
        </div>
      </div>
    </section>
  );
}
