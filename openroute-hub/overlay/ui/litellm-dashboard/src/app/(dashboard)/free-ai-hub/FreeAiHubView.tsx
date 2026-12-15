"use client";

import { useEffect, useRef, useState } from "react";
import { getProxyBaseUrl } from "@/components/networking";
import { Globe, Orbit } from "./components/Globe";
import { HUB_CSS } from "./components/styles";
import { HUB_FALLBACK, HUB_GROUP, HUB_KEY_ALIAS, type ChatResult, hubRoute, useFreeHub } from "./hooks/useFreeHub";

type TrafficRow = { id: string; at: string; model: string; network: string; latencyMs: number; status: string; ok: boolean };

function percentile(values: number[], p: number) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return sorted[index] ?? 0;
}

const stamp = (d = new Date()) => d.toISOString().replace("T", " ").slice(0, 19) + "Z";

export default function FreeAiHubView({ accessToken }: { accessToken: string | null; userRole?: string | null }) {
  const hub = useFreeHub(accessToken);
  const [playing, setPlaying] = useState(false);
  const [tick, setTick] = useState(0);
  const [pctKey, setPctKey] = useState<"P50" | "P90">("P50");
  const [model, setModel] = useState(HUB_GROUP);
  const [prompt, setPrompt] = useState("Say hello from the free AI hub in one short sentence.");
  const [busy, setBusy] = useState(false);
  const [reply, setReply] = useState<ChatResult | null>(null);
  const [rows, setRows] = useState<TrafficRow[]>([]);
  const [samples, setSamples] = useState<number[]>([]);
  const [probe, setProbe] = useState(false);
  const [showCurl, setShowCurl] = useState(false);
  const [copied, setCopied] = useState(false);
  const busyRef = useRef(false);

  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setTick((t) => t + 1), 1600);
    return () => clearInterval(timer);
  }, [playing]);

  const record = (result: ChatResult, signal: string) => {
    setSamples((prev) => [result.latencyMs, ...prev].slice(0, 200));
    setRows((prev) =>
      [
        {
          id: `${Date.now()}-${Math.random()}`,
          at: stamp(),
          model: `${signal} · ${result.model}`,
          network: result.deployment,
          latencyMs: result.latencyMs,
          status: result.ok ? "job.completed" : `job.failed ${result.status || ""}`.trim(),
          ok: result.ok,
        },
        ...prev,
      ].slice(0, 80),
    );
  };

  const send = async (target: string, content: string, signal: string) => {
    if (!accessToken || busyRef.current) return null;
    busyRef.current = true;
    setBusy(true);
    try {
      const result = await hub.chat(target, content);
      record(result, signal);
      return result;
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  useEffect(() => {
    if (!probe || !accessToken) return;
    const run = () => void send(HUB_GROUP, "Reply with exactly OK", "probe");
    const first = setTimeout(run, 800);
    const timer = setInterval(run, 30000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [probe, accessToken]);

  const cards = hub.models.slice(0, 4);
  const p50 = percentile(samples, 50);
  const p90 = percentile(samples, 90);
  const shown = pctKey === "P50" ? p50 : p90;
  const width = Math.max(8, Math.min(96, shown / 20));
  const okCount = rows.filter((r) => r.ok).length;
  const base = getProxyBaseUrl().replace(/\/$/, "");
  const curl = `curl -s ${base}/v1/chat/completions \\\n  -H "Authorization: Bearer $LITELLM_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{"model":"${HUB_GROUP}","fallbacks":["${HUB_FALLBACK}"],"messages":[{"role":"user","content":"Say OK"}]}'`;

  return (
    <div className="p-4">
      <style>{HUB_CSS}</style>
      <main className="fah-root">
        <header className="fah-header">
          <div>
            <span className="fah-mark">↗</span> <strong>FREE AI HUB</strong>
            <span> Global Compute Department · LiteLLM {HUB_GROUP}</span>
          </div>
          <span className="fah-status">
            {hub.reachable ? `LIVE · ${hub.models.length} FREE MODELS · ${hub.groupSize} IN ${HUB_GROUP.toUpperCase()}` : hub.loaded ? "PROXY UNREACHABLE" : "CONNECTING"}
          </span>
          <a href="https://github.com/techfundoffice/free-ai-inference-hub" target="_blank" rel="noreferrer">
            Hub repo ↗
          </a>
        </header>

        <section className="fah-overview" aria-label="Compute network overview">
          <Globe playing={playing} tick={tick} />
          <div className="fah-latency">
            <div className="fah-heading">
              <h1>Time to compute</h1>
              <div className="fah-pct">
                {(["P50", "P90"] as const).map((p) => (
                  <button key={p} aria-pressed={pctKey === p} onClick={() => setPctKey(p)}>
                    <span className="fah-square" />
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <div className="fah-chart">
              <div className="fah-line" style={{ width: `${width}%` }}>
                <span />
              </div>
              <div className="fah-line legacy" style={{ width: `${Math.max(8, width * 0.72)}%` }}>
                <span />
              </div>
              <div className="fah-axis">
                <i />
                <i />
                <i />
                <i />
                <i />
              </div>
            </div>
            <div className="fah-ltable">
              <span />
              <span>Network</span>
              <span className="fah-muted">rpm</span>
              {hub.models.slice(0, 5).map((m) => (
                <div className="fah-ltable-row" key={m.name}>
                  <span title={m.upstream}>{m.name}</span>
                  <span>{m.provider}</span>
                  <span className="fah-muted">{m.rpm ?? "—"}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="fah-networks">
            {cards.map((m, i) => (
              <button
                className={`fah-card ${model === m.name ? "selected" : ""}`}
                key={m.name}
                aria-pressed={model === m.name}
                onClick={() => setModel((cur) => (cur === m.name ? HUB_GROUP : m.name))}
                title={`Use ${m.name} for test chats`}
              >
                <Orbit index={i} active={playing} />
                <span>{m.name}</span>
                <span className="fah-muted">
                  {m.provider} · {hubRoute(m) === "group" ? HUB_GROUP : hubRoute(m)}
                </span>
              </button>
            ))}
          </div>
        </section>

        <form
          className="fah-chat"
          onSubmit={(e) => {
            e.preventDefault();
            void send(model, prompt, "chat").then((r) => r && setReply(r));
          }}
        >
          <span>&gt;</span>
          <select value={model} onChange={(e) => setModel(e.target.value)} aria-label="Model">
            <option value={HUB_GROUP}>{HUB_GROUP} (auto + fallback)</option>
            {hub.models.map((m) => (
              <option key={m.name} value={m.name}>
                {m.name}
              </option>
            ))}
          </select>
          <input value={prompt} onChange={(e) => setPrompt(e.target.value)} aria-label="Prompt" />
          <button type="submit" disabled={busy || !accessToken || !prompt.trim()}>
            {busy ? "Computing…" : "Run"}
          </button>
        </form>
        {reply && (
          <div className="fah-reply">
            <span className={reply.ok ? "fah-ok" : "fah-bad"}>
              [{reply.ok ? "ok" : "error"} · {reply.model} via {reply.deployment} · {reply.latencyMs}ms · ${reply.cost}]
            </span>
            {"\n"}
            {reply.text}
          </div>
        )}

        <section className="fah-traffic" aria-label="Hub activity">
          <div className="fah-thead">
            <span>Timestamp</span>
            <span>Signal · model</span>
            <span>Compute network</span>
            <span>API latency</span>
            <span>Seconds</span>
            <span>Status</span>
          </div>
          {rows.length === 0 && <div className="fah-muted">No traffic yet. Run a chat or turn the probe on.</div>}
          {rows.slice(0, 40).map((row) => (
            <div className="fah-trow" key={row.id}>
              <span>{row.at}</span>
              <span>{row.model}</span>
              <span>{row.network}</span>
              <span>{row.latencyMs}ms</span>
              <span>{(row.latencyMs / 1000).toFixed(2)}s</span>
              <span className={row.ok ? "fah-ok" : "fah-bad"}>{row.status}</span>
            </div>
          ))}
        </section>

        <section className="fah-stats" aria-label="Hub statistics">
          <div className="fah-metrics">
            <div><span>Proxy</span><span>{hub.reachable ? "live" : "connecting"}</span></div>
            <div><span>Free models</span><span>{hub.models.length}</span></div>
            <div><span>{HUB_GROUP} deployments</span><span>{hub.groupSize}</span></div>
            <div><span>Completed / total</span><span>{okCount} / {rows.length}</span></div>
            <div><span>{pctKey} latency</span><span>{shown ? `${shown}ms` : "—"}</span></div>
          </div>
          <div className="fah-metrics">
            <div><span>Key alias</span><span>{HUB_KEY_ALIAS}</span></div>
            <div><span>Key spend</span><span>{hub.keySpend === null ? "—" : `$${hub.keySpend.toFixed(4)}`}</span></div>
            <div><span>Key budget</span><span>{hub.keyBudget === null ? "—" : `$${hub.keyBudget}`}</span></div>
            <div><span>Fallback</span><span>{HUB_FALLBACK}</span></div>
            <div><span>Last reply</span><span>{reply ? reply.text.slice(0, 40) : "—"}</span></div>
          </div>
          <div className="fah-metrics">
            {hub.models.slice(0, 5).map((m) => (
              <div key={m.name}><span>{m.provider}</span><span>{hubRoute(m) === "group" ? "open" : hubRoute(m)}</span></div>
            ))}
          </div>
        </section>

        <footer className="fah-footer">
          <div>
            <button onClick={() => setPlaying((p) => !p)}>{playing ? "Pause" : "Play"}</button>
            <button onClick={() => setProbe((p) => !p)}>Probe (30s): {probe ? "On" : "Off"}</button>
            <button onClick={() => void hub.refresh()}>Refresh</button>
          </div>
          <div>
            <button
              onClick={() => {
                setCopied(false);
                setShowCurl(true);
              }}
            >
              Try: Curl
            </button>
          </div>
        </footer>
      </main>

      {showCurl && (
        <div className="fah-modal-bg" onClick={() => setShowCurl(false)}>
          <div className="fah-modal" onClick={(e) => e.stopPropagation()}>
            <strong>Call {HUB_GROUP} from anywhere</strong>
            <p>Use a virtual key that can reach {HUB_GROUP} (for example the {HUB_KEY_ALIAS} key) as LITELLM_API_KEY.</p>
            <pre>{curl}</pre>
            <button
              onClick={() => {
                void navigator.clipboard.writeText(curl).then(() => setCopied(true));
              }}
            >
              {copied ? "Copied" : "Copy"}
            </button>
            <button onClick={() => setShowCurl(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
