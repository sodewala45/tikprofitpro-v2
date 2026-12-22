// src/pages/AdminJourney.tsx  (replaces the existing file) -> route: /admin/journey
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

const BASE_URL = "https://api.tikprofitpro.shop";

type Step = { label: string; event: string; count: number; pct_of_prev: number | null };
type UserRow = { email: string; first_seen: string; last_seen: string; events: number; last_event: string; furthest_step: string; paid: boolean };
type Recent = { created_at: string; actor: string; event: string; path: string | null; props: Record<string, unknown> };
type BySource = { source: string; channel: string; visited: number; signed_up: number; paid: number };
type ByChannel = { channel: string; visited: number; signed_up: number; paid: number };
type Journey = { days: number; total_events: number; truncated: boolean; funnel: Step[]; by_source: BySource[]; by_channel: ByChannel[]; daily: { day: string; visits: number; signups: number }[]; users: UserRow[]; recent: Recent[] };

type Err = { ok: false; error: string };
type Ga4 = { ok: true; totals: { users: number; sessions: number; new_users: number; engagement_rate: number };
  daily: { day: string; users: number; sessions: number }[];
  channels: { channel: string; sessions: number; engagement_rate: number }[];
  landing: { page: string; sessions: number; engagement_rate: number; new_users: number }[];
  countries: { country: string; sessions: number }[];
  sources: { source: string; channel: string; sessions: number; engagement_rate: number }[] } | Err;
type GscRow = { clicks: number; impressions: number; ctr: number; position: number };
type Gsc = { ok: true; range: { start: string; end: string }; totals: GscRow;
  daily: { day: string; clicks: number; impressions: number }[];
  queries: (GscRow & { query: string })[]; opportunities: (GscRow & { query: string })[];
  pages: (GscRow & { page: string })[]; countries: (GscRow & { country: string })[] } | Err;
type Traffic = { days: number; ga4: Ga4; gsc: Gsc };

const ago = (iso: string) => {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 60) return `${m}m ago`;
  if (m < 1440) return `${Math.round(m / 60)}h ago`;
  return `${Math.round(m / 1440)}d ago`;
};
const daysSince = (iso: string) => (Date.now() - new Date(iso).getTime()) / 86400000;
const n = (v: number) => v.toLocaleString();
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 1000) / 10}%` : "0%");
const shortUrl = (u: string) => u.replace(/^https?:\/\/[^/]+/, "") || "/";

const SRC_LABEL: Record<string, string> = {
  linkedin: "LinkedIn", facebook: "Facebook", instagram: "Instagram", tiktok: "TikTok", x: "X (Twitter)",
  reddit: "Reddit", youtube: "YouTube", discord: "Discord", whatsapp: "WhatsApp", pinterest: "Pinterest",
  telegram: "Telegram", threads: "Threads", snapchat: "Snapchat", quora: "Quora", google: "Google",
  bing: "Bing", duckduckgo: "DuckDuckGo", yahoo: "Yahoo", direct: "Direct", unknown: "Unknown",
};
const label = (s: string) => SRC_LABEL[s] ?? s;

const LINK_PLATFORMS = ["linkedin", "facebook", "instagram", "tiktok", "x", "reddit", "youtube", "discord", "whatsapp"];

const LinkBuilder = () => {
  const [page, setPage] = useState("https://tikprofitpro.shop/");
  const [campaign, setCampaign] = useState("bio-link");
  const [copied, setCopied] = useState("");
  const build = (src: string) => {
    try {
      const u = new URL(page);
      u.searchParams.set("utm_source", src);
      u.searchParams.set("utm_medium", "social");
      u.searchParams.set("utm_campaign", campaign.trim().toLowerCase().replace(/\s+/g, "-") || "post");
      return u.toString();
    } catch {
      return "";
    }
  };
  const copy = (src: string) => {
    const link = build(src);
    if (!link) return;
    navigator.clipboard.writeText(link).then(() => {
      setCopied(src);
      setTimeout(() => setCopied(""), 1500);
    });
  };
  return (
    <Panel title="Tracked links"
      hint="Social apps often hide where a click came from. Use these links in your bios and posts and every visit is counted under the right platform.">
      <div className="mb-4 grid gap-3 md:grid-cols-2">
        <label className="text-xs text-muted-foreground">Page to link to
          <input value={page} onChange={(e) => setPage(e.target.value)} className="mt-1 h-9 w-full rounded-md border border-border bg-card px-3 text-sm text-foreground" />
        </label>
        <label className="text-xs text-muted-foreground">Campaign name
          <input value={campaign} onChange={(e) => setCampaign(e.target.value)} className="mt-1 h-9 w-full rounded-md border border-border bg-card px-3 text-sm text-foreground" />
        </label>
      </div>
      {!build("linkedin") && <p className="mb-2 text-xs text-destructive">Enter a full address, starting with https://</p>}
      <ul className="space-y-2">
        {LINK_PLATFORMS.map((p) => (
          <li key={p} className="flex items-center justify-between gap-3 text-sm">
            <span className="w-24 shrink-0 font-medium">{label(p)}</span>
            <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">{build(p)}</span>
            <button onClick={() => copy(p)} className="h-8 shrink-0 rounded-md border border-border px-3 text-xs hover:bg-muted">
              {copied === p ? "Copied" : "Copy"}
            </button>
          </li>
        ))}
      </ul>
    </Panel>
  );
};

const Panel = ({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) => (
  <section className="rounded-xl border border-border bg-card p-5">
    <h2 className="font-semibold">{title}</h2>
    {hint && <p className="mb-3 mt-0.5 text-xs text-muted-foreground">{hint}</p>}
    {!hint && <div className="mb-3" />}
    {children}
  </section>
);

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-xl border border-border bg-card p-4">
    <div className="text-xs text-muted-foreground">{label}</div>
    <div className="mt-1 text-2xl font-semibold tabular-nums">{value}</div>
  </div>
);

const Bars = ({ values, label }: { values: number[]; label: string }) => {
  const max = Math.max(1, ...values);
  return (
    <div aria-label={label} className="flex h-16 items-end gap-0.5">
      {values.map((v, i) => (
        <div key={i} title={String(v)} className="flex-1 rounded-sm bg-muted-foreground/80 transition-colors hover:bg-muted-foreground" style={{ height: `${Math.max(3, (v / max) * 100)}%` }} />
      ))}
    </div>
  );
};

const Table = ({ head, rows, empty }: { head: string[]; rows: (string | number)[][]; empty: string }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-sm">
      <thead className="text-left text-muted-foreground">
        <tr>{head.map((h, i) => <th key={h} className={`pb-2 ${i > 0 ? "text-right" : ""}`}>{h}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} className="border-t border-border">
            {r.map((c, j) => <td key={j} className={`py-1.5 ${j > 0 ? "text-right tabular-nums" : "max-w-[260px] truncate"}`}>{c}</td>)}
          </tr>
        ))}
        {rows.length === 0 && <tr><td colSpan={head.length} className="py-4 text-center text-muted-foreground">{empty}</td></tr>}
      </tbody>
    </table>
  </div>
);

const SourceError = ({ name, error }: { name: string; error: string }) => {
  let fix = "Check the Render logs for details.";
  if (/not set/i.test(error)) fix = "Set the missing variable in Render, then redeploy.";
  else if (/403|permission/i.test(error)) fix = `Add the service account email as a user in ${name}, then reload.`;
  else if (/401|invalid_grant|credentials/i.test(error)) fix = "The service account JSON is wrong or expired. Paste it again in Render.";
  return (
    <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm">
      <div className="font-medium text-destructive">{name} did not load</div>
      <div className="mt-1 break-words text-xs text-muted-foreground">{error}</div>
      <div className="mt-1 text-xs">{fix}</div>
    </div>
  );
};

export default function AdminJourney() {
  const [key, setKey] = useState(sessionStorage.getItem("tpp_admin_key") ?? "");
  const [days, setDays] = useState(30);
  const [tab, setTab] = useState<"journey" | "traffic" | "links">("journey");
  const [data, setData] = useState<Journey | null>(null);
  const [traffic, setTraffic] = useState<Traffic | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const get = async (path: string) => {
    const res = await fetch(`${BASE_URL}${path}`, { headers: { "X-Admin-Key": key } });
    if (!res.ok) throw new Error(res.status === 403 ? "Wrong admin key." : await res.text());
    sessionStorage.setItem("tpp_admin_key", key);
    return res.json();
  };

  const load = async (refresh = false) => {
    if (!key) return;
    setLoading(true);
    setError("");
    try {
      if (tab === "journey") setData(await get(`/admin/journey?days=${days}`));
      else if (tab === "traffic") setTraffic(await get(`/admin/traffic?days=${days}${refresh ? "&refresh=1" : ""}`));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (key) load(); /* eslint-disable-next-line */ }, [days, tab]);

  const top = data?.funnel[0]?.count || 1;
  const stalled = data?.users.filter((u) => !u.paid && daysSince(u.last_seen) > 3) ?? [];
  const ga = traffic?.ga4;
  const gsc = traffic?.gsc;

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">User journey</h1>
          <p className="text-sm text-muted-foreground">From search result to paid, in one place.</p>
        </div>
        <div className="flex gap-2">
          <input type="password" value={key} onChange={(e) => setKey(e.target.value)} placeholder="Admin key"
            className="h-9 rounded-md border border-border bg-card px-3 text-sm" />
          <select value={days} onChange={(e) => setDays(Number(e.target.value))}
            className="h-9 rounded-md border border-border bg-card px-2 text-sm">
            {[7, 30, 90].map((d) => <option key={d} value={d}>Last {d} days</option>)}
          </select>
          <button onClick={() => load(true)} className="h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">Load</button>
        </div>
      </div>

      <div className="flex gap-6 border-b border-border">
        {([["journey", "Product journey"], ["traffic", "Traffic and search"], ["links", "Tracked links"]] as const).map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)}
            className={`-mb-px h-10 border-b-2 text-sm font-medium ${tab === id ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
            {label}
          </button>
        ))}
      </div>

      {loading && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
      {error && <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">{error}</div>}

      {/* ═════════ PRODUCT JOURNEY ═════════ */}
      {tab === "journey" && data && (
        <>
          {data.truncated && <p className="text-xs text-amber-400">Showing the newest 20,000 events only. Pick a shorter range.</p>}

          <Panel title="Funnel">
            <div className="space-y-3">
              {data.funnel.map((s) => (
                <div key={s.event}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span>{s.label}</span>
                    <span className="text-muted-foreground">{s.count}{s.pct_of_prev !== null && ` (${s.pct_of_prev}% of previous step)`}</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted"><div className="h-2 rounded-full bg-primary" style={{ width: `${(s.count / top) * 100}%` }} /></div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="Conversion by channel" hint="Where each visitor first came from. Visitors seen before source tracking went live show as Unknown.">
            <Table head={["Channel", "Visitors", "Signups", "Signup rate", "Paid"]} empty="No data yet."
              rows={(data.by_channel ?? []).map((c) => [c.channel, c.visited, c.signed_up, pct(c.signed_up, c.visited), c.paid])} />
          </Panel>

          <Panel title="Conversion by source" hint="One row per platform. LinkedIn, Facebook, Instagram and TikTok visits are grouped even when the app hides the referrer, if the link carries a tracking tag.">
            <Table head={["Source", "Channel", "Visitors", "Signups", "Signup rate", "Paid"]} empty="No data yet."
              rows={(data.by_source ?? []).map((s) => [label(s.source), s.channel, s.visited, s.signed_up, pct(s.signed_up, s.visited), s.paid])} />
          </Panel>

          <Panel title={`Stalled users (${stalled.length})`} hint="Signed up, not paid, silent for more than 3 days. Email these first.">
            {stalled.length === 0 ? <p className="text-sm text-muted-foreground">None right now.</p> : (
              <ul className="space-y-1 text-sm">
                {stalled.map((u) => (
                  <li key={u.email} className="flex justify-between">
                    <span>{u.email}</span>
                    <span className="text-muted-foreground">stopped at "{u.furthest_step}", {ago(u.last_seen)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <section className="overflow-hidden rounded-xl border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/30 text-left text-muted-foreground">
                <tr><th className="p-3">User</th><th className="p-3">Furthest step</th><th className="p-3">Events</th><th className="p-3">Last seen</th><th className="p-3">Last event</th></tr>
              </thead>
              <tbody>
                {data.users.map((u) => (
                  <tr key={u.email} className="border-t border-border">
                    <td className="p-3 font-medium">{u.email}</td>
                    <td className="p-3">{u.paid ? "Paid" : u.furthest_step}</td>
                    <td className="p-3">{u.events}</td>
                    <td className="p-3 text-muted-foreground">{ago(u.last_seen)}</td>
                    <td className="p-3 text-muted-foreground">{u.last_event}</td>
                  </tr>
                ))}
                {data.users.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-muted-foreground">No signed-in activity yet.</td></tr>}
              </tbody>
            </table>
          </section>

          <div className="grid gap-6 md:grid-cols-2">
            <Panel title="Daily visitors and signups">
              <Table head={["Day", "Visitors", "Signups"]} empty="No data yet."
                rows={[...data.daily].reverse().slice(0, 14).map((d) => [d.day, d.visits, d.signups])} />
            </Panel>
            <Panel title="Live activity">
              <ul className="max-h-80 space-y-2 overflow-auto text-sm">
                {data.recent.map((r, i) => (
                  <li key={i} className="flex justify-between gap-3">
                    <span className="truncate"><b>{r.event}</b> by {r.actor.includes("@") ? r.actor : "visitor"} {r.path && <span className="text-muted-foreground">on {r.path}</span>}</span>
                    <span className="shrink-0 text-muted-foreground">{ago(r.created_at)}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        </>
      )}

      {tab === "links" && <LinkBuilder />}

      {/* ═════════ TRAFFIC AND SEARCH ═════════ */}
      {tab === "traffic" && traffic && (
        <>
          <h2 className="text-lg font-semibold">Google Search Console</h2>
          {gsc && !gsc.ok && <SourceError name="Search Console" error={gsc.error} />}
          {gsc && gsc.ok && (
            <>
              <p className="-mt-3 text-xs text-muted-foreground">{gsc.range.start} to {gsc.range.end}. Search Console data lags about 2 days.</p>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                <Stat label="Clicks" value={n(gsc.totals.clicks)} />
                <Stat label="Impressions" value={n(gsc.totals.impressions)} />
                <Stat label="Click-through rate" value={`${gsc.totals.ctr}%`} />
                <Stat label="Average position" value={String(gsc.totals.position)} />
              </div>
              <Panel title="Clicks per day"><Bars label="Clicks per day" values={gsc.daily.map((d) => d.clicks)} /></Panel>
              <div className="grid gap-6 md:grid-cols-2">
                <Panel title="Top search queries">
                  <Table head={["Query", "Clicks", "Impr.", "Pos."]} empty="No queries yet."
                    rows={gsc.queries.map((q) => [q.query, q.clicks, n(q.impressions), q.position])} />
                </Panel>
                <Panel title="Page 2 opportunities" hint="Queries ranking 8 to 20 with at least 20 impressions. A better title or a stronger page can move these to page 1.">
                  <Table head={["Query", "Impr.", "CTR", "Pos."]} empty="Nothing in the 8 to 20 range yet."
                    rows={gsc.opportunities.map((q) => [q.query, n(q.impressions), `${q.ctr}%`, q.position])} />
                </Panel>
                <Panel title="Top pages in search">
                  <Table head={["Page", "Clicks", "Impr.", "Pos."]} empty="No pages yet."
                    rows={gsc.pages.map((p) => [shortUrl(p.page), p.clicks, n(p.impressions), p.position])} />
                </Panel>
                <Panel title="Countries in search">
                  <Table head={["Country", "Clicks", "Impr."]} empty="No data yet."
                    rows={gsc.countries.map((c) => [c.country.toUpperCase(), c.clicks, n(c.impressions)])} />
                </Panel>
              </div>
            </>
          )}

          <h2 className="pt-2 text-lg font-semibold">Google Analytics 4</h2>
          {ga && !ga.ok && <SourceError name="Google Analytics" error={ga.error} />}
          {ga && ga.ok && (
            <>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                <Stat label="Users" value={n(ga.totals.users)} />
                <Stat label="Sessions" value={n(ga.totals.sessions)} />
                <Stat label="New users" value={n(ga.totals.new_users)} />
                <Stat label="Engagement rate" value={`${ga.totals.engagement_rate}%`} />
              </div>
              <Panel title="Sessions per day"><Bars label="Sessions per day" values={ga.daily.map((d) => d.sessions)} /></Panel>
              <div className="grid gap-6 md:grid-cols-2">
                <Panel title="Traffic by platform" hint="GA4 sources folded into one row per platform.">
                  <Table head={["Source", "Channel", "Sessions", "Engaged"]} empty="No data yet."
                    rows={(ga.sources ?? []).map((s) => [label(s.source), s.channel, n(s.sessions), `${s.engagement_rate}%`])} />
                </Panel>
                <Panel title="Where visitors come from">
                  <Table head={["Channel", "Sessions", "Engaged"]} empty="No data yet."
                    rows={ga.channels.map((c) => [c.channel, n(c.sessions), `${c.engagement_rate}%`])} />
                </Panel>
                <Panel title="Top landing pages">
                  <Table head={["Page", "Sessions", "New users", "Engaged"]} empty="No data yet."
                    rows={ga.landing.map((p) => [p.page, n(p.sessions), n(p.new_users), `${p.engagement_rate}%`])} />
                </Panel>
                <Panel title="Countries">
                  <Table head={["Country", "Sessions"]} empty="No data yet."
                    rows={ga.countries.map((c) => [c.country, n(c.sessions)])} />
                </Panel>
              </div>
            </>
          )}
          <p className="text-xs text-muted-foreground">Cached for 15 minutes. The Load button forces a fresh pull.</p>
        </>
      )}
    </div>
  );
}
