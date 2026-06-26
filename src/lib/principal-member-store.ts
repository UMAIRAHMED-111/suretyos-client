"use client";

import * as React from "react";
import type { PrincipalMember } from "./principal-members";

/**
 * Client-side store for principal member contacts. Holds members the user adds
 * and seed members they remove, merged over the deterministic seed roster so the
 * principal's people are fully editable without a backend.
 */

const KEY_ADD = "suretyos.principal-members.added.v1";
const KEY_REM = "suretyos.principal-members.removed.v1";
const EVT = "suretyos-principal-members";

type AddMap = Record<string, PrincipalMember[]>;
type RemMap = Record<string, string[]>;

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

export function addPrincipalMember(slug: string, member: PrincipalMember) {
  const add = readJson<AddMap>(KEY_ADD, {});
  write(KEY_ADD, { ...add, [slug]: [...(add[slug] ?? []), member] });
}

export function removePrincipalMember(slug: string, id: string) {
  const add = readJson<AddMap>(KEY_ADD, {});
  const current = add[slug] ?? [];
  if (current.some((m) => m.id === id)) {
    write(KEY_ADD, { ...add, [slug]: current.filter((m) => m.id !== id) });
    return;
  }
  // Seed member — hide it.
  const rem = readJson<RemMap>(KEY_REM, {});
  write(KEY_REM, { ...rem, [slug]: [...(rem[slug] ?? []), id] });
}

export function usePrincipalMembers(slug: string, seed: PrincipalMember[]): PrincipalMember[] {
  const [state, setState] = React.useState<PrincipalMember[]>(seed);
  React.useEffect(() => {
    const sync = () => {
      const added = readJson<AddMap>(KEY_ADD, {})[slug] ?? [];
      const removed = readJson<RemMap>(KEY_REM, {})[slug] ?? [];
      setState([...seed.filter((m) => !removed.includes(m.id)), ...added]);
    };
    sync();
    window.addEventListener(EVT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [slug, seed]);
  return state;
}
