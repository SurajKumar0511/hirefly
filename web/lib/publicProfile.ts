import type { MasterProfile } from "./types";
import { getProfile as getSampleProfile } from "./sampleData";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

/**
 * Server-side fetch of a public profile for the portfolio page. Falls back to
 * bundled sample data (e.g. the "ada" demo) if the backend is unreachable, so
 * the portfolio always renders during early development.
 */
export async function loadPublicProfile(
  username: string
): Promise<MasterProfile | null> {
  try {
    const res = await fetch(`${API_URL}/api/profile/${username}`, {
      cache: "no-store",
    });
    if (res.ok) return (await res.json()) as MasterProfile;
    if (res.status === 404) return getSampleProfile(username);
  } catch {
    /* backend down — fall through to sample */
  }
  return getSampleProfile(username);
}
