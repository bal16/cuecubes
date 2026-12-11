import { Alg } from "cubing/alg";

export type AlgValidation = { ok: true; alg: string } | { ok: false; error: string };

const MOVE_TOKEN_PATTERN = /^[UDLRFBudlrfbMSExyz](?:2'?|')?$/;

export function validateAlg(input: string): AlgValidation {
  const trimmed = input.trim();
  if (!trimmed) {
    return { ok: false, error: "Enter an algorithm first." };
  }
  let expanded: string;
  try {
    expanded = new Alg(trimmed).expand().toString();
  } catch {
    return { ok: false, error: "Invalid notation. Check the moves and try again." };
  }
  const tokens = expanded.split(" ").filter(Boolean);
  if (!tokens.every((token) => MOVE_TOKEN_PATTERN.test(token))) {
    return { ok: false, error: "Invalid notation. Check the moves and try again." };
  }
  return { ok: true, alg: expanded };
}
