"use client";

import * as React from "react";
import { CARRIERS_SEED, type Carrier } from "./carriers";

/**
 * Client-side carrier store (localStorage). Holds carriers the user adds and
 * per-carrier config overrides (limits, commission, appetite, rail, status),
 * merged over the seed panel so the Carriers tab is fully editable without a
 * backend.
 */

const KEY_ADDED = "suretyos.carriers.added.v1";
const KEY_CFG = "suretyos.carriers.config.v1";
const EVT = "suretyos-carriers";

type ConfigMap = Record<string, Partial<Carrier>>;

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    return JSON.parse(window.localStorage.getItem(key) || "null") ?? fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event(EVT));
}

function readAdded(): Carrier[] {
  return readJson<Carrier[]>(KEY_ADDED, []);
}
function readConfig(): ConfigMap {
  return readJson<ConfigMap>(KEY_CFG, {});
}

export function slugifyCarrier(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export function addCarrier(c: Carrier) {
  write(KEY_ADDED, [c, ...readAdded().filter((x) => x.id !== c.id)]);
}

export function saveCarrierConfig(id: string, partial: Partial<Carrier>) {
  const cfg = readConfig();
  write(KEY_CFG, { ...cfg, [id]: { ...cfg[id], ...partial } });
}

/** Seed panel + added carriers, each with its config overrides applied. */
function merge(added: Carrier[], cfg: ConfigMap): Carrier[] {
  const apply = (c: Carrier): Carrier => ({ ...c, ...cfg[c.id] });
  const addedApplied = added.map(apply);
  const seedApplied = CARRIERS_SEED.map(apply);
  // Added carriers first (most recent on top), then the seed panel.
  return [...addedApplied, ...seedApplied];
}

export function useCarriers(): Carrier[] {
  const [state, setState] = React.useState<Carrier[]>(() => CARRIERS_SEED);
  React.useEffect(() => {
    const sync = () => setState(merge(readAdded(), readConfig()));
    sync();
    window.addEventListener(EVT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return state;
}

export function useCarrier(id: string): Carrier | undefined {
  const all = useCarriers();
  return all.find((c) => c.id === id);
}
