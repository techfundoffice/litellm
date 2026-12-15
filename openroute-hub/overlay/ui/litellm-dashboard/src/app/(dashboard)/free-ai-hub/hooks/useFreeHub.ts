import { getGlobalLitellmHeaderName, getProxyBaseUrl } from "@/components/networking";
import { useCallback, useEffect, useState } from "react";

export const HUB_GROUP = "free-auto";
export const HUB_FALLBACK = "openrouter/free";
export const HUB_KEY_ALIAS = "free-ai-inference-hub";

export type HubModel = {
  name: string;
  provider: string;
  upstream: string;
  apiBase: string;
  rpm: number | null;
  inGroup: boolean;
};

export type ChatResult = {
  ok: boolean;
  status: number;
  latencyMs: number;
  text: string;
  model: string;
  deployment: string;
  cost: string;
};

type Json = Record<string, unknown>;

const isFreeModel = (id: string) => id.startsWith("free-") || id === HUB_FALLBACK;

export function providerLabel(apiBase: string, upstream: string): string {
  const s = (apiBase || upstream).toLowerCase();
  if (s.includes("kilo.ai")) return "Kilo Gateway";
  if (s.includes("openrouter")) return "OpenRouter";
  if (s.includes("pollinations")) return "Pollinations";
  if (s.includes("gemini") || s.includes("googleapis")) return "Google AI Studio";
  if (s.includes("groq")) return "Groq";
  if (s.includes("cerebras")) return "Cerebras";
  if (s.includes("ovh")) return "OVHcloud";
  if (s.includes("aihorde") || s.includes("koboldcpp")) return "AI Horde";
  return upstream.split("/")[0] || "custom";
}

/** How a hub model is reached: inside the free-auto group, as the group's fallback, or only when called by name. */
export type HubRoute = "group" | "fallback" | "direct";

export function hubRoute(m: Pick<HubModel, "name" | "inGroup">): HubRoute {
  if (m.inGroup) return "group";
  return m.name === HUB_FALLBACK ? "fallback" : "direct";
}

const deploymentKey = (upstream: string, apiBase: string) => upstream + "|" + apiBase;

function authHeaders(accessToken: string): Record<string, string> {
  return { "Content-Type": "application/json", [getGlobalLitellmHeaderName()]: `Bearer ${accessToken}` };
}

async function getJson(path: string, accessToken: string): Promise<Json | null> {
  try {
    const res = await fetch(`${getProxyBaseUrl()}${path}`, { headers: authHeaders(accessToken), cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as Json;
  } catch {
    return null;
  }
}

export function useFreeHub(accessToken: string | null) {
  const [models, setModels] = useState<HubModel[]>([]);
  const [groupSize, setGroupSize] = useState(0);
  const [keySpend, setKeySpend] = useState<number | null>(null);
  const [keyBudget, setKeyBudget] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [reachable, setReachable] = useState(false);

  const refresh = useCallback(async () => {
    if (!accessToken) return;
    const [available, info, keys] = await Promise.all([
      getJson("/v1/models", accessToken),
      getJson("/model/info", accessToken),
      getJson(`/key/list?key_alias=${encodeURIComponent(HUB_KEY_ALIAS)}&return_full_object=true`, accessToken),
    ]);
    setReachable(available !== null);
    const ids = new Set(
      ((available?.data as Json[] | undefined) ?? []).map((m) => String(m.id ?? "")).filter(isFreeModel),
    );
    const entries = (info?.data as Json[] | undefined) ?? [];
    const readParams = (entry: Json) => {
      const lp = (entry.litellm_params as Json | undefined) ?? {};
      return {
        lp,
        upstream: String(lp.model ?? "").replace(/^openai\//, ""),
        apiBase: String(lp.api_base ?? ""),
      };
    };
    // Deployments that actually sit inside the free-auto group, keyed by upstream model + api base.
    const groupDeployments = new Set<string>();
    for (const entry of entries) {
      if (String(entry.model_name ?? "") !== HUB_GROUP) continue;
      const { upstream, apiBase } = readParams(entry);
      groupDeployments.add(deploymentKey(upstream, apiBase));
    }
    const rows = new Map<string, HubModel>();
    for (const entry of entries) {
      const name = String(entry.model_name ?? "");
      const { lp, upstream, apiBase } = readParams(entry);
      if (name === HUB_GROUP) continue;
      if (!isFreeModel(name)) continue;
      ids.add(name);
      rows.set(name, {
        name,
        provider: providerLabel(apiBase, upstream),
        upstream,
        apiBase,
        rpm: typeof lp.rpm === "number" ? lp.rpm : null,
        inGroup: name !== HUB_FALLBACK && groupDeployments.has(deploymentKey(upstream, apiBase)),
      });
    }
    for (const id of ids) {
      if (id !== HUB_GROUP && !rows.has(id)) {
        rows.set(id, { name: id, provider: providerLabel("", id), upstream: id, apiBase: "", rpm: null, inGroup: false });
      }
    }
    setGroupSize(entries.filter((entry) => String(entry.model_name ?? "") === HUB_GROUP).length);
    setModels([...rows.values()].sort((a, b) => Number(b.inGroup) - Number(a.inGroup) || a.name.localeCompare(b.name)));
    const key = ((keys?.keys as Json[] | undefined) ?? [])[0];
    setKeySpend(key && typeof key.spend === "number" ? key.spend : null);
    setKeyBudget(key && typeof key.max_budget === "number" ? key.max_budget : null);
    setLoaded(true);
  }, [accessToken]);

  useEffect(() => {
    void refresh();
    const timer = setInterval(() => void refresh(), 30000);
    return () => clearInterval(timer);
  }, [refresh]);

  const chat = useCallback(
    async (model: string, content: string): Promise<ChatResult> => {
      const started = performance.now();
      try {
        const res = await fetch(`${getProxyBaseUrl()}/v1/chat/completions`, {
          method: "POST",
          headers: authHeaders(accessToken ?? ""),
          body: JSON.stringify({
            model,
            messages: [{ role: "user", content }],
            max_tokens: 800,
            ...(model === HUB_GROUP ? { fallbacks: [HUB_FALLBACK] } : {}),
          }),
        });
        const latencyMs = Math.round(performance.now() - started);
        const body = (await res.json().catch(() => ({}))) as Json;
        const choice = ((body.choices as Json[] | undefined) ?? [])[0];
        const message = (choice?.message as Json | undefined) ?? {};
        const error = (body.error as Json | undefined)?.message;
        const text = String(message.content || message.reasoning_content || error || "").trim();
        return {
          ok: res.ok && Boolean(choice),
          status: res.status,
          latencyMs,
          text: text || "(empty reply)",
          model: String(body.model ?? model),
          deployment: providerLabel(res.headers.get("x-litellm-model-api-base") ?? "", String(body.model ?? model)),
          cost: res.headers.get("x-litellm-response-cost") ?? "0",
        };
      } catch (e) {
        return {
          ok: false,
          status: 0,
          latencyMs: Math.round(performance.now() - started),
          text: e instanceof Error ? e.message : "request failed",
          model,
          deployment: "-",
          cost: "0",
        };
      }
    },
    [accessToken],
  );

  return { models, groupSize, keySpend, keyBudget, loaded, reachable, refresh, chat };
}
