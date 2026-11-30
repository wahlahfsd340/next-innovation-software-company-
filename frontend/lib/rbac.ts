// UI-only mirror of the backend rules, used to hide buttons. The backend remains the authority.
export type Role = "super_admin" | "admin" | "editor" | "viewer";
export function can(role: Role, extra: string[], perm: string): boolean {
  if (extra.includes(perm)) return true;
  switch (role) {
    case "super_admin": return true;
    case "admin": return perm !== "users.manage";
    case "editor": return (/\.(read|create|update)$/.test(perm) && !/^(leads|users|activity)\./.test(perm)) || perm === "media.upload";
    case "viewer": return /\.read$/.test(perm) && !/^(users|activity)\./.test(perm);
    default: return false;
  }
}
