"use client";

import { useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { useRouter } from "@/lib/useGuardedRouter";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Copy, ImageDown, NotebookPen, Pencil, Plus, StickyNote, X } from "lucide-react";
import { PlayerNotesPanel } from "@/components/admin/PlayerNotesPanel";
import { CourtGroupsEditor } from "@/components/admin/CourtGroupsEditor";
import { AppHeader } from "@/components/layout/AppHeader";
import { PageBody } from "@/components/layout/PageBody";
import { IconButton } from "@/components/ui/IconButton";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Tabs } from "@/components/ui/Tabs";
import { DeleteTerminButton } from "@/components/admin/DeleteTerminButton";
import { Switch } from "@/components/ui/Switch";
import { TerminExportCard } from "@/components/admin/TerminExportCard";
import { useTermine } from "@/lib/queries/useTermine";
import { useGroups } from "@/lib/queries/useGroups";
import { useProfiles } from "@/lib/queries/useProfiles";
import { useRegistrationsForTermin } from "@/lib/queries/useRegistrations";
import { useAllocationsForTermin } from "@/lib/queries/useAllocations";
import { useWaitlistRank } from "@/lib/queries/useWaitlistRank";
import { useTerminCourtGroups } from "@/lib/queries/useTerminCourtGroups";
import { queryKeys } from "@/lib/queries/keys";
import { createClient } from "@/lib/supabase/client";
import {
  ROTATION_RULE_TEXT,
  allocationDetail,
  badgeInfo,
  courtsInUse,
  SESSION_FORMAT_LABELS,
  sessionFormatOf,
  buildTerminShareText,
  formatPrice,
  fullDateLabel,
  hhmm,
  initials,
  weekdayLabel,
  dateLabel,
  terminShortCode,
  orderByWaitlistRank,
  registrationClosesAt,
  splitRegistrations,
  trainerLabel,
  withShortCode,
  displayEmail,
  freeSpotsHint,
  isNachruecker,
} from "@/lib/domain";
import adminStyles from "@/components/admin/AdminList.module.css";
import styles from "./page.module.css";
import { triggerPlacement } from "@/lib/placement";
import { PersonName } from "@/components/PersonName";
import { SpieltagResultsEditor } from "@/components/admin/SpieltagResultsEditor";

export default function AdminParticipantsPage() {
  const params = useParams<{ id: string }>();
  const terminId = params.id;
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: termine = [] } = useTermine();
  const { data: groups = [] } = useGroups();
  const { data: profiles = [] } = useProfiles();
  const { data: registrations = [] } = useRegistrationsForTermin(terminId);
  const { data: allocations = [] } = useAllocationsForTermin(terminId);
  const { data: waitlistRanks } = useWaitlistRank(terminId);
  const { data: savedCourtGroups } = useTerminCourtGroups(terminId);

  const termin = termine.find((t) => t.id === terminId);
  const { confirmed: participants, waitlist: waitlistUnordered, pending: pendingRegistrations } = useMemo(
    () => splitRegistrations(registrations),
    [registrations],
  );
  const waitlist = useMemo(
    () => orderByWaitlistRank(waitlistUnordered, waitlistRanks),
    [waitlistUnordered, waitlistRanks],
  );

  const [notesOpenId, setNotesOpenId] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [addError, setAddError] = useState("");
  const [exporting, setExporting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [confirmError, setConfirmError] = useState("");
  const [tab, setTab] = useState<"teilnehmer" | "zuteilung" | "gruppen" | "ergebnisse" | null>(null);
  const exportRef = useRef<HTMLDivElement>(null);

  async function toggleInclusion(allocationId: string, included: boolean) {
    const supabase = createClient();
    await supabase.rpc("toggle_allocation_inclusion", { p_allocation_id: allocationId, p_included: included });
    await queryClient.invalidateQueries({ queryKey: queryKeys.allocations(terminId) });
  }

  async function confirmAllocation() {
    setConfirming(true);
    setConfirmError("");
    const res = await fetch("/api/notify/allocation-confirmed", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ termin_id: terminId }),
    });
    setConfirming(false);
    if (!res.ok) {
      setConfirmError("Bestätigen fehlgeschlagen.");
      return;
    }
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.termine }),
      queryClient.invalidateQueries({ queryKey: queryKeys.registrations(terminId) }),
      queryClient.invalidateQueries({ queryKey: queryKeys.allocations(terminId) }),
      // Otherwise the waitlist briefly shows plain registration order
      // (get_waitlist_rank had nothing to rank before confirm, since
      // everyone was still 'ausstehend') until the realtime subscription
      // catches up independently.
      queryClient.invalidateQueries({ queryKey: queryKeys.waitlistRank(terminId) }),
    ]);
  }

  const addableProfiles = useMemo(() => {
    const registeredIds = new Set(registrations.map((r) => r.user_id));
    const q = search.trim().toLowerCase();
    return profiles.filter(
      (p) => p.status === "approved" && !registeredIds.has(p.id) && (q === "" || p.name.toLowerCase().includes(q)),
    );
  }, [profiles, registrations, search]);

  async function removeParticipant(userId: string) {
    const supabase = createClient();
    await supabase.rpc("admin_remove_participant", { p_termin_id: terminId, p_user_id: userId });
    fetch("/api/notify/waitlist-promoted", { method: "POST" }).catch(() => {});
    triggerPlacement(terminId);
    // termine itself never changes here — only registrations does.
    await queryClient.invalidateQueries({ queryKey: queryKeys.registrations(terminId) });
  }

  // Somebody who is not on the team jumps in: type the name, they become an
  // Einspringer (an existing one with the same name is reused).
  const [creatingGuest, setCreatingGuest] = useState(false);
  async function addGuest(name: string) {
    setAddError("");
    setCreatingGuest(true);
    const res = await fetch("/api/admin/create-guest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    const data = (await res.json()) as { id?: string; error?: string };
    setCreatingGuest(false);
    if (!res.ok || !data.id) {
      setAddError("Einspringer konnte nicht angelegt werden.");
      return;
    }
    await queryClient.invalidateQueries({ queryKey: queryKeys.profiles });
    await addParticipant(data.id);
  }

  async function addParticipant(userId: string) {
    setAddError("");
    const supabase = createClient();
    const { error } = await supabase.rpc("admin_add_participant", { p_termin_id: terminId, p_user_id: userId });
    if (error) {
      setAddError("Hinzufügen fehlgeschlagen.");
      return;
    }
    setPickerOpen(false);
    setSearch("");
    triggerPlacement(terminId);
    await queryClient.invalidateQueries({ queryKey: queryKeys.registrations(terminId) });
  }

  async function exportPng() {
    if (!termin || !exportRef.current) return;
    setExporting(true);
    try {
      const { toPng } = await import("html-to-image");
      const dataUrl = await toPng(exportRef.current, { pixelRatio: 2, cacheBust: true });
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const file = new File([blob], `${termin.title}.png`, { type: "image/png" });

      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: termin.title });
      } else {
        const link = document.createElement("a");
        link.href = dataUrl;
        link.download = `${termin.title}.png`;
        link.click();
      }
    } catch {
      // best-effort — user can retry
    } finally {
      setExporting(false);
    }
  }

  // Open spots after the allocation can be taken as a Nachrücker; otherwise
  // it is an ordinary open spot. Either way the copied list says how.
  const freeSpots = termin ? termin.max_tn - participants.length - pendingRegistrations.length : 0;
  const freeHint = freeSpotsHint(freeSpots, !!termin?.registration_closes_date && !!termin?.allocation_proposed_at);

  async function copyText() {
    if (!termin) return;
    const text = buildTerminShareText({
      title: termin.title,
      shortCode: terminShortCode(termin, groups),
      dateLabel: fullDateLabel(termin.date),
      timeLabel: `${hhmm(termin.start_time)}–${hhmm(termin.end_time)}`,
      location: termin.location,
      // The courts actually used (Court 1–3 when only three groups play),
      // not everything that was booked.
      courts: courtsInUse((savedCourtGroups ?? []).map((g) => g.label), termin.courts),
      trainer: termin.trainer,
      showTrainer: sessionFormatOf(termin) !== "nur_spiel",
      freeHint,
      price: formatPrice(termin.price),
      maxTn: termin.max_tn,
      participants: participants.map((p) => p.name),
      waitlist: waitlist.map((p) => p.name),
    });
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (!termin) {
    return (
      <>
        <AppHeader title="Teilnehmer" />
        <PageBody>
          <div className={styles.empty}>Termin wird geladen…</div>
        </PageBody>
      </>
    );
  }

  const showCourtGroups = termin.type === "training" && participants.length > 0;
  const showAllocation = !!termin.registration_closes_date;
  const proposalReady = allocations.length > 0 && !termin.allocation_run_at;
  // Groups already exist but some confirmed players are in none of them
  // (typically Nachrücker) — the Clubmanager still has to place them.
  const placedIds = new Set((savedCourtGroups ?? []).flatMap((g) => g.member_ids));
  const needsPlacement = (savedCourtGroups ?? []).length > 0 && participants.some((p) => !placedIds.has(p.user_id));
  const badge = badgeInfo(termin.type);
  const displayTitle = withShortCode(termin.title, terminShortCode(termin, groups));
  const format = sessionFormatOf(termin);
  const courtsLabel = courtsInUse((savedCourtGroups ?? []).map((g) => g.label), termin.courts);

  const tabItems = [
    { id: "teilnehmer", label: "Teilnehmer" },
    ...(showAllocation ? [{ id: "zuteilung", label: proposalReady ? "Zuteilung •" : "Zuteilung" }] : []),
    ...(showCourtGroups
      ? [{ id: "gruppen", label: `${format === "nur_spiel" ? "Courts" : "Gruppen"}${needsPlacement ? " •" : ""}` }]
      : []),
    ...(termin.type === "spieltag" ? [{ id: "ergebnisse", label: "Ergebnisse" }] : []),
  ];
  // Opens straight on the allocation when a proposal is waiting for approval.
  const wanted = tab ?? (proposalReady ? "zuteilung" : "teilnehmer");
  const activeTab = tabItems.some((t) => t.id === wanted) ? wanted : "teilnehmer";

  return (
    <>
      <AppHeader
        title="Teilnehmer"
        hideAdminSwitch
        right={<Switch checked onChange={() => router.push(`/termine/${terminId}`)} label="Admin" onDark />}
      />
      <PageBody>
        <div className={adminStyles.backRow}>
          <IconButton variant="soft" label="Zurück" size="sm" onClick={() => router.push("/admin/termine")}>
            <ArrowLeft size={16} strokeWidth={2.5} />
          </IconButton>
          <span className={adminStyles.backTitle}>{displayTitle}</span>
          <IconButton
            variant="soft"
            label="Termin bearbeiten"
            size="sm"
            style={{ marginLeft: "auto" }}
            onClick={() => router.push(`/admin/termine/${terminId}/bearbeiten`)}
          >
            <Pencil size={15} strokeWidth={2} />
          </IconButton>
        </div>

        <div className={styles.summaryCard}>
          <div className={styles.summaryTop}>
            <Badge tone={badge.tone}>{badge.label}</Badge>
            {termin.type === "training" && format !== "training_spiel" && (
              <Badge tone="outline">{SESSION_FORMAT_LABELS[format]}</Badge>
            )}
            <span className={styles.summaryMeta}>
              {weekdayLabel(termin.date)}, {dateLabel(termin.date)}
              {new Date(`${termin.date}T00:00:00`).getFullYear()} · {hhmm(termin.start_time)}–{hhmm(termin.end_time)} Uhr
            </span>
          </div>
          <div className={styles.summaryDetails}>
            {trainerLabel(termin.trainer)} · {termin.location}
            {termin.courts ? `, ${termin.courts}` : ""}
          </div>
          {termin.reminder_enabled && <Badge tone="soft">Erinnerung 2 Std. vorher aktiv</Badge>}
        </div>

        {termin.type === "training" && participants.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            full
            onClick={() => router.push(`/admin/termine/${terminId}/live`)}
            style={{ marginBottom: 14 }}
          >
            <NotebookPen size={15} strokeWidth={2.2} style={{ marginRight: 4 }} />
            Live-Ansicht · Level &amp; Notizen
          </Button>
        )}

        {tabItems.length > 1 && (
          <Tabs
            items={tabItems}
            value={activeTab}
            onChange={(id) => setTab(id as "teilnehmer" | "zuteilung" | "gruppen" | "ergebnisse")}
            size="sm"
            style={{ marginBottom: 14 }}
          />
        )}

        {termin.type === "turnier" && (
          <div className={styles.summaryCard}>
            <div className={styles.sectionLabel}>Anmeldung außerhalb der App</div>
            <div className={styles.summaryDetails}>
              {termin.external_hint || "Kein Hinweis hinterlegt."}
            </div>
            {termin.external_url && (
              <Button variant="outline" size="sm" full onClick={() => window.open(termin.external_url ?? "", "_blank", "noopener,noreferrer")}>
                Anmelde-Link öffnen
              </Button>
            )}
          </div>
        )}

        {activeTab === "teilnehmer" && termin.type !== "turnier" && (
          <>
            <div className={styles.sectionHeadRow}>
              <div className={styles.sectionLabel}>
                Teilnehmer ({participants.length}/{termin.max_tn})
              </div>
              <IconButton
                variant="soft"
                size="sm"
                label={pickerOpen ? "Schließen" : "Teilnehmer hinzufügen"}
                onClick={() => {
                  setPickerOpen((v) => !v);
                  setAddError("");
                  setSearch("");
                }}
              >
                <Plus size={15} strokeWidth={2.4} style={pickerOpen ? { transform: "rotate(45deg)" } : undefined} />
              </IconButton>
            </div>

            {pickerOpen && (
              <div className={styles.addPicker}>
                <Input placeholder="Name suchen…" value={search} onChange={(e) => setSearch(e.target.value)} autoFocus />
                {addError && <div className={styles.addError}>{addError}</div>}
                <div className={styles.addList}>
                  {addableProfiles.map((p) => (
                    <button key={p.id} type="button" className={styles.addRow} onClick={() => addParticipant(p.id)}>
                      <div className={styles.avatar}>{initials(p.name)}</div>
                      <div className={styles.rowMain}>
                        <div className={styles.rowName}>
                          <PersonName name={p.name} userId={p.id} />
                        </div>
                        {displayEmail(p.email) && <div className={styles.rowEmail}>{displayEmail(p.email)}</div>}
                      </div>
                    </button>
                  ))}
                  {addableProfiles.length === 0 && <div className={styles.empty}>Keine passenden Spieler gefunden.</div>}
                </div>
                {search.trim().length >= 2 && !profiles.some((p) => p.name.toLowerCase() === search.trim().toLowerCase()) && (
                  <button type="button" className={styles.addGuest} onClick={() => addGuest(search.trim())} disabled={creatingGuest}>
                    <Plus size={16} strokeWidth={2.6} />
                    <span>
                      <b>„{search.trim()}“</b> als Einspringer hinzufügen
                      <span className={styles.addGuestHint}>Gehört nicht zur Mannschaft — wird beim nächsten Mal wiedergefunden.</span>
                    </span>
                  </button>
                )}
              </div>
            )}

            <div className={styles.list}>
              {participants.map((p) => (
                <div key={p.id}>
                  <div className={styles.row}>
                    <div className={styles.avatar}>{initials(p.name)}</div>
                    <div className={styles.rowMain}>
                      <div className={styles.rowName}>
                        <PersonName name={p.name} userId={p.user_id} />
                        {isNachruecker(p.created_at, termin) && <span className={styles.lateTag}>Nachrücker</span>}
                      </div>
                      {displayEmail(p.email) && <div className={styles.rowEmail}>{displayEmail(p.email)}</div>}
                    </div>
                    <IconButton
                      variant={notesOpenId === p.user_id ? "accent" : "ghost"}
                      size="sm"
                      label="Notizen"
                      onClick={() => setNotesOpenId(notesOpenId === p.user_id ? null : p.user_id)}
                    >
                      <StickyNote size={15} strokeWidth={2.4} />
                    </IconButton>
                    <IconButton variant="ghost" size="sm" label="Entfernen" onClick={() => removeParticipant(p.user_id)}>
                      <X size={15} strokeWidth={2.4} />
                    </IconButton>
                  </div>
                  {notesOpenId === p.user_id && <PlayerNotesPanel userId={p.user_id} profiles={profiles} />}
                </div>
              ))}
              {participants.length === 0 && (
                <div className={styles.empty}>
                  {pendingRegistrations.length > 0 ? "Noch niemand zugeteilt." : "Noch keine Anmeldungen."}
                </div>
              )}
            </div>

            {pendingRegistrations.length > 0 && (
              <>
                <div className={styles.sectionLabelPink}>Warten auf Zuteilung ({pendingRegistrations.length})</div>
                <div className={styles.list}>
                  {pendingRegistrations.map((p) => (
                    <div key={p.id} className={styles.row}>
                      <div className={styles.avatar}>{initials(p.name)}</div>
                      <div className={styles.rowMain}>
                        <div className={styles.rowName}>
                          <PersonName name={p.name} userId={p.user_id} />
                        </div>
                        {displayEmail(p.email) && <div className={styles.rowEmail}>{displayEmail(p.email)}</div>}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {waitlist.length > 0 && (
              <>
                <div className={styles.sectionLabelPink}>Warteliste ({waitlist.length})</div>
                <div className={styles.list}>
                  {waitlist.map((p, i) => (
                    <div key={p.id} className={styles.waitlistRow}>
                      <div className={styles.pos}>{i + 1}</div>
                      <div className={styles.rowMain}>
                        <div className={styles.rowName}>
                          <PersonName name={p.name} userId={p.user_id} />
                        </div>
                      </div>
                      <IconButton variant="ghost" size="sm" label="Entfernen" onClick={() => removeParticipant(p.user_id)}>
                        <X size={15} strokeWidth={2.4} />
                      </IconButton>
                    </div>
                  ))}
                </div>
              </>
            )}

            <div className={styles.sectionLabel} style={{ marginTop: 24 }}>
              Für die Spielergruppe (WhatsApp)
            </div>
            <div className={styles.shareHint}>Teilnehmer, freie Plätze und Warteliste dieses Termins.</div>
            <div className={styles.shareRow}>
              <Button variant="outline" size="sm" full onClick={exportPng} disabled={exporting}>
                <ImageDown size={15} strokeWidth={2.2} />
                {exporting ? "Erstelle Bild…" : "Als Bild"}
              </Button>
              <Button variant="outline" size="sm" full onClick={copyText}>
                <Copy size={15} strokeWidth={2.2} />
                {copied ? "Kopiert ✓" : "Text kopieren"}
              </Button>
            </div>
          </>
        )}

        {activeTab === "zuteilung" && termin.registration_closes_date && (
          <>
            {allocations.length === 0 ? (
              <div className={styles.empty}>
                {(() => {
                  const closesAt = registrationClosesAt(termin);
                  return closesAt
                    ? `Zuteilung erfolgt am ${fullDateLabel(termin.registration_closes_date)}, ${hhmm(termin.registration_closes_time ?? "00:00")} Uhr.`
                    : "Noch keine Zuteilung.";
                })()}
              </div>
            ) : !termin.allocation_run_at ? (
              <>
                <div className={styles.empty}>
                  Vorschlag bereit — prüfen, bei Bedarf einzelne Personen tauschen, dann bestätigen.
                </div>
                <div className={styles.empty}>{ROTATION_RULE_TEXT}</div>
                <div className={styles.list}>
                  {allocations.map((a) => (
                    <div key={a.id} className={styles.row}>
                      <div className={styles.rowMain}>
                        <div className={styles.rowName}>
                          <PersonName name={a.name} userId={a.user_id} />
                        </div>
                        <div className={styles.rowEmail}>{allocationDetail(a)}</div>
                      </div>
                      <button type="button" onClick={() => toggleInclusion(a.id, !a.included)} title="Tauschen">
                        <Badge tone={a.included ? "soft" : "outline"} size="sm">
                          {a.included ? "Bestätigt" : "Warteliste"}
                        </Badge>
                      </button>
                    </div>
                  ))}
                </div>
                {confirmError && <div className={styles.addError}>{confirmError}</div>}
                <Button variant="accent" size="sm" full onClick={confirmAllocation} disabled={confirming}>
                  {confirming ? "Bestätige…" : "Zuteilung bestätigen"}
                </Button>
              </>
            ) : (
              <div className={styles.list}>
                {allocations.map((a) => (
                  <div key={a.id} className={styles.row}>
                    <div className={styles.rowMain}>
                      <div className={styles.rowName}>
                        <PersonName name={a.name} userId={a.user_id} />
                      </div>
                      <div className={styles.rowEmail}>{allocationDetail(a)}</div>
                    </div>
                    <Badge tone={a.included ? "soft" : "outline"} size="sm">
                      {a.included ? "Bestätigt" : "Warteliste"}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === "ergebnisse" && termin.type === "spieltag" && (
          <SpieltagResultsEditor
            terminId={termin.id}
            participantIds={participants.map((p) => p.user_id)}
            teamGroupIds={termin.register_groups}
          />
        )}

        {activeTab === "gruppen" && showCourtGroups && (
          <CourtGroupsEditor
            terminId={termin.id}
            clubGroupId={
              termin.register_groups.length === 1 && termin.register_groups[0] !== "all"
                ? termin.register_groups[0]
                : null
            }
            participants={participants.map((p) => ({ user_id: p.user_id, name: p.name }))}
            publishedAt={termin.court_groups_published_at}
            termin={termin}
            lateIds={participants.filter((p) => isNachruecker(p.created_at, termin)).map((p) => p.user_id)}
          />
        )}

        <DeleteTerminButton terminId={termin.id} title={displayTitle} />
      </PageBody>

      <div style={{ position: "fixed", top: 0, left: -9999, pointerEvents: "none" }}>
        <TerminExportCard
          ref={exportRef}
          termin={termin}
          shortCode={terminShortCode(termin, groups)}
          priceLabel={formatPrice(termin.price)}
          courtsLabel={courtsLabel}
          freeHint={freeHint}
          participants={participants.map((p) => p.name)}
          waitlist={waitlist.map((p) => p.name)}
        />
      </div>
    </>
  );
}
