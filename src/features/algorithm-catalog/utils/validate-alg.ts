import { Alg } from "cubing/alg";

import type { MessageKey } from "@/i18n/messages";

export type AlgValidation = { ok: true; alg: string } | { ok: false; error: MessageKey };

const MOVE_TOKEN_PATTERN = /^[UDLRFBudlrfbMSExyz](?:2'?|')?$/;

export function validateAlg(input: string): AlgValidation {
  const trimmed = input.trim();
  if (!trimmed) {
    return { ok: false, error: "detail.enterAlgFirst" };
  }
  let expanded: string;
  try {
    expanded = new Alg(trimmed).expand().toString();
  } catch {
    return { ok: false, error: "detail.invalidNotation" };
  }
  const tokens = expanded.split(" ").filter(Boolean);
  if (!tokens.every((token) => MOVE_TOKEN_PATTERN.test(token))) {
    return { ok: false, error: "detail.invalidNotation" };
  }
  return { ok: true, alg: expanded };
}
