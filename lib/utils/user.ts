import type { User } from "@supabase/supabase-js";

export interface UserProfileSummary {
  displayName: string;
  avatarUrl: string | null;
  initials: string;
  email: string;
}

export function getUserProfile(user: User | null | undefined): UserProfileSummary | null {
  if (!user) return null;

  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const rawName =
    (typeof meta.full_name === "string" && meta.full_name.trim()) ||
    (typeof meta.name === "string" && meta.name.trim()) ||
    "";

  const email = user.email ?? "";
  const fallbackName = email ? email.split("@")[0] : "PriceDrop User";
  const displayName = rawName || fallbackName;

  const rawAvatar =
    (typeof meta.avatar_url === "string" && meta.avatar_url.trim()) ||
    (typeof meta.picture === "string" && meta.picture.trim()) ||
    null;

  const parts = displayName.split(/\s+/).filter(Boolean);
  const initials =
    parts.length >= 2
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
      : displayName.slice(0, 2).toUpperCase();

  return {
    displayName,
    avatarUrl: rawAvatar,
    initials,
    email,
  };
}
