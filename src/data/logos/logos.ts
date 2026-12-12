import { logoFiles } from "./logos.generated";

/** D4: URL of a team's official logo (bundled with the site, no external requests). */
export function getLogo(abbr: string): string | null {
  const file = logoFiles[abbr] as unknown;
  if (!file) return null;
  return typeof file === "string" ? file : (file as { src: string }).src;
}
