import { DIRECTORY_GROUPS, type DirectoryEntry } from "./directory-data";

/** Pure search over the 35 calculators — name, description and tag. */
export function searchCalculators(query: string): DirectoryEntry[] {
  const q = query.trim().toLowerCase();
  if (q === "") return [];
  const words = q.split(/\s+/);
  return DIRECTORY_GROUPS.flatMap((g) => g.entries).filter((e) => {
    const hay = `${e.name} ${e.desc} ${e.tag} ${e.href}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}
