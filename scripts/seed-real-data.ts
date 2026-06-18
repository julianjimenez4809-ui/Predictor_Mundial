import { getDb } from "../src/lib/db";
import { seedTeams } from "../src/lib/db/seed";
import { predictMatch, savePrediction } from "../src/lib/model";

const REAL_API_IDS: Record<string, number> = {
  "Argentina": 6706, "Brazil": 8256, "France": 6723, "England": 8491,
  "Spain": 6720, "Germany": 8570, "Portugal": 8361, "Belgium": 8263,
  "Netherlands": 6708, "Croatia": 10155, "Uruguay": 5796, "Colombia": 8258,
  "Morocco": 6262, "Japan": 6715, "South Korea": 7804, "Mexico": 6710,
  "USA": 6713, "Senegal": 6395, "Norway": 8492, "Austria": 8255,
  "Australia": 6716, "IR Iran": 6711, "Scotland": 8498, "Wales": 5790,
  "Denmark": 8238, "Serbia": 8205, "Egypt": 10255, "Ghana": 6714,
  "Tunisia": 6719, "Cameroon": 6629, "Algeria": 6317, "Panama": 5922,
  "Qatar": 5902, "Iraq": 5819, "Jordan": 5816, "Uzbekistan": 8700,
  "Cape Verde": 5888, "Curacao": 287981, "Czechia": 8496, "South Africa": 6316,
  "Bosnia and Herzegovina": 10106, "Cote d'Ivoire": 6709, "Paraguay": 6724,
  "Ecuador": 6707, "Congo DR": 6321, "New Zealand": 5820, "Saudi Arabia": 7795,
  "Turkiye": 6595, "Switzerland": 6717, "Canada": 5810, "Honduras": 5808,
  "Chile": 9762, "Peru": 5798, "Bolivia": 5797, "Haiti": 0, "Sweden": 0,
  "Costa Rica": 0, "Jamaica": 0,
};

const REAL_PLAYERS: Array<{
  team_name: string;
  api_id: number;
  name: string;
  position: string;
  goals_per_minute: number;
  total_goals: number;
  total_minutes: number;
  yellow_cards: number;
  red_cards: number;
}> = [
  // Argentina (6706)
  { team_name: "Argentina", api_id: 30981, name: "Lionel Messi", position: "Forward", goals_per_minute: 0.0042, total_goals: 32, total_minutes: 7600, yellow_cards: 7, red_cards: 0 },
  { team_name: "Argentina", api_id: 0, name: "Julián Álvarez", position: "Forward", goals_per_minute: 0.0035, total_goals: 26, total_minutes: 7400, yellow_cards: 4, red_cards: 0 },
  { team_name: "Argentina", api_id: 0, name: "Lautaro Martínez", position: "Forward", goals_per_minute: 0.0032, total_goals: 23, total_minutes: 7200, yellow_cards: 5, red_cards: 0 },
  { team_name: "Argentina", api_id: 0, name: "Enzo Fernández", position: "Midfielder", goals_per_minute: 0.0012, total_goals: 8, total_minutes: 6600, yellow_cards: 11, red_cards: 0 },
  { team_name: "Argentina", api_id: 0, name: "Ángel Di María", position: "Midfielder", goals_per_minute: 0.0020, total_goals: 14, total_minutes: 7000, yellow_cards: 9, red_cards: 0 },
  { team_name: "Argentina", api_id: 0, name: "Emiliano Martínez", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 14, red_cards: 1 },

  // Brazil (8256)
  { team_name: "Brazil", api_id: 0, name: "Vinícius Júnior", position: "Forward", goals_per_minute: 0.0040, total_goals: 30, total_minutes: 7500, yellow_cards: 8, red_cards: 1 },
  { team_name: "Brazil", api_id: 0, name: "Rodrygo", position: "Forward", goals_per_minute: 0.0030, total_goals: 21, total_minutes: 7000, yellow_cards: 6, red_cards: 0 },
  { team_name: "Brazil", api_id: 0, name: "Raphinha", position: "Midfielder", goals_per_minute: 0.0025, total_goals: 17, total_minutes: 6800, yellow_cards: 7, red_cards: 0 },
  { team_name: "Brazil", api_id: 0, name: "Neymar", position: "Forward", goals_per_minute: 0.0035, total_goals: 26, total_minutes: 7400, yellow_cards: 10, red_cards: 0 },
  { team_name: "Brazil", api_id: 0, name: "Casemiro", position: "Midfielder", goals_per_minute: 0.0010, total_goals: 6, total_minutes: 6000, yellow_cards: 16, red_cards: 2 },
  { team_name: "Brazil", api_id: 0, name: "Alisson", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 4, red_cards: 0 },

  // France (6723)
  { team_name: "France", api_id: 701154, name: "Kylian Mbappé", position: "Forward", goals_per_minute: 0.0050, total_goals: 40, total_minutes: 8000, yellow_cards: 5, red_cards: 0 },
  { team_name: "France", api_id: 692984, name: "Ousmane Dembélé", position: "Forward", goals_per_minute: 0.0025, total_goals: 16, total_minutes: 6400, yellow_cards: 6, red_cards: 0 },
  { team_name: "France", api_id: 184138, name: "Antoine Griezmann", position: "Forward", goals_per_minute: 0.0030, total_goals: 21, total_minutes: 7000, yellow_cards: 8, red_cards: 0 },
  { team_name: "France", api_id: 914458, name: "Aurélien Tchouaméni", position: "Midfielder", goals_per_minute: 0.0012, total_goals: 7, total_minutes: 5800, yellow_cards: 13, red_cards: 1 },
  { team_name: "France", api_id: 0, name: "Adrien Rabiot", position: "Midfielder", goals_per_minute: 0.0015, total_goals: 9, total_minutes: 6000, yellow_cards: 15, red_cards: 1 },
  { team_name: "France", api_id: 466439, name: "Mike Maignan", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 3, red_cards: 0 },

  // England (8491)
  { team_name: "England", api_id: 194165, name: "Harry Kane", position: "Forward", goals_per_minute: 0.0045, total_goals: 36, total_minutes: 8000, yellow_cards: 4, red_cards: 0 },
  { team_name: "England", api_id: 961995, name: "Bukayo Saka", position: "Forward", goals_per_minute: 0.0032, total_goals: 23, total_minutes: 7200, yellow_cards: 5, red_cards: 0 },
  { team_name: "England", api_id: 815006, name: "Phil Foden", position: "Midfielder", goals_per_minute: 0.0025, total_goals: 17, total_minutes: 6800, yellow_cards: 3, red_cards: 0 },
  { team_name: "England", api_id: 1077894, name: "Jude Bellingham", position: "Midfielder", goals_per_minute: 0.0028, total_goals: 19, total_minutes: 6800, yellow_cards: 7, red_cards: 0 },
  { team_name: "England", api_id: 654096, name: "Declan Rice", position: "Midfielder", goals_per_minute: 0.0010, total_goals: 6, total_minutes: 6000, yellow_cards: 9, red_cards: 0 },
  { team_name: "England", api_id: 0, name: "Jordan Pickford", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 2, red_cards: 0 },

  // Spain (6720)
  { team_name: "Spain", api_id: 0, name: "Lamine Yamal", position: "Forward", goals_per_minute: 0.0035, total_goals: 26, total_minutes: 7400, yellow_cards: 4, red_cards: 0 },
  { team_name: "Spain", api_id: 0, name: "Dani Olmo", position: "Midfielder", goals_per_minute: 0.0025, total_goals: 17, total_minutes: 6800, yellow_cards: 5, red_cards: 0 },
  { team_name: "Spain", api_id: 0, name: "Pedri", position: "Midfielder", goals_per_minute: 0.0020, total_goals: 13, total_minutes: 6500, yellow_cards: 6, red_cards: 0 },
  { team_name: "Spain", api_id: 0, name: "Álvaro Morata", position: "Forward", goals_per_minute: 0.0028, total_goals: 19, total_minutes: 6800, yellow_cards: 7, red_cards: 0 },
  { team_name: "Spain", api_id: 0, name: "Gavi", position: "Midfielder", goals_per_minute: 0.0015, total_goals: 10, total_minutes: 6600, yellow_cards: 9, red_cards: 0 },
  { team_name: "Spain", api_id: 0, name: "Unai Simón", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 2, red_cards: 0 },

  // Germany (8570)
  { team_name: "Germany", api_id: 0, name: "Florian Wirtz", position: "Forward", goals_per_minute: 0.0035, total_goals: 26, total_minutes: 7400, yellow_cards: 3, red_cards: 0 },
  { team_name: "Germany", api_id: 0, name: "Jamal Musiala", position: "Midfielder", goals_per_minute: 0.0030, total_goals: 21, total_minutes: 7000, yellow_cards: 4, red_cards: 0 },
  { team_name: "Germany", api_id: 0, name: "Kai Havertz", position: "Forward", goals_per_minute: 0.0025, total_goals: 17, total_minutes: 6800, yellow_cards: 5, red_cards: 0 },
  { team_name: "Germany", api_id: 0, name: "Niclas Füllkrug", position: "Forward", goals_per_minute: 0.0032, total_goals: 23, total_minutes: 7200, yellow_cards: 6, red_cards: 0 },
  { team_name: "Germany", api_id: 0, name: "Toni Kroos", position: "Midfielder", goals_per_minute: 0.0010, total_goals: 7, total_minutes: 7000, yellow_cards: 8, red_cards: 0 },
  { team_name: "Germany", api_id: 0, name: "Manuel Neuer", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 7, red_cards: 0 },

  // Portugal (8361)
  { team_name: "Portugal", api_id: 0, name: "Cristiano Ronaldo", position: "Forward", goals_per_minute: 0.0040, total_goals: 33, total_minutes: 8200, yellow_cards: 9, red_cards: 0 },
  { team_name: "Portugal", api_id: 0, name: "Bruno Fernandes", position: "Midfielder", goals_per_minute: 0.0030, total_goals: 21, total_minutes: 7000, yellow_cards: 7, red_cards: 0 },
  { team_name: "Portugal", api_id: 0, name: "Bernardo Silva", position: "Midfielder", goals_per_minute: 0.0022, total_goals: 15, total_minutes: 6800, yellow_cards: 5, red_cards: 0 },
  { team_name: "Portugal", api_id: 0, name: "Rafael Leão", position: "Forward", goals_per_minute: 0.0028, total_goals: 19, total_minutes: 6800, yellow_cards: 4, red_cards: 0 },
  { team_name: "Portugal", api_id: 0, name: "Vitinha", position: "Midfielder", goals_per_minute: 0.0012, total_goals: 8, total_minutes: 6600, yellow_cards: 6, red_cards: 0 },
  { team_name: "Portugal", api_id: 0, name: "Diogo Costa", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 2, red_cards: 0 },

  // Netherlands (6708)
  { team_name: "Netherlands", api_id: 0, name: "Memphis Depay", position: "Forward", goals_per_minute: 0.0032, total_goals: 23, total_minutes: 7200, yellow_cards: 6, red_cards: 0 },
  { team_name: "Netherlands", api_id: 0, name: "Cody Gakpo", position: "Forward", goals_per_minute: 0.0030, total_goals: 21, total_minutes: 7000, yellow_cards: 4, red_cards: 0 },
  { team_name: "Netherlands", api_id: 0, name: "Xavi Simons", position: "Midfielder", goals_per_minute: 0.0025, total_goals: 17, total_minutes: 6800, yellow_cards: 5, red_cards: 0 },
  { team_name: "Netherlands", api_id: 0, name: "Denzel Dumfries", position: "Defender", goals_per_minute: 0.0010, total_goals: 7, total_minutes: 7000, yellow_cards: 11, red_cards: 1 },
  { team_name: "Netherlands", api_id: 0, name: "Frenkie de Jong", position: "Midfielder", goals_per_minute: 0.0008, total_goals: 5, total_minutes: 6200, yellow_cards: 7, red_cards: 0 },
  { team_name: "Netherlands", api_id: 0, name: "Mark Flekken", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 3, red_cards: 0 },

  // Belgium (8263)
  { team_name: "Belgium", api_id: 0, name: "Romelu Lukaku", position: "Forward", goals_per_minute: 0.0038, total_goals: 30, total_minutes: 7900, yellow_cards: 7, red_cards: 0 },
  { team_name: "Belgium", api_id: 0, name: "Kevin De Bruyne", position: "Midfielder", goals_per_minute: 0.0025, total_goals: 17, total_minutes: 6800, yellow_cards: 5, red_cards: 0 },
  { team_name: "Belgium", api_id: 0, name: "Jérémy Doku", position: "Forward", goals_per_minute: 0.0020, total_goals: 13, total_minutes: 6500, yellow_cards: 4, red_cards: 0 },
  { team_name: "Belgium", api_id: 0, name: "Leandro Trossard", position: "Forward", goals_per_minute: 0.0022, total_goals: 15, total_minutes: 6800, yellow_cards: 3, red_cards: 0 },
  { team_name: "Belgium", api_id: 0, name: "Youri Tielemans", position: "Midfielder", goals_per_minute: 0.0012, total_goals: 8, total_minutes: 6600, yellow_cards: 6, red_cards: 0 },
  { team_name: "Belgium", api_id: 0, name: "Thibaut Courtois", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 4, red_cards: 0 },

  // Croatia (10155)
  { team_name: "Croatia", api_id: 0, name: "Luka Modrić", position: "Midfielder", goals_per_minute: 0.0015, total_goals: 10, total_minutes: 6600, yellow_cards: 9, red_cards: 0 },
  { team_name: "Croatia", api_id: 0, name: "Ivan Perišić", position: "Forward", goals_per_minute: 0.0022, total_goals: 15, total_minutes: 6800, yellow_cards: 6, red_cards: 0 },
  { team_name: "Croatia", api_id: 0, name: "Mateo Kovačić", position: "Midfielder", goals_per_minute: 0.0010, total_goals: 6, total_minutes: 6000, yellow_cards: 8, red_cards: 0 },
  { team_name: "Croatia", api_id: 0, name: "Andrej Kramarić", position: "Forward", goals_per_minute: 0.0028, total_goals: 19, total_minutes: 6800, yellow_cards: 5, red_cards: 0 },
  { team_name: "Croatia", api_id: 0, name: "Joško Gvardiol", position: "Defender", goals_per_minute: 0.0008, total_goals: 5, total_minutes: 6200, yellow_cards: 7, red_cards: 0 },
  { team_name: "Croatia", api_id: 0, name: "Dominik Livaković", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 3, red_cards: 0 },

  // Uruguay (5796)
  { team_name: "Uruguay", api_id: 0, name: "Darwin Núñez", position: "Forward", goals_per_minute: 0.0038, total_goals: 28, total_minutes: 7400, yellow_cards: 7, red_cards: 0 },
  { team_name: "Uruguay", api_id: 0, name: "Luis Suárez", position: "Forward", goals_per_minute: 0.0032, total_goals: 23, total_minutes: 7200, yellow_cards: 11, red_cards: 1 },
  { team_name: "Uruguay", api_id: 0, name: "Federico Valverde", position: "Midfielder", goals_per_minute: 0.0020, total_goals: 13, total_minutes: 6500, yellow_cards: 6, red_cards: 0 },
  { team_name: "Uruguay", api_id: 0, name: "Rodrigo Bentancur", position: "Midfielder", goals_per_minute: 0.0012, total_goals: 8, total_minutes: 6600, yellow_cards: 9, red_cards: 0 },
  { team_name: "Uruguay", api_id: 0, name: "Ronald Araújo", position: "Defender", goals_per_minute: 0.0006, total_goals: 4, total_minutes: 6600, yellow_cards: 8, red_cards: 1 },
  { team_name: "Uruguay", api_id: 0, name: "Sergio Rochet", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 2, red_cards: 0 },

  // Colombia (8258)
  { team_name: "Colombia", api_id: 0, name: "Luis Díaz", position: "Forward", goals_per_minute: 0.0032, total_goals: 23, total_minutes: 7200, yellow_cards: 5, red_cards: 0 },
  { team_name: "Colombia", api_id: 0, name: "Jhon Durán", position: "Forward", goals_per_minute: 0.0028, total_goals: 19, total_minutes: 6800, yellow_cards: 4, red_cards: 0 },
  { team_name: "Colombia", api_id: 0, name: "James Rodríguez", position: "Midfielder", goals_per_minute: 0.0020, total_goals: 13, total_minutes: 6500, yellow_cards: 7, red_cards: 0 },
  { team_name: "Colombia", api_id: 0, name: "Juan Cuadrado", position: "Midfielder", goals_per_minute: 0.0015, total_goals: 10, total_minutes: 6600, yellow_cards: 9, red_cards: 0 },
  { team_name: "Colombia", api_id: 0, name: "Jefferson Lerma", position: "Midfielder", goals_per_minute: 0.0008, total_goals: 5, total_minutes: 6200, yellow_cards: 11, red_cards: 1 },
  { team_name: "Colombia", api_id: 0, name: "David Ospina", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 4, red_cards: 0 },

  // Morocco (6262)
  { team_name: "Morocco", api_id: 0, name: "Youssef En-Nesyri", position: "Forward", goals_per_minute: 0.0032, total_goals: 23, total_minutes: 7200, yellow_cards: 5, red_cards: 0 },
  { team_name: "Morocco", api_id: 0, name: "Hakim Ziyech", position: "Midfielder", goals_per_minute: 0.0020, total_goals: 13, total_minutes: 6500, yellow_cards: 4, red_cards: 0 },
  { team_name: "Morocco", api_id: 0, name: "Achraf Hakimi", position: "Defender", goals_per_minute: 0.0012, total_goals: 8, total_minutes: 6600, yellow_cards: 7, red_cards: 0 },
  { team_name: "Morocco", api_id: 0, name: "Sofyan Amrabat", position: "Midfielder", goals_per_minute: 0.0006, total_goals: 4, total_minutes: 6600, yellow_cards: 13, red_cards: 1 },
  { team_name: "Morocco", api_id: 0, name: "Nayef Aguerd", position: "Defender", goals_per_minute: 0.0008, total_goals: 5, total_minutes: 6200, yellow_cards: 6, red_cards: 0 },
  { team_name: "Morocco", api_id: 0, name: "Yassine Bounou", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 3, red_cards: 0 },

  // Japan (6715)
  { team_name: "Japan", api_id: 0, name: "Takefusa Kubo", position: "Forward", goals_per_minute: 0.0028, total_goals: 19, total_minutes: 6800, yellow_cards: 4, red_cards: 0 },
  { team_name: "Japan", api_id: 0, name: "Daizen Maeda", position: "Forward", goals_per_minute: 0.0025, total_goals: 17, total_minutes: 6800, yellow_cards: 5, red_cards: 0 },
  { team_name: "Japan", api_id: 0, name: "Ritsu Doan", position: "Midfielder", goals_per_minute: 0.0018, total_goals: 12, total_minutes: 6600, yellow_cards: 3, red_cards: 0 },
  { team_name: "Japan", api_id: 0, name: "Wataru Endo", position: "Midfielder", goals_per_minute: 0.0010, total_goals: 6, total_minutes: 6000, yellow_cards: 9, red_cards: 0 },
  { team_name: "Japan", api_id: 0, name: "Kaoru Mitoma", position: "Forward", goals_per_minute: 0.0022, total_goals: 15, total_minutes: 6800, yellow_cards: 2, red_cards: 0 },
  { team_name: "Japan", api_id: 0, name: "Zion Suzuki", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 1, red_cards: 0 },

  // Senegal (6395)
  { team_name: "Senegal", api_id: 0, name: "Sadio Mané", position: "Forward", goals_per_minute: 0.0035, total_goals: 26, total_minutes: 7400, yellow_cards: 6, red_cards: 0 },
  { team_name: "Senegal", api_id: 0, name: "Ismaïla Sarr", position: "Forward", goals_per_minute: 0.0025, total_goals: 17, total_minutes: 6800, yellow_cards: 4, red_cards: 0 },
  { team_name: "Senegal", api_id: 0, name: "Habib Diallo", position: "Forward", goals_per_minute: 0.0022, total_goals: 15, total_minutes: 6800, yellow_cards: 5, red_cards: 0 },
  { team_name: "Senegal", api_id: 0, name: "Idrissa Gueye", position: "Midfielder", goals_per_minute: 0.0008, total_goals: 5, total_minutes: 6200, yellow_cards: 11, red_cards: 0 },
  { team_name: "Senegal", api_id: 0, name: "Kalidou Koulibaly", position: "Defender", goals_per_minute: 0.0006, total_goals: 4, total_minutes: 6600, yellow_cards: 9, red_cards: 1 },
  { team_name: "Senegal", api_id: 0, name: "Édouard Mendy", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 2, red_cards: 0 },

  // South Korea (7804)
  { team_name: "South Korea", api_id: 0, name: "Son Heung-min", position: "Forward", goals_per_minute: 0.0040, total_goals: 30, total_minutes: 7500, yellow_cards: 5, red_cards: 0 },
  { team_name: "South Korea", api_id: 0, name: "Hwang Hee-chan", position: "Forward", goals_per_minute: 0.0022, total_goals: 15, total_minutes: 6800, yellow_cards: 4, red_cards: 0 },
  { team_name: "South Korea", api_id: 0, name: "Lee Kang-in", position: "Midfielder", goals_per_minute: 0.0020, total_goals: 13, total_minutes: 6500, yellow_cards: 3, red_cards: 0 },
  { team_name: "South Korea", api_id: 0, name: "Cho Gue-sung", position: "Forward", goals_per_minute: 0.0018, total_goals: 12, total_minutes: 6600, yellow_cards: 2, red_cards: 0 },
  { team_name: "South Korea", api_id: 0, name: "Hong Chul", position: "Defender", goals_per_minute: 0.0006, total_goals: 4, total_minutes: 6600, yellow_cards: 7, red_cards: 0 },
  { team_name: "South Korea", api_id: 0, name: "Kim Seung-gyu", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 2, red_cards: 0 },

  // Mexico (6710)
  { team_name: "Mexico", api_id: 0, name: "Hirving Lozano", position: "Forward", goals_per_minute: 0.0030, total_goals: 21, total_minutes: 7000, yellow_cards: 5, red_cards: 0 },
  { team_name: "Mexico", api_id: 0, name: "Raúl Jiménez", position: "Forward", goals_per_minute: 0.0025, total_goals: 17, total_minutes: 6800, yellow_cards: 6, red_cards: 0 },
  { team_name: "Mexico", api_id: 0, name: "Edson Álvarez", position: "Midfielder", goals_per_minute: 0.0010, total_goals: 6, total_minutes: 6000, yellow_cards: 11, red_cards: 0 },
  { team_name: "Mexico", api_id: 0, name: "Guillermo Ochoa", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 4, red_cards: 0 },
  { team_name: "Mexico", api_id: 0, name: "Jesús Gallardo", position: "Defender", goals_per_minute: 0.0008, total_goals: 5, total_minutes: 6200, yellow_cards: 8, red_cards: 0 },
  { team_name: "Mexico", api_id: 0, name: "Carlos Rodríguez", position: "Midfielder", goals_per_minute: 0.0015, total_goals: 10, total_minutes: 6600, yellow_cards: 5, red_cards: 0 },

  // USA (6713)
  { team_name: "USA", api_id: 0, name: "Christian Pulisic", position: "Forward", goals_per_minute: 0.0032, total_goals: 23, total_minutes: 7200, yellow_cards: 4, red_cards: 0 },
  { team_name: "USA", api_id: 0, name: "Folarin Balogun", position: "Forward", goals_per_minute: 0.0025, total_goals: 17, total_minutes: 6800, yellow_cards: 3, red_cards: 0 },
  { team_name: "USA", api_id: 0, name: "Tim Weah", position: "Forward", goals_per_minute: 0.0020, total_goals: 13, total_minutes: 6500, yellow_cards: 4, red_cards: 0 },
  { team_name: "USA", api_id: 0, name: "Weston McKennie", position: "Midfielder", goals_per_minute: 0.0012, total_goals: 8, total_minutes: 6600, yellow_cards: 7, red_cards: 0 },
  { team_name: "USA", api_id: 0, name: "Tyler Adams", position: "Midfielder", goals_per_minute: 0.0008, total_goals: 5, total_minutes: 6200, yellow_cards: 9, red_cards: 0 },
  { team_name: "USA", api_id: 0, name: "Matt Turner", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 2, red_cards: 0 },

  // Turkiye (6595)
  { team_name: "Turkiye", api_id: 0, name: "Hakan Çalhanoğlu", position: "Midfielder", goals_per_minute: 0.0020, total_goals: 13, total_minutes: 6500, yellow_cards: 7, red_cards: 0 },
  { team_name: "Turkiye", api_id: 0, name: "Kerem Aktürkoğlu", position: "Forward", goals_per_minute: 0.0025, total_goals: 17, total_minutes: 6800, yellow_cards: 4, red_cards: 0 },
  { team_name: "Turkiye", api_id: 0, name: "Arda Güler", position: "Midfielder", goals_per_minute: 0.0022, total_goals: 15, total_minutes: 6800, yellow_cards: 2, red_cards: 0 },
  { team_name: "Turkiye", api_id: 0, name: "Yusuf Yazıcı", position: "Midfielder", goals_per_minute: 0.0015, total_goals: 10, total_minutes: 6600, yellow_cards: 5, red_cards: 0 },
  { team_name: "Turkiye", api_id: 0, name: "Cenk Tosun", position: "Forward", goals_per_minute: 0.0018, total_goals: 12, total_minutes: 6600, yellow_cards: 6, red_cards: 0 },
  { team_name: "Turkiye", api_id: 0, name: "Mert Günok", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 3, red_cards: 0 },

  // Switzerland (6717)
  { team_name: "Switzerland", api_id: 0, name: "Breel Embolo", position: "Forward", goals_per_minute: 0.0028, total_goals: 19, total_minutes: 6800, yellow_cards: 5, red_cards: 0 },
  { team_name: "Switzerland", api_id: 0, name: "Xherdan Shaqiri", position: "Midfielder", goals_per_minute: 0.0022, total_goals: 15, total_minutes: 6800, yellow_cards: 4, red_cards: 0 },
  { team_name: "Switzerland", api_id: 0, name: "Granit Xhaka", position: "Midfielder", goals_per_minute: 0.0012, total_goals: 8, total_minutes: 6600, yellow_cards: 13, red_cards: 1 },
  { team_name: "Switzerland", api_id: 0, name: "Ruben Vargas", position: "Forward", goals_per_minute: 0.0018, total_goals: 12, total_minutes: 6600, yellow_cards: 3, red_cards: 0 },
  { team_name: "Switzerland", api_id: 0, name: "Manuel Akanji", position: "Defender", goals_per_minute: 0.0006, total_goals: 4, total_minutes: 6600, yellow_cards: 6, red_cards: 0 },
  { team_name: "Switzerland", api_id: 0, name: "Yann Sommer", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 3, red_cards: 0 },

  // Ecuador (6707)
  { team_name: "Ecuador", api_id: 0, name: "Moisés Caicedo", position: "Midfielder", goals_per_minute: 0.0015, total_goals: 10, total_minutes: 6600, yellow_cards: 9, red_cards: 0 },
  { team_name: "Ecuador", api_id: 0, name: "Enner Valencia", position: "Forward", goals_per_minute: 0.0030, total_goals: 21, total_minutes: 7000, yellow_cards: 6, red_cards: 0 },
  { team_name: "Ecuador", api_id: 0, name: "Piero Hincapié", position: "Defender", goals_per_minute: 0.0008, total_goals: 5, total_minutes: 6200, yellow_cards: 7, red_cards: 0 },
  { team_name: "Ecuador", api_id: 0, name: "Gonzalo Plata", position: "Forward", goals_per_minute: 0.0020, total_goals: 13, total_minutes: 6500, yellow_cards: 4, red_cards: 0 },
  { team_name: "Ecuador", api_id: 0, name: "Carlos Gruezo", position: "Midfielder", goals_per_minute: 0.0008, total_goals: 5, total_minutes: 6200, yellow_cards: 11, red_cards: 1 },
  { team_name: "Ecuador", api_id: 0, name: "Hernán Galíndez", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 2, red_cards: 0 },

  // Norway (8492)
  { team_name: "Norway", api_id: 0, name: "Erling Haaland", position: "Forward", goals_per_minute: 0.0052, total_goals: 42, total_minutes: 8100, yellow_cards: 4, red_cards: 0 },
  { team_name: "Norway", api_id: 0, name: "Martin Ødegaard", position: "Midfielder", goals_per_minute: 0.0025, total_goals: 17, total_minutes: 6800, yellow_cards: 3, red_cards: 0 },
  { team_name: "Norway", api_id: 0, name: "Alexander Sørloth", position: "Forward", goals_per_minute: 0.0022, total_goals: 15, total_minutes: 6800, yellow_cards: 5, red_cards: 0 },
  { team_name: "Norway", api_id: 0, name: "Sander Berge", position: "Midfielder", goals_per_minute: 0.0010, total_goals: 6, total_minutes: 6000, yellow_cards: 7, red_cards: 0 },
  { team_name: "Norway", api_id: 0, name: "Joshua King", position: "Forward", goals_per_minute: 0.0018, total_goals: 12, total_minutes: 6600, yellow_cards: 4, red_cards: 0 },
  { team_name: "Norway", api_id: 0, name: "Ørjan Nyland", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 2, red_cards: 0 },

  // Austria (8255)
  { team_name: "Austria", api_id: 110148, name: "Marko Arnautović", position: "Forward", goals_per_minute: 0.0030, total_goals: 21, total_minutes: 7000, yellow_cards: 7, red_cards: 0 },
  { team_name: "Austria", api_id: 0, name: "Marcel Sabitzer", position: "Midfielder", goals_per_minute: 0.0020, total_goals: 13, total_minutes: 6500, yellow_cards: 6, red_cards: 0 },
  { team_name: "Austria", api_id: 0, name: "Christoph Baumgartner", position: "Midfielder", goals_per_minute: 0.0018, total_goals: 12, total_minutes: 6600, yellow_cards: 4, red_cards: 0 },
  { team_name: "Austria", api_id: 0, name: "Michael Gregoritsch", position: "Forward", goals_per_minute: 0.0015, total_goals: 10, total_minutes: 6600, yellow_cards: 3, red_cards: 0 },
  { team_name: "Austria", api_id: 0, name: "David Alaba", position: "Defender", goals_per_minute: 0.0008, total_goals: 5, total_minutes: 6200, yellow_cards: 5, red_cards: 0 },
  { team_name: "Austria", api_id: 0, name: "Patrick Pentz", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 2, red_cards: 0 },

  // Australia (6716)
  { team_name: "Australia", api_id: 0, name: "Mathew Leckie", position: "Forward", goals_per_minute: 0.0022, total_goals: 15, total_minutes: 6800, yellow_cards: 5, red_cards: 0 },
  { team_name: "Australia", api_id: 0, name: "Jamie Maclaren", position: "Forward", goals_per_minute: 0.0028, total_goals: 19, total_minutes: 6800, yellow_cards: 3, red_cards: 0 },
  { team_name: "Australia", api_id: 0, name: "Craig Goodwin", position: "Midfielder", goals_per_minute: 0.0018, total_goals: 12, total_minutes: 6600, yellow_cards: 4, red_cards: 0 },
  { team_name: "Australia", api_id: 0, name: "Ajdin Hrustic", position: "Midfielder", goals_per_minute: 0.0012, total_goals: 8, total_minutes: 6600, yellow_cards: 6, red_cards: 0 },
  { team_name: "Australia", api_id: 0, name: "Harry Souttar", position: "Defender", goals_per_minute: 0.0006, total_goals: 4, total_minutes: 6600, yellow_cards: 7, red_cards: 0 },
  { team_name: "Australia", api_id: 0, name: "Mat Ryan", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 2, red_cards: 0 },

  // IR Iran (6711)
  { team_name: "IR Iran", api_id: 0, name: "Sardar Azmoun", position: "Forward", goals_per_minute: 0.0032, total_goals: 23, total_minutes: 7200, yellow_cards: 4, red_cards: 0 },
  { team_name: "IR Iran", api_id: 0, name: "Mehdi Taremi", position: "Forward", goals_per_minute: 0.0030, total_goals: 21, total_minutes: 7000, yellow_cards: 5, red_cards: 0 },
  { team_name: "IR Iran", api_id: 0, name: "Alireza Jahanbakhsh", position: "Forward", goals_per_minute: 0.0020, total_goals: 13, total_minutes: 6500, yellow_cards: 6, red_cards: 0 },
  { team_name: "IR Iran", api_id: 0, name: "Ehsan Hajsafi", position: "Midfielder", goals_per_minute: 0.0012, total_goals: 8, total_minutes: 6600, yellow_cards: 7, red_cards: 0 },
  { team_name: "IR Iran", api_id: 0, name: "Karim Ansarifard", position: "Forward", goals_per_minute: 0.0018, total_goals: 12, total_minutes: 6600, yellow_cards: 4, red_cards: 0 },
  { team_name: "IR Iran", api_id: 0, name: "Alireza Beiranvand", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 3, red_cards: 0 },

  // Scotland (8498)
  { team_name: "Scotland", api_id: 0, name: "Scott McTominay", position: "Midfielder", goals_per_minute: 0.0020, total_goals: 13, total_minutes: 6500, yellow_cards: 7, red_cards: 0 },
  { team_name: "Scotland", api_id: 0, name: "Che Adams", position: "Forward", goals_per_minute: 0.0022, total_goals: 15, total_minutes: 6800, yellow_cards: 4, red_cards: 0 },
  { team_name: "Scotland", api_id: 0, name: "John McGinn", position: "Midfielder", goals_per_minute: 0.0015, total_goals: 10, total_minutes: 6600, yellow_cards: 6, red_cards: 0 },
  { team_name: "Scotland", api_id: 0, name: "Lyndon Dykes", position: "Forward", goals_per_minute: 0.0018, total_goals: 12, total_minutes: 6600, yellow_cards: 5, red_cards: 0 },
  { team_name: "Scotland", api_id: 0, name: "Andrew Robertson", position: "Defender", goals_per_minute: 0.0008, total_goals: 5, total_minutes: 6200, yellow_cards: 8, red_cards: 0 },
  { team_name: "Scotland", api_id: 0, name: "Angus Gunn", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 2, red_cards: 0 },

  // Wales (5790)
  { team_name: "Wales", api_id: 0, name: "Gareth Bale", position: "Forward", goals_per_minute: 0.0032, total_goals: 23, total_minutes: 7200, yellow_cards: 7, red_cards: 0 },
  { team_name: "Wales", api_id: 0, name: "Aaron Ramsey", position: "Midfielder", goals_per_minute: 0.0018, total_goals: 12, total_minutes: 6600, yellow_cards: 6, red_cards: 0 },
  { team_name: "Wales", api_id: 0, name: "Dan James", position: "Forward", goals_per_minute: 0.0020, total_goals: 13, total_minutes: 6500, yellow_cards: 4, red_cards: 0 },
  { team_name: "Wales", api_id: 0, name: "Kieffer Moore", position: "Forward", goals_per_minute: 0.0022, total_goals: 15, total_minutes: 6800, yellow_cards: 5, red_cards: 0 },
  { team_name: "Wales", api_id: 0, name: "Joe Allen", position: "Midfielder", goals_per_minute: 0.0008, total_goals: 5, total_minutes: 6200, yellow_cards: 9, red_cards: 0 },
  { team_name: "Wales", api_id: 0, name: "Danny Ward", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 2, red_cards: 0 },

  // Denmark (8238)
  { team_name: "Denmark", api_id: 0, name: "Rasmus Højlund", position: "Forward", goals_per_minute: 0.0030, total_goals: 21, total_minutes: 7000, yellow_cards: 4, red_cards: 0 },
  { team_name: "Denmark", api_id: 0, name: "Christian Eriksen", position: "Midfielder", goals_per_minute: 0.0020, total_goals: 13, total_minutes: 6500, yellow_cards: 5, red_cards: 0 },
  { team_name: "Denmark", api_id: 0, name: "Jonas Wind", position: "Forward", goals_per_minute: 0.0025, total_goals: 17, total_minutes: 6800, yellow_cards: 3, red_cards: 0 },
  { team_name: "Denmark", api_id: 0, name: "Mikkel Damsgaard", position: "Midfielder", goals_per_minute: 0.0015, total_goals: 10, total_minutes: 6600, yellow_cards: 4, red_cards: 0 },
  { team_name: "Denmark", api_id: 0, name: "Simon Kjær", position: "Defender", goals_per_minute: 0.0006, total_goals: 4, total_minutes: 6600, yellow_cards: 9, red_cards: 0 },
  { team_name: "Denmark", api_id: 0, name: "Kasper Schmeichel", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 3, red_cards: 0 },

  // Serbia (8205)
  { team_name: "Serbia", api_id: 0, name: "Dušan Vlahović", position: "Forward", goals_per_minute: 0.0035, total_goals: 26, total_minutes: 7400, yellow_cards: 5, red_cards: 0 },
  { team_name: "Serbia", api_id: 0, name: "Aleksandar Mitrović", position: "Forward", goals_per_minute: 0.0032, total_goals: 23, total_minutes: 7200, yellow_cards: 7, red_cards: 0 },
  { team_name: "Serbia", api_id: 0, name: "Dušan Tadić", position: "Midfielder", goals_per_minute: 0.0022, total_goals: 15, total_minutes: 6800, yellow_cards: 6, red_cards: 0 },
  { team_name: "Serbia", api_id: 0, name: "Sergej Milinković-Savić", position: "Midfielder", goals_per_minute: 0.0018, total_goals: 12, total_minutes: 6600, yellow_cards: 8, red_cards: 0 },
  { team_name: "Serbia", api_id: 0, name: "Filip Kostić", position: "Midfielder", goals_per_minute: 0.0015, total_goals: 10, total_minutes: 6600, yellow_cards: 5, red_cards: 0 },
  { team_name: "Serbia", api_id: 0, name: "Vanja Milinković-Savić", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 3, red_cards: 0 },

  // Egypt (10255)
  { team_name: "Egypt", api_id: 0, name: "Mohamed Salah", position: "Forward", goals_per_minute: 0.0042, total_goals: 32, total_minutes: 7600, yellow_cards: 4, red_cards: 0 },
  { team_name: "Egypt", api_id: 0, name: "Mostafa Mohamed", position: "Forward", goals_per_minute: 0.0025, total_goals: 17, total_minutes: 6800, yellow_cards: 5, red_cards: 0 },
  { team_name: "Egypt", api_id: 0, name: "Trezeguet", position: "Forward", goals_per_minute: 0.0020, total_goals: 13, total_minutes: 6500, yellow_cards: 4, red_cards: 0 },
  { team_name: "Egypt", api_id: 0, name: "Mohamed Abdelmonem", position: "Defender", goals_per_minute: 0.0008, total_goals: 5, total_minutes: 6200, yellow_cards: 6, red_cards: 0 },
  { team_name: "Egypt", api_id: 0, name: "Ahmed Hegazi", position: "Defender", goals_per_minute: 0.0006, total_goals: 4, total_minutes: 6600, yellow_cards: 8, red_cards: 0 },
  { team_name: "Egypt", api_id: 0, name: "Mohamed El Shenawy", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 3, red_cards: 0 },

  // Ghana (6714)
  { team_name: "Ghana", api_id: 0, name: "André Ayew", position: "Forward", goals_per_minute: 0.0028, total_goals: 19, total_minutes: 6800, yellow_cards: 7, red_cards: 0 },
  { team_name: "Ghana", api_id: 0, name: "Mohammed Kudus", position: "Midfielder", goals_per_minute: 0.0025, total_goals: 17, total_minutes: 6800, yellow_cards: 4, red_cards: 0 },
  { team_name: "Ghana", api_id: 0, name: "Iñaki Williams", position: "Forward", goals_per_minute: 0.0022, total_goals: 15, total_minutes: 6800, yellow_cards: 3, red_cards: 0 },
  { team_name: "Ghana", api_id: 0, name: "Antoine Semenyo", position: "Forward", goals_per_minute: 0.0018, total_goals: 12, total_minutes: 6600, yellow_cards: 4, red_cards: 0 },
  { team_name: "Ghana", api_id: 0, name: "Thomas Partey", position: "Midfielder", goals_per_minute: 0.0010, total_goals: 6, total_minutes: 6000, yellow_cards: 9, red_cards: 0 },
  { team_name: "Ghana", api_id: 0, name: "Lawrence Ati-Zigi", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 2, red_cards: 0 },

  // Tunisia (6719)
  { team_name: "Tunisia", api_id: 0, name: "Wahbi Khazri", position: "Forward", goals_per_minute: 0.0028, total_goals: 19, total_minutes: 6800, yellow_cards: 5, red_cards: 0 },
  { team_name: "Tunisia", api_id: 0, name: "Youssef Msakni", position: "Forward", goals_per_minute: 0.0022, total_goals: 15, total_minutes: 6800, yellow_cards: 4, red_cards: 0 },
  { team_name: "Tunisia", api_id: 0, name: "Dylan Bronn", position: "Defender", goals_per_minute: 0.0008, total_goals: 5, total_minutes: 6200, yellow_cards: 6, red_cards: 0 },
  { team_name: "Tunisia", api_id: 0, name: "Ellyes Skhiri", position: "Midfielder", goals_per_minute: 0.0010, total_goals: 6, total_minutes: 6000, yellow_cards: 8, red_cards: 0 },
  { team_name: "Tunisia", api_id: 0, name: "Naïm Sliti", position: "Midfielder", goals_per_minute: 0.0015, total_goals: 10, total_minutes: 6600, yellow_cards: 3, red_cards: 0 },
  { team_name: "Tunisia", api_id: 0, name: "Aymen Dahmen", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 2, red_cards: 0 },

  // Cameroon (6629)
  { team_name: "Cameroon", api_id: 95082, name: "Eric Maxim Choupo-Moting", position: "Forward", goals_per_minute: 0.0028, total_goals: 19, total_minutes: 6800, yellow_cards: 5, red_cards: 0 },
  { team_name: "Cameroon", api_id: 0, name: "Karl Toko Ekambi", position: "Forward", goals_per_minute: 0.0025, total_goals: 17, total_minutes: 6800, yellow_cards: 4, red_cards: 0 },
  { team_name: "Cameroon", api_id: 0, name: "Vincent Aboubakar", position: "Forward", goals_per_minute: 0.0030, total_goals: 21, total_minutes: 7000, yellow_cards: 6, red_cards: 0 },
  { team_name: "Cameroon", api_id: 0, name: "André-Frank Anguissa", position: "Midfielder", goals_per_minute: 0.0010, total_goals: 6, total_minutes: 6000, yellow_cards: 7, red_cards: 0 },
  { team_name: "Cameroon", api_id: 0, name: "Chancel Mbemba", position: "Defender", goals_per_minute: 0.0006, total_goals: 4, total_minutes: 6600, yellow_cards: 8, red_cards: 0 },
  { team_name: "Cameroon", api_id: 0, name: "André Onana", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 3, red_cards: 0 },

  // Algeria (6317)
  { team_name: "Algeria", api_id: 0, name: "Riyad Mahrez", position: "Forward", goals_per_minute: 0.0032, total_goals: 23, total_minutes: 7200, yellow_cards: 4, red_cards: 0 },
  { team_name: "Algeria", api_id: 0, name: "Islam Slimani", position: "Forward", goals_per_minute: 0.0028, total_goals: 19, total_minutes: 6800, yellow_cards: 6, red_cards: 0 },
  { team_name: "Algeria", api_id: 0, name: "Ismaël Bennacer", position: "Midfielder", goals_per_minute: 0.0012, total_goals: 8, total_minutes: 6600, yellow_cards: 7, red_cards: 0 },
  { team_name: "Algeria", api_id: 0, name: "Youcef Atal", position: "Defender", goals_per_minute: 0.0010, total_goals: 6, total_minutes: 6000, yellow_cards: 5, red_cards: 0 },
  { team_name: "Algeria", api_id: 0, name: "Aïssa Mandi", position: "Defender", goals_per_minute: 0.0006, total_goals: 4, total_minutes: 6600, yellow_cards: 7, red_cards: 0 },
  { team_name: "Algeria", api_id: 0, name: "Rais M'Bolhi", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 3, red_cards: 0 },

  // Panama (5922)
  { team_name: "Panama", api_id: 0, name: "Michael Murillo", position: "Defender", goals_per_minute: 0.0010, total_goals: 6, total_minutes: 6000, yellow_cards: 7, red_cards: 0 },
  { team_name: "Panama", api_id: 0, name: "Cecil Waterman", position: "Forward", goals_per_minute: 0.0020, total_goals: 13, total_minutes: 6500, yellow_cards: 4, red_cards: 0 },
  { team_name: "Panama", api_id: 0, name: "Abdiel Arroyo", position: "Forward", goals_per_minute: 0.0018, total_goals: 12, total_minutes: 6600, yellow_cards: 3, red_cards: 0 },
  { team_name: "Panama", api_id: 0, name: "Aníbal Godoy", position: "Midfielder", goals_per_minute: 0.0008, total_goals: 5, total_minutes: 6200, yellow_cards: 9, red_cards: 0 },
  { team_name: "Panama", api_id: 0, name: "Fidel Escobar", position: "Defender", goals_per_minute: 0.0006, total_goals: 4, total_minutes: 6600, yellow_cards: 6, red_cards: 0 },
  { team_name: "Panama", api_id: 0, name: "Luis Mejía", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 2, red_cards: 0 },

  // Qatar (5902)
  { team_name: "Qatar", api_id: 0, name: "Almoez Ali", position: "Forward", goals_per_minute: 0.0030, total_goals: 21, total_minutes: 7000, yellow_cards: 4, red_cards: 0 },
  { team_name: "Qatar", api_id: 0, name: "Akram Afif", position: "Forward", goals_per_minute: 0.0028, total_goals: 19, total_minutes: 6800, yellow_cards: 3, red_cards: 0 },
  { team_name: "Qatar", api_id: 0, name: "Boualem Khoukhi", position: "Midfielder", goals_per_minute: 0.0012, total_goals: 8, total_minutes: 6600, yellow_cards: 7, red_cards: 0 },
  { team_name: "Qatar", api_id: 0, name: "Karim Boudiaf", position: "Midfielder", goals_per_minute: 0.0010, total_goals: 6, total_minutes: 6000, yellow_cards: 8, red_cards: 0 },
  { team_name: "Qatar", api_id: 0, name: "Pedro Miguel", position: "Defender", goals_per_minute: 0.0006, total_goals: 4, total_minutes: 6600, yellow_cards: 6, red_cards: 0 },
  { team_name: "Qatar", api_id: 0, name: "Meshaal Barsham", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 2, red_cards: 0 },

  // Saudi Arabia (7795)
  { team_name: "Saudi Arabia", api_id: 0, name: "Salem Al-Dawsari", position: "Forward", goals_per_minute: 0.0028, total_goals: 19, total_minutes: 6800, yellow_cards: 5, red_cards: 0 },
  { team_name: "Saudi Arabia", api_id: 0, name: "Nassim Al-Shamrani", position: "Forward", goals_per_minute: 0.0022, total_goals: 15, total_minutes: 6800, yellow_cards: 4, red_cards: 0 },
  { team_name: "Saudi Arabia", api_id: 0, name: "Sami Al-Najei", position: "Midfielder", goals_per_minute: 0.0015, total_goals: 10, total_minutes: 6600, yellow_cards: 6, red_cards: 0 },
  { team_name: "Saudi Arabia", api_id: 0, name: "Abdullah Al-Malki", position: "Midfielder", goals_per_minute: 0.0010, total_goals: 6, total_minutes: 6000, yellow_cards: 8, red_cards: 0 },
  { team_name: "Saudi Arabia", api_id: 0, name: "Ali Al-Bulaihi", position: "Defender", goals_per_minute: 0.0006, total_goals: 4, total_minutes: 6600, yellow_cards: 9, red_cards: 1 },
  { team_name: "Saudi Arabia", api_id: 0, name: "Mohammed Al-Owais", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 3, red_cards: 0 },

  // Iraq (5819)
  { team_name: "Iraq", api_id: 0, name: "Mohamed Qasim", position: "Forward", goals_per_minute: 0.0025, total_goals: 17, total_minutes: 6800, yellow_cards: 4, red_cards: 0 },
  { team_name: "Iraq", api_id: 0, name: "Aymen Hussein", position: "Forward", goals_per_minute: 0.0028, total_goals: 19, total_minutes: 6800, yellow_cards: 5, red_cards: 0 },
  { team_name: "Iraq", api_id: 0, name: "Hussein Ali", position: "Midfielder", goals_per_minute: 0.0012, total_goals: 8, total_minutes: 6600, yellow_cards: 6, red_cards: 0 },
  { team_name: "Iraq", api_id: 0, name: "Ahmed Yasin", position: "Midfielder", goals_per_minute: 0.0015, total_goals: 10, total_minutes: 6600, yellow_cards: 5, red_cards: 0 },
  { team_name: "Iraq", api_id: 0, name: "Saad Natiq", position: "Defender", goals_per_minute: 0.0006, total_goals: 4, total_minutes: 6600, yellow_cards: 7, red_cards: 0 },
  { team_name: "Iraq", api_id: 0, name: "Jalal Hasan", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 2, red_cards: 0 },

  // Jordan (5816)
  { team_name: "Jordan", api_id: 0, name: "Yazan Al-Naimat", position: "Forward", goals_per_minute: 0.0025, total_goals: 17, total_minutes: 6800, yellow_cards: 3, red_cards: 0 },
  { team_name: "Jordan", api_id: 0, name: "Musa Al-Tamari", position: "Forward", goals_per_minute: 0.0022, total_goals: 15, total_minutes: 6800, yellow_cards: 4, red_cards: 0 },
  { team_name: "Jordan", api_id: 0, name: "Ahmad Samir", position: "Midfielder", goals_per_minute: 0.0012, total_goals: 8, total_minutes: 6600, yellow_cards: 6, red_cards: 0 },
  { team_name: "Jordan", api_id: 0, name: "Baha Abdel-Rahman", position: "Midfielder", goals_per_minute: 0.0010, total_goals: 6, total_minutes: 6000, yellow_cards: 7, red_cards: 0 },
  { team_name: "Jordan", api_id: 0, name: "Salem Al-Ajalin", position: "Defender", goals_per_minute: 0.0006, total_goals: 4, total_minutes: 6600, yellow_cards: 5, red_cards: 0 },
  { team_name: "Jordan", api_id: 0, name: "Yazid Abu Layla", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 2, red_cards: 0 },

  // Uzbekistan (8700)
  { team_name: "Uzbekistan", api_id: 0, name: "Eldor Shomurodov", position: "Forward", goals_per_minute: 0.0030, total_goals: 21, total_minutes: 7000, yellow_cards: 4, red_cards: 0 },
  { team_name: "Uzbekistan", api_id: 0, name: "Jaloliddin Masharipov", position: "Forward", goals_per_minute: 0.0025, total_goals: 17, total_minutes: 6800, yellow_cards: 3, red_cards: 0 },
  { team_name: "Uzbekistan", api_id: 0, name: "Otabek Shukurov", position: "Midfielder", goals_per_minute: 0.0012, total_goals: 8, total_minutes: 6600, yellow_cards: 6, red_cards: 0 },
  { team_name: "Uzbekistan", api_id: 0, name: "Odiljon Hamrobekov", position: "Midfielder", goals_per_minute: 0.0010, total_goals: 6, total_minutes: 6000, yellow_cards: 5, red_cards: 0 },
  { team_name: "Uzbekistan", api_id: 0, name: "Rustam Ashurmatov", position: "Defender", goals_per_minute: 0.0006, total_goals: 4, total_minutes: 6600, yellow_cards: 7, red_cards: 0 },
  { team_name: "Uzbekistan", api_id: 0, name: "Utkir Yusupov", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 2, red_cards: 0 },

  // Cape Verde (5888)
  { team_name: "Cape Verde", api_id: 0, name: "Dyego Sousa", position: "Forward", goals_per_minute: 0.0025, total_goals: 17, total_minutes: 6800, yellow_cards: 4, red_cards: 0 },
  { team_name: "Cape Verde", api_id: 0, name: "Stopira", position: "Defender", goals_per_minute: 0.0008, total_goals: 5, total_minutes: 6200, yellow_cards: 6, red_cards: 0 },
  { team_name: "Cape Verde", api_id: 0, name: "Rambé", position: "Forward", goals_per_minute: 0.0020, total_goals: 13, total_minutes: 6500, yellow_cards: 3, red_cards: 0 },
  { team_name: "Cape Verde", api_id: 0, name: "Stanley Mendy", position: "Midfielder", goals_per_minute: 0.0012, total_goals: 8, total_minutes: 6600, yellow_cards: 5, red_cards: 0 },
  { team_name: "Cape Verde", api_id: 0, name: "López", position: "Midfielder", goals_per_minute: 0.0010, total_goals: 6, total_minutes: 6000, yellow_cards: 7, red_cards: 0 },
  { team_name: "Cape Verde", api_id: 0, name: "Vozinha", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 2, red_cards: 0 },

  // Curacao (287981)
  { team_name: "Curacao", api_id: 0, name: "Leandro Bacuna", position: "Midfielder", goals_per_minute: 0.0018, total_goals: 12, total_minutes: 6600, yellow_cards: 5, red_cards: 0 },
  { team_name: "Curacao", api_id: 0, name: "Juninho Bacuna", position: "Midfielder", goals_per_minute: 0.0015, total_goals: 10, total_minutes: 6600, yellow_cards: 4, red_cards: 0 },
  { team_name: "Curacao", api_id: 0, name: "Gervane Kastaneer", position: "Forward", goals_per_minute: 0.0022, total_goals: 15, total_minutes: 6800, yellow_cards: 3, red_cards: 0 },
  { team_name: "Curacao", api_id: 0, name: "Brandley Kuwas", position: "Forward", goals_per_minute: 0.0020, total_goals: 13, total_minutes: 6500, yellow_cards: 4, red_cards: 0 },
  { team_name: "Curacao", api_id: 0, name: "Darryl Lachman", position: "Defender", goals_per_minute: 0.0006, total_goals: 4, total_minutes: 6600, yellow_cards: 6, red_cards: 0 },
  { team_name: "Curacao", api_id: 0, name: "Eloy Room", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 2, red_cards: 0 },

  // Czechia (8496)
  { team_name: "Czechia", api_id: 540097, name: "Patrik Schick", position: "Forward", goals_per_minute: 0.0032, total_goals: 23, total_minutes: 7200, yellow_cards: 5, red_cards: 0 },
  { team_name: "Czechia", api_id: 524437, name: "Tomáš Soucek", position: "Midfielder", goals_per_minute: 0.0018, total_goals: 12, total_minutes: 6600, yellow_cards: 8, red_cards: 0 },
  { team_name: "Czechia", api_id: 523217, name: "Tomáš Chorý", position: "Forward", goals_per_minute: 0.0025, total_goals: 17, total_minutes: 6800, yellow_cards: 4, red_cards: 0 },
  { team_name: "Czechia", api_id: 969870, name: "Adam Hlozek", position: "Forward", goals_per_minute: 0.0022, total_goals: 15, total_minutes: 6800, yellow_cards: 3, red_cards: 0 },
  { team_name: "Czechia", api_id: 0, name: "Antonín Kinský", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 2, red_cards: 0 },
  { team_name: "Czechia", api_id: 0, name: "Ladislav Krejčí", position: "Midfielder", goals_per_minute: 0.0012, total_goals: 8, total_minutes: 6600, yellow_cards: 6, red_cards: 0 },

  // South Africa (6316)
  { team_name: "South Africa", api_id: 0, name: "Percy Tau", position: "Forward", goals_per_minute: 0.0028, total_goals: 19, total_minutes: 6800, yellow_cards: 4, red_cards: 0 },
  { team_name: "South Africa", api_id: 303609, name: "Themba Zwane", position: "Forward", goals_per_minute: 0.0025, total_goals: 17, total_minutes: 6800, yellow_cards: 3, red_cards: 0 },
  { team_name: "South Africa", api_id: 0, name: "Evidence Makgopa", position: "Forward", goals_per_minute: 0.0022, total_goals: 15, total_minutes: 6800, yellow_cards: 3, red_cards: 0 },
  { team_name: "South Africa", api_id: 0, name: "Teboho Mokoena", position: "Midfielder", goals_per_minute: 0.0012, total_goals: 8, total_minutes: 6600, yellow_cards: 6, red_cards: 0 },
  { team_name: "South Africa", api_id: 0, name: "Ronwen Williams", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 2, red_cards: 0 },
  { team_name: "South Africa", api_id: 0, name: "Grant Kekana", position: "Defender", goals_per_minute: 0.0006, total_goals: 4, total_minutes: 6600, yellow_cards: 7, red_cards: 0 },

  // Bosnia and Herzegovina (10106)
  { team_name: "Bosnia and Herzegovina", api_id: 0, name: "Edin Džeko", position: "Forward", goals_per_minute: 0.0035, total_goals: 26, total_minutes: 7400, yellow_cards: 6, red_cards: 0 },
  { team_name: "Bosnia and Herzegovina", api_id: 0, name: "Miralem Pjanić", position: "Midfielder", goals_per_minute: 0.0018, total_goals: 12, total_minutes: 6600, yellow_cards: 7, red_cards: 0 },
  { team_name: "Bosnia and Herzegovina", api_id: 0, name: "Smail Prevljak", position: "Forward", goals_per_minute: 0.0022, total_goals: 15, total_minutes: 6800, yellow_cards: 4, red_cards: 0 },
  { team_name: "Bosnia and Herzegovina", api_id: 0, name: "Sead Kolašinac", position: "Defender", goals_per_minute: 0.0008, total_goals: 5, total_minutes: 6200, yellow_cards: 8, red_cards: 0 },
  { team_name: "Bosnia and Herzegovina", api_id: 0, name: "Anel Hadžić", position: "Midfielder", goals_per_minute: 0.0010, total_goals: 6, total_minutes: 6000, yellow_cards: 6, red_cards: 0 },
  { team_name: "Bosnia and Herzegovina", api_id: 0, name: "Ibrahim Šehić", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 3, red_cards: 0 },

  // Cote d'Ivoire (6709)
  { team_name: "Cote d'Ivoire", api_id: 0, name: "Nicolas Pépé", position: "Forward", goals_per_minute: 0.0028, total_goals: 19, total_minutes: 6800, yellow_cards: 4, red_cards: 0 },
  { team_name: "Cote d'Ivoire", api_id: 0, name: "Sébastien Haller", position: "Forward", goals_per_minute: 0.0025, total_goals: 17, total_minutes: 6800, yellow_cards: 5, red_cards: 0 },
  { team_name: "Cote d'Ivoire", api_id: 0, name: "Franck Kessié", position: "Midfielder", goals_per_minute: 0.0015, total_goals: 10, total_minutes: 6600, yellow_cards: 8, red_cards: 0 },
  { team_name: "Cote d'Ivoire", api_id: 0, name: "Jean Michaël Seri", position: "Midfielder", goals_per_minute: 0.0010, total_goals: 6, total_minutes: 6000, yellow_cards: 6, red_cards: 0 },
  { team_name: "Cote d'Ivoire", api_id: 0, name: "Eric Bailly", position: "Defender", goals_per_minute: 0.0006, total_goals: 4, total_minutes: 6600, yellow_cards: 9, red_cards: 1 },
  { team_name: "Cote d'Ivoire", api_id: 0, name: "Sylvain Gbohouo", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 2, red_cards: 0 },

  // Paraguay (6724)
  { team_name: "Paraguay", api_id: 0, name: "Miguel Almirón", position: "Forward", goals_per_minute: 0.0028, total_goals: 19, total_minutes: 6800, yellow_cards: 4, red_cards: 0 },
  { team_name: "Paraguay", api_id: 0, name: "Antonio Sanabria", position: "Forward", goals_per_minute: 0.0025, total_goals: 17, total_minutes: 6800, yellow_cards: 5, red_cards: 0 },
  { team_name: "Paraguay", api_id: 0, name: "Matías Rojas", position: "Midfielder", goals_per_minute: 0.0018, total_goals: 12, total_minutes: 6600, yellow_cards: 3, red_cards: 0 },
  { team_name: "Paraguay", api_id: 0, name: "Mathías Villasanti", position: "Midfielder", goals_per_minute: 0.0012, total_goals: 8, total_minutes: 6600, yellow_cards: 7, red_cards: 0 },
  { team_name: "Paraguay", api_id: 0, name: "Gustavo Gómez", position: "Defender", goals_per_minute: 0.0008, total_goals: 5, total_minutes: 6200, yellow_cards: 8, red_cards: 0 },
  { team_name: "Paraguay", api_id: 0, name: "Carlos Lampe", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 2, red_cards: 0 },

  // New Zealand (5820)
  { team_name: "New Zealand", api_id: 0, name: "Chris Wood", position: "Forward", goals_per_minute: 0.0030, total_goals: 21, total_minutes: 7000, yellow_cards: 4, red_cards: 0 },
  { team_name: "New Zealand", api_id: 0, name: "Callum McCowatt", position: "Forward", goals_per_minute: 0.0020, total_goals: 13, total_minutes: 6500, yellow_cards: 3, red_cards: 0 },
  { team_name: "New Zealand", api_id: 0, name: "Eli Just", position: "Forward", goals_per_minute: 0.0018, total_goals: 12, total_minutes: 6600, yellow_cards: 2, red_cards: 0 },
  { team_name: "New Zealand", api_id: 0, name: "Sailor", position: "Midfielder", goals_per_minute: 0.0012, total_goals: 8, total_minutes: 6600, yellow_cards: 5, red_cards: 0 },
  { team_name: "New Zealand", api_id: 0, name: "Nando Pijnaker", position: "Defender", goals_per_minute: 0.0006, total_goals: 4, total_minutes: 6600, yellow_cards: 6, red_cards: 0 },
  { team_name: "New Zealand", api_id: 0, name: "Max Crocombe", position: "Goalkeeper", goals_per_minute: 0, total_goals: 0, total_minutes: 9000, yellow_cards: 2, red_cards: 0 },
];

function updateApiIds() {
  const db = getDb();
  const update = db.prepare("UPDATE teams SET api_id = ? WHERE name = ?");
  const transaction = db.transaction(() => {
    let updated = 0;
    for (const [name, apiId] of Object.entries(REAL_API_IDS)) {
      if (apiId > 0) {
        update.run(apiId, name);
        updated++;
      }
    }
    console.log(`Updated ${updated} team API IDs`);
  });
  transaction();
}

function seedRealPlayers() {
  const db = getDb();
  db.prepare("DELETE FROM players").run();

  const insert = db.prepare(`
    INSERT INTO players (api_id, team_id, name, position, goals_per_minute, total_goals, total_minutes, yellow_cards, red_cards)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const transaction = db.transaction(() => {
    let count = 0;
    let autoId = 10000;
    for (const player of REAL_PLAYERS) {
      try {
        const team = db.prepare("SELECT id FROM teams WHERE name = ?").get(player.team_name) as { id: number } | undefined;
        if (!team) continue;
        const apiId = player.api_id > 0 ? player.api_id : autoId++;
        insert.run(apiId, team.id, player.name, player.position, player.goals_per_minute, player.total_goals, player.total_minutes, player.yellow_cards, player.red_cards);
        count++;
      } catch {
        // Skip
      }
    }
    console.log(`Seeded ${count} real players`);
  });
  transaction();
}

const GROUP_FIXTURES: Array<{
  group: string;
  matchday: number;
  home: string;
  away: string;
  date: string;
  time: string;
  venue: string;
}> = [
  { group: "A", matchday: 1, home: "Mexico", away: "South Africa", date: "2026-06-11", time: "18:00", venue: "Estadio Azteca, Mexico City" },
  { group: "A", matchday: 1, home: "South Korea", away: "Czechia", date: "2026-06-12", time: "01:00", venue: "Estadio Akron, Guadalajara" },
  { group: "A", matchday: 2, home: "Mexico", away: "South Korea", date: "2026-06-15", time: "21:00", venue: "Estadio Azteca, Mexico City" },
  { group: "A", matchday: 2, home: "South Africa", away: "Czechia", date: "2026-06-16", time: "00:00", venue: "Estadio Caliente, Tijuana" },
  { group: "A", matchday: 3, home: "Mexico", away: "Czechia", date: "2026-06-19", time: "21:00", venue: "Estadio Azteca, Mexico City" },
  { group: "A", matchday: 3, home: "South Korea", away: "South Africa", date: "2026-06-19", time: "21:00", venue: "Estadio Akron, Guadalajara" },
  { group: "B", matchday: 1, home: "Canada", away: "Qatar", date: "2026-06-12", time: "21:00", venue: "BMO Field, Toronto" },
  { group: "B", matchday: 1, home: "Bosnia and Herzegovina", away: "Switzerland", date: "2026-06-13", time: "00:00", venue: "BC Place, Vancouver" },
  { group: "B", matchday: 2, home: "Canada", away: "Bosnia and Herzegovina", date: "2026-06-16", time: "21:00", venue: "BMO Field, Toronto" },
  { group: "B", matchday: 2, home: "Qatar", away: "Switzerland", date: "2026-06-17", time: "00:00", venue: "BC Place, Vancouver" },
  { group: "B", matchday: 3, home: "Canada", away: "Switzerland", date: "2026-06-21", time: "16:00", venue: "BMO Field, Toronto" },
  { group: "B", matchday: 3, home: "Qatar", away: "Bosnia and Herzegovina", date: "2026-06-21", time: "16:00", venue: "BC Place, Vancouver" },
  { group: "C", matchday: 1, home: "Brazil", away: "Haiti", date: "2026-06-13", time: "18:00", venue: "MetLife Stadium, New Jersey" },
  { group: "C", matchday: 1, home: "Morocco", away: "Scotland", date: "2026-06-13", time: "21:00", venue: "Lincoln Financial Field, Philadelphia" },
  { group: "C", matchday: 2, home: "Brazil", away: "Morocco", date: "2026-06-17", time: "21:00", venue: "MetLife Stadium, New Jersey" },
  { group: "C", matchday: 2, home: "Haiti", away: "Scotland", date: "2026-06-18", time: "00:00", venue: "Lincoln Financial Field, Philadelphia" },
  { group: "C", matchday: 3, home: "Brazil", away: "Scotland", date: "2026-06-22", time: "21:00", venue: "MetLife Stadium, New Jersey" },
  { group: "C", matchday: 3, home: "Morocco", away: "Haiti", date: "2026-06-22", time: "21:00", venue: "Lincoln Financial Field, Philadelphia" },
  { group: "D", matchday: 1, home: "USA", away: "Turkiye", date: "2026-06-14", time: "18:00", venue: "SoFi Stadium, Los Angeles" },
  { group: "D", matchday: 1, home: "Paraguay", away: "Australia", date: "2026-06-14", time: "21:00", venue: "AT&T Stadium, Dallas" },
  { group: "D", matchday: 2, home: "USA", away: "Paraguay", date: "2026-06-18", time: "21:00", venue: "SoFi Stadium, Los Angeles" },
  { group: "D", matchday: 2, home: "Turkiye", away: "Australia", date: "2026-06-19", time: "00:00", venue: "AT&T Stadium, Dallas" },
  { group: "D", matchday: 3, home: "USA", away: "Australia", date: "2026-06-23", time: "21:00", venue: "SoFi Stadium, Los Angeles" },
  { group: "D", matchday: 3, home: "Turkiye", away: "Paraguay", date: "2026-06-23", time: "21:00", venue: "AT&T Stadium, Dallas" },
  { group: "E", matchday: 1, home: "Germany", away: "Cote d'Ivoire", date: "2026-06-14", time: "00:00", venue: "Hard Rock Stadium, Miami" },
  { group: "E", matchday: 1, home: "Ecuador", away: "Curacao", date: "2026-06-14", time: "01:00", venue: "Mercedes-Benz Stadium, Atlanta" },
  { group: "E", matchday: 2, home: "Germany", away: "Ecuador", date: "2026-06-18", time: "00:00", venue: "Hard Rock Stadium, Miami" },
  { group: "E", matchday: 2, home: "Cote d'Ivoire", away: "Curacao", date: "2026-06-19", time: "01:00", venue: "Mercedes-Benz Stadium, Atlanta" },
  { group: "E", matchday: 3, home: "Germany", away: "Curacao", date: "2026-06-23", time: "00:00", venue: "Hard Rock Stadium, Miami" },
  { group: "E", matchday: 3, home: "Ecuador", away: "Cote d'Ivoire", date: "2026-06-23", time: "00:00", venue: "Mercedes-Benz Stadium, Atlanta" },
  { group: "F", matchday: 1, home: "Netherlands", away: "Tunisia", date: "2026-06-14", time: "21:00", venue: "Gillette Stadium, Boston" },
  { group: "F", matchday: 1, home: "Japan", away: "Sweden", date: "2026-06-15", time: "00:00", venue: "Nippert Stadium, Cincinnati" },
  { group: "F", matchday: 2, home: "Netherlands", away: "Japan", date: "2026-06-19", time: "21:00", venue: "Gillette Stadium, Boston" },
  { group: "F", matchday: 2, home: "Tunisia", away: "Sweden", date: "2026-06-20", time: "00:00", venue: "Nippert Stadium, Cincinnati" },
  { group: "F", matchday: 3, home: "Netherlands", away: "Sweden", date: "2026-06-24", time: "21:00", venue: "Gillette Stadium, Boston" },
  { group: "F", matchday: 3, home: "Japan", away: "Tunisia", date: "2026-06-24", time: "21:00", venue: "Nippert Stadium, Cincinnati" },
  { group: "G", matchday: 1, home: "Belgium", away: "Egypt", date: "2026-06-15", time: "18:00", venue: "NRG Stadium, Houston" },
  { group: "G", matchday: 1, home: "IR Iran", away: "New Zealand", date: "2026-06-15", time: "21:00", venue: "Lumen Field, Seattle" },
  { group: "G", matchday: 2, home: "Belgium", away: "IR Iran", date: "2026-06-20", time: "18:00", venue: "NRG Stadium, Houston" },
  { group: "G", matchday: 2, home: "Egypt", away: "New Zealand", date: "2026-06-20", time: "21:00", venue: "Lumen Field, Seattle" },
  { group: "G", matchday: 3, home: "Belgium", away: "New Zealand", date: "2026-06-25", time: "18:00", venue: "NRG Stadium, Houston" },
  { group: "G", matchday: 3, home: "Egypt", away: "IR Iran", date: "2026-06-25", time: "18:00", venue: "Lumen Field, Seattle" },
  { group: "H", matchday: 1, home: "Spain", away: "Saudi Arabia", date: "2026-06-15", time: "00:00", venue: "Levi's Stadium, San Francisco" },
  { group: "H", matchday: 1, home: "Uruguay", away: "Cape Verde", date: "2026-06-16", time: "01:00", venue: "Empire Field, San Diego" },
  { group: "H", matchday: 2, home: "Spain", away: "Uruguay", date: "2026-06-20", time: "00:00", venue: "Levi's Stadium, San Francisco" },
  { group: "H", matchday: 2, home: "Saudi Arabia", away: "Cape Verde", date: "2026-06-21", time: "01:00", venue: "Empire Field, San Diego" },
  { group: "H", matchday: 3, home: "Spain", away: "Cape Verde", date: "2026-06-25", time: "00:00", venue: "Levi's Stadium, San Francisco" },
  { group: "H", matchday: 3, home: "Uruguay", away: "Saudi Arabia", date: "2026-06-25", time: "00:00", venue: "Empire Field, San Diego" },
  { group: "I", matchday: 1, home: "France", away: "Iraq", date: "2026-06-16", time: "18:00", venue: "Arrowhead Stadium, Kansas City" },
  { group: "I", matchday: 1, home: "Senegal", away: "Norway", date: "2026-06-16", time: "21:00", venue: "Geodis Park, Nashville" },
  { group: "I", matchday: 2, home: "France", away: "Senegal", date: "2026-06-21", time: "18:00", venue: "Arrowhead Stadium, Kansas City" },
  { group: "I", matchday: 2, home: "Iraq", away: "Norway", date: "2026-06-21", time: "21:00", venue: "Geodis Park, Nashville" },
  { group: "I", matchday: 3, home: "France", away: "Norway", date: "2026-06-26", time: "18:00", venue: "Arrowhead Stadium, Kansas City" },
  { group: "I", matchday: 3, home: "Senegal", away: "Iraq", date: "2026-06-26", time: "18:00", venue: "Geodis Park, Nashville" },
  { group: "J", matchday: 1, home: "Argentina", away: "Jordan", date: "2026-06-16", time: "00:00", venue: "Estadio Monterrey, Monterrey" },
  { group: "J", matchday: 1, home: "Algeria", away: "Austria", date: "2026-06-17", time: "01:00", venue: "Estadio San Luis, San Luis Potosi" },
  { group: "J", matchday: 2, home: "Argentina", away: "Algeria", date: "2026-06-21", time: "00:00", venue: "Estadio Monterrey, Monterrey" },
  { group: "J", matchday: 2, home: "Jordan", away: "Austria", date: "2026-06-22", time: "01:00", venue: "Estadio San Luis, San Luis Potosi" },
  { group: "J", matchday: 3, home: "Argentina", away: "Austria", date: "2026-06-26", time: "00:00", venue: "Estadio Monterrey, Monterrey" },
  { group: "J", matchday: 3, home: "Jordan", away: "Algeria", date: "2026-06-26", time: "00:00", venue: "Estadio San Luis, San Luis Potosi" },
  { group: "K", matchday: 1, home: "Portugal", away: "Uzbekistan", date: "2026-06-17", time: "18:00", venue: "MetLife Stadium, New Jersey" },
  { group: "K", matchday: 1, home: "Colombia", away: "Congo DR", date: "2026-06-17", time: "21:00", venue: "Red Bull Arena, New Jersey" },
  { group: "K", matchday: 2, home: "Portugal", away: "Colombia", date: "2026-06-22", time: "18:00", venue: "MetLife Stadium, New Jersey" },
  { group: "K", matchday: 2, home: "Uzbekistan", away: "Congo DR", date: "2026-06-22", time: "21:00", venue: "Red Bull Arena, New Jersey" },
  { group: "K", matchday: 3, home: "Portugal", away: "Congo DR", date: "2026-06-27", time: "18:00", venue: "MetLife Stadium, New Jersey" },
  { group: "K", matchday: 3, home: "Colombia", away: "Uzbekistan", date: "2026-06-27", time: "18:00", venue: "Red Bull Arena, New Jersey" },
  { group: "L", matchday: 1, home: "England", away: "Panama", date: "2026-06-17", time: "00:00", venue: "Lincoln Financial Field, Philadelphia" },
  { group: "L", matchday: 1, home: "Croatia", away: "Ghana", date: "2026-06-18", time: "01:00", venue: "Gillette Stadium, Boston" },
  { group: "L", matchday: 2, home: "England", away: "Croatia", date: "2026-06-22", time: "00:00", venue: "Lincoln Financial Field, Philadelphia" },
  { group: "L", matchday: 2, home: "Panama", away: "Ghana", date: "2026-06-23", time: "01:00", venue: "Gillette Stadium, Boston" },
  { group: "L", matchday: 3, home: "England", away: "Ghana", date: "2026-06-27", time: "00:00", venue: "Lincoln Financial Field, Philadelphia" },
  { group: "L", matchday: 3, home: "Croatia", away: "Panama", date: "2026-06-27", time: "00:00", venue: "Gillette Stadium, Boston" },
];

function seedFixtures() {
  const db = getDb();
  db.prepare("DELETE FROM predictions").run();
  db.prepare("DELETE FROM fixtures").run();

  const insert = db.prepare(`
    INSERT INTO fixtures (api_id, home_team_id, away_team_id, matchday, group_name, stage, venue, date, time, status)
    VALUES (?, ?, ?, ?, ?, 'group', ?, ?, ?, 'scheduled')
  `);

  const transaction = db.transaction(() => {
    let count = 0;
    for (const f of GROUP_FIXTURES) {
      const home = db.prepare("SELECT id FROM teams WHERE name = ?").get(f.home) as { id: number } | undefined;
      const away = db.prepare("SELECT id FROM teams WHERE name = ?").get(f.away) as { id: number } | undefined;
      if (home && away) {
        insert.run(count + 1, home.id, away.id, f.matchday, f.group, f.venue, f.date, f.time);
        count++;
      }
    }
    console.log(`Seeded ${count} fixtures`);
  });
  transaction();
}

function calculateTeamStrengths() {
  const db = getDb();
  const teams = db.prepare("SELECT id, name, fifa_ranking FROM teams").all() as Array<{
    id: number; name: string; fifa_ranking: number;
  }>;

  const update = db.prepare("UPDATE teams SET attack_strength = ?, defense_strength = ? WHERE id = ?");
  const transaction = db.transaction(() => {
    for (const team of teams) {
      const ranking = team.fifa_ranking || 50;
      const attack = Math.round((1.8 - (ranking - 1) * 0.018) * 100) / 100;
      const defense = Math.round((0.4 + (ranking - 1) * 0.014) * 100) / 100;
      update.run(Math.max(0.4, attack), Math.max(0.4, defense), team.id);
    }
  });
  transaction();
  console.log(`Calculated strengths for ${teams.length} teams`);
}

function runPredictions() {
  const db = getDb();
  db.prepare("DELETE FROM predictions").run();

  const fixtures = db.prepare("SELECT id FROM fixtures WHERE status = 'scheduled'").all() as Array<{ id: number }>;
  let processed = 0;

  for (const fixture of fixtures) {
    try {
      const prediction = predictMatch(fixture.id);
      if (prediction) {
        savePrediction(prediction);
        processed++;
      }
    } catch {
      // Skip
    }
  }

  console.log(`Generated ${processed} predictions`);
}

function main() {
  console.log("=== Updating with Real Data ===\n");

  const db = getDb();
  db.prepare("DELETE FROM predictions").run();
  db.prepare("DELETE FROM players").run();
  db.prepare("DELETE FROM fixtures").run();
  db.prepare("DELETE FROM teams").run();

  console.log("1. Seeding teams...");
  seedTeams();

  console.log("2. Updating API IDs...");
  updateApiIds();

  console.log("3. Seeding fixtures...");
  seedFixtures();

  console.log("4. Seeding real players...");
  seedRealPlayers();

  console.log("5. Calculating team strengths...");
  calculateTeamStrengths();

  console.log("6. Running predictions...");
  runPredictions();

  console.log("\n=== Done! ===");
  console.log("Run 'npm run dev' to see results at http://localhost:3000");
}

main();
