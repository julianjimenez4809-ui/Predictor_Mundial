import { getDb } from "./index";

export interface TeamSeed {
  api_id: number;
  name: string;
  short_name: string;
  country_code: string;
  group_name: string;
  fifa_ranking: number;
}

export const WORLD_CUP_2026_TEAMS: TeamSeed[] = [
  // Group A
  { api_id: 6710, name: "Mexico", short_name: "MEX", country_code: "MX", group_name: "A", fifa_ranking: 14 },
  { api_id: 6316, name: "South Africa", short_name: "RSA", country_code: "ZA", group_name: "A", fifa_ranking: 52 },
  { api_id: 7804, name: "South Korea", short_name: "KOR", country_code: "KR", group_name: "A", fifa_ranking: 25 },
  { api_id: 8496, name: "Czechia", short_name: "CZE", country_code: "CZ", group_name: "A", fifa_ranking: 38 },

  // Group B
  { api_id: 5810, name: "Canada", short_name: "CAN", country_code: "CA", group_name: "B", fifa_ranking: 43 },
  { api_id: 10106, name: "Bosnia and Herzegovina", short_name: "BIH", country_code: "BA", group_name: "B", fifa_ranking: 63 },
  { api_id: 5902, name: "Qatar", short_name: "QAT", country_code: "QA", group_name: "B", fifa_ranking: 34 },
  { api_id: 6717, name: "Switzerland", short_name: "SUI", country_code: "CH", group_name: "B", fifa_ranking: 19 },

  // Group C
  { api_id: 8256, name: "Brazil", short_name: "BRA", country_code: "BR", group_name: "C", fifa_ranking: 5 },
  { api_id: 6262, name: "Morocco", short_name: "MAR", country_code: "MA", group_name: "C", fifa_ranking: 16 },
  { api_id: 8498, name: "Scotland", short_name: "SCO", country_code: "GB", group_name: "C", fifa_ranking: 40 },
  { api_id: 0, name: "Haiti", short_name: "HAI", country_code: "HT", group_name: "C", fifa_ranking: 83 },

  // Group D
  { api_id: 6713, name: "USA", short_name: "USA", country_code: "US", group_name: "D", fifa_ranking: 11 },
  { api_id: 6724, name: "Paraguay", short_name: "PAR", country_code: "PY", group_name: "D", fifa_ranking: 51 },
  { api_id: 6716, name: "Australia", short_name: "AUS", country_code: "AU", group_name: "D", fifa_ranking: 23 },
  { api_id: 6595, name: "Turkiye", short_name: "TUR", country_code: "TR", group_name: "D", fifa_ranking: 26 },

  // Group E
  { api_id: 8570, name: "Germany", short_name: "GER", country_code: "DE", group_name: "E", fifa_ranking: 13 },
  { api_id: 287981, name: "Curacao", short_name: "CUW", country_code: "CW", group_name: "E", fifa_ranking: 82 },
  { api_id: 6709, name: "Cote d'Ivoire", short_name: "CIV", country_code: "CI", group_name: "E", fifa_ranking: 39 },
  { api_id: 6707, name: "Ecuador", short_name: "ECU", country_code: "EC", group_name: "E", fifa_ranking: 44 },

  // Group F
  { api_id: 6708, name: "Netherlands", short_name: "NED", country_code: "NL", group_name: "F", fifa_ranking: 7 },
  { api_id: 6715, name: "Japan", short_name: "JPN", country_code: "JP", group_name: "F", fifa_ranking: 17 },
  { api_id: 0, name: "Sweden", short_name: "SWE", country_code: "SE", group_name: "F", fifa_ranking: 32 },
  { api_id: 6719, name: "Tunisia", short_name: "TUN", country_code: "TN", group_name: "F", fifa_ranking: 41 },

  // Group G
  { api_id: 8263, name: "Belgium", short_name: "BEL", country_code: "BE", group_name: "G", fifa_ranking: 8 },
  { api_id: 10255, name: "Egypt", short_name: "EGY", country_code: "EG", group_name: "G", fifa_ranking: 36 },
  { api_id: 6711, name: "IR Iran", short_name: "IRN", country_code: "IR", group_name: "G", fifa_ranking: 21 },
  { api_id: 5820, name: "New Zealand", short_name: "NZL", country_code: "NZ", group_name: "G", fifa_ranking: 93 },

  // Group H
  { api_id: 6720, name: "Spain", short_name: "ESP", country_code: "ES", group_name: "H", fifa_ranking: 3 },
  { api_id: 5888, name: "Cape Verde", short_name: "CPV", country_code: "CV", group_name: "H", fifa_ranking: 72 },
  { api_id: 7795, name: "Saudi Arabia", short_name: "KSA", country_code: "SA", group_name: "H", fifa_ranking: 48 },
  { api_id: 5796, name: "Uruguay", short_name: "URU", country_code: "UY", group_name: "H", fifa_ranking: 15 },

  // Group I
  { api_id: 6723, name: "France", short_name: "FRA", country_code: "FR", group_name: "I", fifa_ranking: 2 },
  { api_id: 6395, name: "Senegal", short_name: "SEN", country_code: "SN", group_name: "I", fifa_ranking: 20 },
  { api_id: 5819, name: "Iraq", short_name: "IRQ", country_code: "IQ", group_name: "I", fifa_ranking: 55 },
  { api_id: 8492, name: "Norway", short_name: "NOR", country_code: "NO", group_name: "I", fifa_ranking: 47 },

  // Group J
  { api_id: 6706, name: "Argentina", short_name: "ARG", country_code: "AR", group_name: "J", fifa_ranking: 1 },
  { api_id: 6317, name: "Algeria", short_name: "ALG", country_code: "DZ", group_name: "J", fifa_ranking: 37 },
  { api_id: 8255, name: "Austria", short_name: "AUT", country_code: "AT", group_name: "J", fifa_ranking: 22 },
  { api_id: 5816, name: "Jordan", short_name: "JOR", country_code: "JO", group_name: "J", fifa_ranking: 68 },

  // Group K
  { api_id: 8361, name: "Portugal", short_name: "POR", country_code: "PT", group_name: "K", fifa_ranking: 6 },
  { api_id: 6321, name: "Congo DR", short_name: "COD", country_code: "CD", group_name: "K", fifa_ranking: 45 },
  { api_id: 8700, name: "Uzbekistan", short_name: "UZB", country_code: "UZ", group_name: "K", fifa_ranking: 54 },
  { api_id: 8258, name: "Colombia", short_name: "COL", country_code: "CO", group_name: "K", fifa_ranking: 12 },

  // Group L
  { api_id: 8491, name: "England", short_name: "ENG", country_code: "GB", group_name: "L", fifa_ranking: 4 },
  { api_id: 10155, name: "Croatia", short_name: "CRO", country_code: "HR", group_name: "L", fifa_ranking: 10 },
  { api_id: 6714, name: "Ghana", short_name: "GHA", country_code: "GH", group_name: "L", fifa_ranking: 64 },
  { api_id: 5922, name: "Panama", short_name: "PAN", country_code: "PA", group_name: "L", fifa_ranking: 65 },
];

export function seedTeams() {
  const db = getDb();
  const insert = db.prepare(`
    INSERT OR IGNORE INTO teams (api_id, name, short_name, country_code, group_name, fifa_ranking)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const transaction = db.transaction((teams: TeamSeed[]) => {
    for (const team of teams) {
      insert.run(team.api_id, team.name, team.short_name, team.country_code, team.group_name, team.fifa_ranking);
    }
  });

  transaction(WORLD_CUP_2026_TEAMS);
  console.log(`Seeded ${WORLD_CUP_2026_TEAMS.length} teams`);
}

export function getTeamsByGroup(groupName: string) {
  const db = getDb();
  return db.prepare("SELECT * FROM teams WHERE group_name = ? ORDER BY fifa_ranking").all(groupName);
}

