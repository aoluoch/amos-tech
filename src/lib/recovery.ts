export type RecoveryLink =
  | { kind: "token"; tokenHash: string; type: "recovery" | "invite" }
  | { kind: "session"; accessToken: string; refreshToken: string }
  | { kind: "invalid" };

/** Reads an email link's fragment. Our templates send a token hash; Supabase's default emails arrive with a session. */
export function readRecoveryLink(hash: string): RecoveryLink {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const type = params.get("type");
  const tokenHash = params.get("token_hash");
  const accessToken = params.get("access_token");
  const refreshToken = params.get("refresh_token");
  if (type !== "recovery" && type !== "invite") return { kind: "invalid" };
  if (tokenHash) return { kind: "token", tokenHash, type };
  if (accessToken && refreshToken) return { kind: "session", accessToken, refreshToken };
  return { kind: "invalid" };
}
