import { useRef, useState } from "react";
import Icon from "./icons";
import type { IconName } from "./icons";
import { ACCENTS, STYLE_LABELS, formatDuration, formatHours } from "./config";
import type { Account, PlanInfo, ResponseStyle } from "./config";

type Tab = "credits" | "profile" | "security" | "custom";

interface SettingsPanelProps {
  email: string;
  plan: PlanInfo;
  account: Account;
  now: number;
  onChange: (patch: Partial<Account>) => void;
  onClose: () => void;
  onOpenPlans: () => void;
  onClearChat: () => void;
}

const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: "credits", label: "Credite", icon: "coin" },
  { id: "profile", label: "Profil", icon: "user" },
  { id: "security", label: "Securitate", icon: "shield" },
  { id: "custom", label: "Personalizare", icon: "palette" },
];

function resizeImage(file: File, size = 256): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("image"));
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("canvas"));
          return;
        }
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function Toggle({ on, color, onClick }: { on: boolean; color: string; onClick: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={onClick}
      className="relative h-6 w-11 shrink-0 rounded-full transition"
      style={{ background: on ? color : "rgba(255,255,255,0.15)" }}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${
          on ? "left-[22px]" : "left-0.5"
        }`}
      />
    </button>
  );
}

function Avatar({ account, email, size }: { account: Account; email: string; size: number }) {
  const label = (account.name || email).charAt(0).toUpperCase();
  if (account.avatar) {
    return (
      <img
        src={account.avatar}
        alt="Profil"
        style={{ width: size, height: size }}
        className="rounded-full object-cover"
      />
    );
  }
  return (
    <div
      style={{ width: size, height: size, fontSize: size / 2.4 }}
      className="flex items-center justify-center rounded-full bg-white/10 font-bold"
    >
      {label}
    </div>
  );
}

export default function SettingsPanel({
  email,
  plan,
  account,
  now,
  onChange,
  onClose,
  onOpenPlans,
  onClearChat,
}: SettingsPanelProps) {
  const [tab, setTab] = useState<Tab>("credits");
  const [photoError, setPhotoError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const accent = ACCENTS.find((a) => a.id === account.accent)?.color ?? ACCENTS[0].color;
  const pct = Math.min(100, Math.round((account.credits / plan.credits) * 100));
  const remainingMs = account.resetAt === null ? 0 : Math.max(0, account.resetAt - now);

  async function handlePhoto(file: File | undefined) {
    if (!file) return;
    setPhotoError("");
    if (!file.type.startsWith("image/")) {
      setPhotoError("Alege un fișier imagine.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setPhotoError("Imaginea e prea mare (maxim 8 MB).");
      return;
    }
    try {
      const data = await resizeImage(file);
      onChange({ avatar: data });
    } catch {
      setPhotoError("Nu am putut citi imaginea.");
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-3"
      onClick={onClose}
    >
      <div
        className="flex h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0d121c] text-white md:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        <nav className="flex shrink-0 gap-1 overflow-x-auto border-b border-white/10 p-3 md:w-56 md:flex-col md:border-b-0 md:border-r">
          <div className="hidden items-center gap-3 px-2 pb-4 md:flex">
            <Avatar account={account} email={email} size={40} />
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold">
                {account.name || email.split("@")[0]}
              </div>
              <div className="text-xs text-gray-400">{plan.name}</div>
            </div>
          </div>

          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className="flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2 text-sm transition hover:bg-white/5"
                style={active ? { background: `${accent}22`, color: accent } : undefined}
              >
                <Icon name={t.icon} size={18} />
                {t.label}
              </button>
            );
          })}

          <button
            onClick={onOpenPlans}
            className="flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2 text-sm text-amber-300 transition hover:bg-white/5 md:mt-2"
          >
            <Icon name="crown" size={18} />
            Planuri
          </button>
        </nav>

        <section className="relative flex-1 overflow-y-auto p-6">
          <button
            onClick={onClose}
            className="absolute right-4 top-4 rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white"
            aria-label="Închide"
          >
            <Icon name="close" size={18} />
          </button>

          {tab === "credits" && (
            <div>
              <h2 className="mb-6 text-xl font-bold">Credite</h2>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <div className="flex items-end gap-2">
                  <span className="text-5xl font-bold" style={{ color: accent }}>
                    {account.credits}
                  </span>
                  <span className="mb-2 text-gray-400">/ {plan.credits} credite</span>
                </div>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${pct}%`, background: accent }}
                  />
                </div>
                {account.resetAt !== null && (
                  <p className="mt-4 flex items-center gap-2 text-sm text-amber-300">
                    <Icon name="clock" size={16} />
                    Se reîncarcă în {formatDuration(remainingMs)}
                  </p>
                )}
              </div>

              <div className="mt-6 space-y-3 text-sm text-gray-300">
                <div className="flex justify-between rounded-lg bg-white/5 px-4 py-3">
                  <span className="text-gray-400">Plan curent</span>
                  <b>{plan.name}</b>
                </div>
                <div className="flex justify-between rounded-lg bg-white/5 px-4 py-3">
                  <span className="text-gray-400">Reîncărcare după epuizare</span>
                  <b>{formatHours(plan.cooldownHours)}</b>
                </div>
                <div className="rounded-lg bg-white/5 px-4 py-3 text-gray-400">
                  Un mesaj costă 1 credit, plus 1 credit la fiecare 100 de caractere scrise.
                  Răspunsurile lungi costă în plus 1 credit la fiecare 250 de caractere.
                </div>
              </div>

              <button
                onClick={onOpenPlans}
                className="mt-6 flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-3 text-sm font-semibold text-black hover:bg-amber-400"
              >
                <Icon name="crown" size={18} />
                Schimbă planul
              </button>
            </div>
          )}

          {tab === "profile" && (
            <div>
              <h2 className="mb-6 text-xl font-bold">Profil</h2>

              <div className="flex items-center gap-5">
                <div className="relative">
                  <Avatar account={account} email={email} size={96} />
                  <button
                    onClick={() => fileRef.current?.click()}
                    className="absolute -bottom-1 -right-1 rounded-full border border-white/20 bg-[#0d121c] p-2 hover:bg-white/10"
                    aria-label="Schimbă poza"
                  >
                    <Icon name="camera" size={16} />
                  </button>
                </div>
                <div className="space-y-2">
                  <button
                    onClick={() => fileRef.current?.click()}
                    className="rounded-lg border border-white/15 px-4 py-2 text-sm hover:bg-white/5"
                  >
                    Încarcă poză
                  </button>
                  {account.avatar && (
                    <button
                      onClick={() => onChange({ avatar: null })}
                      className="block text-sm text-red-400 hover:text-red-300"
                    >
                      Șterge poza
                    </button>
                  )}
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    void handlePhoto(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </div>
              {photoError && <p className="mt-3 text-sm text-red-400">{photoError}</p>}

              <div className="mt-8 space-y-5">
                <label className="block">
                  <span className="mb-2 block text-sm text-gray-400">Nume afișat</span>
                  <input
                    value={account.name}
                    onChange={(e) => onChange({ name: e.target.value.slice(0, 40) })}
                    placeholder={email.split("@")[0]}
                    className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none focus:border-white/30"
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm text-gray-400">Email</span>
                  <input
                    value={email}
                    readOnly
                    className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-gray-400 outline-none"
                  />
                </label>
              </div>
              <p className="mt-4 text-xs text-gray-500">
                Poza și numele sunt salvate doar în acest browser.
              </p>
            </div>
          )}

          {tab === "security" && (
            <div>
              <h2 className="mb-6 text-xl font-bold">Securitate</h2>

              <div className="flex items-center justify-between gap-4 rounded-xl bg-white/5 p-5">
                <div className="flex items-start gap-4">
                  <span style={{ color: accent }}>
                    <Icon name="shield" size={22} />
                  </span>
                  <div>
                    <div className="font-semibold">Verificare în 2 pași</div>
                    <div className="mt-1 text-sm text-gray-400">
                      Cere un cod suplimentar la autentificare.
                    </div>
                  </div>
                </div>
                <Toggle
                  on={account.twoFA}
                  color={accent}
                  onClick={() => onChange({ twoFA: !account.twoFA })}
                />
              </div>

              <div className="mt-4 flex items-start gap-4 rounded-xl bg-white/5 p-5">
                <span style={{ color: accent }}>
                  <Icon name="lock" size={22} />
                </span>
                <div>
                  <div className="font-semibold">Sesiune activă</div>
                  <div className="mt-1 text-sm text-gray-400">
                    Rămâi conectat pe acest browser până apeși „Ieșire".
                  </div>
                </div>
              </div>

              <div className="mt-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
                Atenție: site-ul nu are încă server de conturi, deci această setare este doar
                demonstrativă și nu protejează contul. Pentru verificare în 2 pași reală e nevoie
                de un serviciu de autentificare (de exemplu Firebase sau Supabase).
              </div>
            </div>
          )}

          {tab === "custom" && (
            <div>
              <h2 className="mb-6 text-xl font-bold">Personalizare</h2>

              <div className="mb-6">
                <div className="mb-3 text-sm text-gray-400">Culoare principală</div>
                <div className="flex gap-3">
                  {ACCENTS.map((a) => (
                    <button
                      key={a.id}
                      onClick={() => onChange({ accent: a.id })}
                      title={a.label}
                      className="flex h-9 w-9 items-center justify-center rounded-full border-2 transition"
                      style={{
                        background: a.color,
                        borderColor: account.accent === a.id ? "#fff" : "transparent",
                      }}
                    >
                      {account.accent === a.id && <Icon name="check" size={16} />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <div className="mb-3 text-sm text-gray-400">Stilul răspunsurilor</div>
                <div className="flex gap-2">
                  {(Object.keys(STYLE_LABELS) as ResponseStyle[]).map((s) => {
                    const active = account.style === s;
                    return (
                      <button
                        key={s}
                        onClick={() => onChange({ style: s })}
                        className="rounded-lg border px-4 py-2 text-sm transition"
                        style={{
                          borderColor: active ? accent : "rgba(255,255,255,0.1)",
                          background: active ? `${accent}22` : "transparent",
                          color: active ? accent : undefined,
                        }}
                      >
                        {STYLE_LABELS[s]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mb-6 flex items-center justify-between gap-4 rounded-xl bg-white/5 p-5">
                <div className="flex items-start gap-4">
                  <span style={{ color: accent }}>
                    <Icon name="bell" size={22} />
                  </span>
                  <div>
                    <div className="font-semibold">Alertă credite puține</div>
                    <div className="mt-1 text-sm text-gray-400">
                      Butonul de setări devine roșu când mai ai puține credite.
                    </div>
                  </div>
                </div>
                <Toggle
                  on={account.alerts}
                  color={accent}
                  onClick={() => onChange({ alerts: !account.alerts })}
                />
              </div>

              <button
                onClick={() => {
                  if (window.confirm("Ștergi toată conversația?")) onClearChat();
                }}
                className="flex items-center gap-2 rounded-lg border border-red-500/40 px-4 py-2 text-sm text-red-400 hover:bg-red-500/10"
              >
                <Icon name="trash" size={16} />
                Șterge conversația
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
