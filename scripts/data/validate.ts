/** D1 data rules. Each rule returns a list of human-readable problems (empty when the data is clean). */

export interface SourceTeam {
  team: string;
  abbr: string;
  conference: string;
  division: string;
  division_rank: string;
  wins: string;
  losses: string;
  ties: string;
  stadium: string;
  city: string;
  state: string;
  lat: string;
  lon: string;
}

export const REQUIRED_COLUMNS: (keyof SourceTeam)[] = [
  "team", "abbr", "conference", "division", "division_rank", "wins", "losses", "ties",
  "stadium", "city", "state", "lat", "lon",
];

const CONFERENCES = ["AFC", "NFC"];
const DIRECTIONS = ["East", "North", "South", "West"];

export function parseCsv(text: string): { rows: SourceTeam[]; problems: string[] } {
  const problems: string[] = [];
  const lines = text.trim().split(/\r?\n/);
  const header = (lines.shift() ?? "").split(",");
  for (const col of REQUIRED_COLUMNS) {
    if (!header.includes(col)) problems.push(`Missing column: ${col}`);
  }
  const rows: SourceTeam[] = [];
  lines.forEach((line, i) => {
    if (line.includes('"')) problems.push(`Line ${i + 2}: quoted values are not supported`);
    const cells = line.split(",");
    if (cells.length !== header.length) {
      problems.push(`Line ${i + 2}: expected ${header.length} values, found ${cells.length}`);
      return;
    }
    const row: Record<string, string> = {};
    header.forEach((h, j) => {
      row[h] = (cells[j] ?? "").trim();
    });
    rows.push(row as unknown as SourceTeam);
  });
  return { rows, problems };
}

export function validateTeams(rows: SourceTeam[], logoFiles: string[]): string[] {
  const problems: string[] = [];
  if (rows.length !== 32) problems.push(`Expected 32 teams, found ${rows.length}`);

  const seen = new Set<string>();
  for (const r of rows) {
    const id = r.abbr || "(no abbr)";
    for (const col of REQUIRED_COLUMNS) {
      if (!r[col]) problems.push(`${id}: empty field "${col}"`);
    }
    if (seen.has(r.abbr)) problems.push(`${id}: duplicate team`);
    seen.add(r.abbr);
    if (!CONFERENCES.includes(r.conference)) problems.push(`${id}: unknown conference "${r.conference}"`);
    if (!DIRECTIONS.includes(r.division)) problems.push(`${id}: unknown division "${r.division}"`);
    for (const col of ["division_rank", "wins", "losses", "ties"] as const) {
      if (!/^\d+$/.test(r[col])) problems.push(`${id}: "${col}" must be a whole number`);
    }
    const lat = Number(r.lat);
    const lon = Number(r.lon);
    if (!Number.isFinite(lat) || lat < 24 || lat > 50) problems.push(`${id}: latitude outside the lower 48 states`);
    if (!Number.isFinite(lon) || lon < -125 || lon > -66) problems.push(`${id}: longitude outside the lower 48 states`);
    if (!logoFiles.includes(`${r.abbr}.png`)) problems.push(`${id}: logo file ${r.abbr}.png not found`);
  }

  const byDivision = new Map<string, SourceTeam[]>();
  for (const r of rows) {
    const key = `${r.conference} ${r.division}`;
    byDivision.set(key, [...(byDivision.get(key) ?? []), r]);
  }
  for (const c of CONFERENCES) {
    for (const d of DIRECTIONS) {
      const members = byDivision.get(`${c} ${d}`) ?? [];
      if (members.length !== 4) problems.push(`${c} ${d}: expected 4 teams, found ${members.length}`);
      const ranks = members.map((m) => m.division_rank).sort().join(",");
      if (members.length === 4 && ranks !== "1,2,3,4") problems.push(`${c} ${d}: ranks must be 1-4 once each`);
    }
  }

  const sum = (k: "wins" | "losses" | "ties") => rows.reduce((t, r) => t + Number(r[k]), 0);
  if (sum("wins") !== sum("losses")) {
    problems.push(`League wins (${sum("wins")}) must equal league losses (${sum("losses")})`);
  }
  if (sum("ties") % 2 !== 0) problems.push(`League ties (${sum("ties")}) must be even`);
  return problems;
}
