import type Database from "better-sqlite3";
import { seedTeams } from "./seed";
import { predictMatch, savePrediction } from "../model";

const REAL_API_IDS: Record<string, number> = {
  "Argentina": 6706, "Brazil": 8256, "France": 6723, "England": 8491,
  "Spain": 6720, "Germany": 8570, "Portugal": 8361, "Belgium": 8263,
  "Netherlands": 6708, "Croatia": 10155, "Uruguay": 5796, "Colombia": 8258,
  "Morocco": 6262, "Japan": 6715, "South Korea": 7804, "Mexico": 6710,
  "USA": 6713, "Senegal": 6395, "Norway": 8492, "Austria": 8255,
  "Australia": 6716, "IR Iran": 6711, "Scotland": 8498, "Egypt": 10255,
  "Ghana": 6714, "Tunisia": 6719, "Algeria": 6317, "Panama": 5922,
  "Qatar": 5902, "Iraq": 5819, "Jordan": 5816, "Uzbekistan": 8700,
  "Cape Verde": 5888, "Curacao": 287981, "Czechia": 8496, "South Africa": 6316,
  "Bosnia and Herzegovina": 10106, "Cote d'Ivoire": 6709, "Paraguay": 6724,
  "Ecuador": 6707, "Congo DR": 6321, "New Zealand": 5820, "Saudi Arabia": 7795,
  "Turkiye": 6595, "Switzerland": 6717, "Canada": 5810, "Haiti": 0, "Sweden": 0,
};

interface PlayerSeed {
  team_name: string;
  name: string;
  position: string;
  goals_per_minute: number;
}

const PLAYERS: PlayerSeed[] = [
  { team_name: "Argentina", name: "Lionel Messi", position: "Forward", goals_per_minute: 0.0042 },
  { team_name: "Argentina", name: "Julián Álvarez", position: "Forward", goals_per_minute: 0.0035 },
  { team_name: "Argentina", name: "Lautaro Martínez", position: "Forward", goals_per_minute: 0.0032 },
  { team_name: "Argentina", name: "Enzo Fernández", position: "Midfielder", goals_per_minute: 0.0012 },
  { team_name: "Argentina", name: "Ángel Di María", position: "Midfielder", goals_per_minute: 0.0020 },
  { team_name: "Argentina", name: "Emiliano Martínez", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Brazil", name: "Vinícius Júnior", position: "Forward", goals_per_minute: 0.0040 },
  { team_name: "Brazil", name: "Rodrygo", position: "Forward", goals_per_minute: 0.0030 },
  { team_name: "Brazil", name: "Raphinha", position: "Midfielder", goals_per_minute: 0.0025 },
  { team_name: "Brazil", name: "Neymar", position: "Forward", goals_per_minute: 0.0035 },
  { team_name: "Brazil", name: "Casemiro", position: "Midfielder", goals_per_minute: 0.0010 },
  { team_name: "Brazil", name: "Alisson", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "France", name: "Kylian Mbappé", position: "Forward", goals_per_minute: 0.0050 },
  { team_name: "France", name: "Ousmane Dembélé", position: "Forward", goals_per_minute: 0.0025 },
  { team_name: "France", name: "Antoine Griezmann", position: "Forward", goals_per_minute: 0.0030 },
  { team_name: "France", name: "Aurélien Tchouaméni", position: "Midfielder", goals_per_minute: 0.0012 },
  { team_name: "France", name: "Adrien Rabiot", position: "Midfielder", goals_per_minute: 0.0015 },
  { team_name: "France", name: "Mike Maignan", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "England", name: "Harry Kane", position: "Forward", goals_per_minute: 0.0045 },
  { team_name: "England", name: "Bukayo Saka", position: "Forward", goals_per_minute: 0.0032 },
  { team_name: "England", name: "Phil Foden", position: "Midfielder", goals_per_minute: 0.0025 },
  { team_name: "England", name: "Jude Bellingham", position: "Midfielder", goals_per_minute: 0.0028 },
  { team_name: "England", name: "Declan Rice", position: "Midfielder", goals_per_minute: 0.0010 },
  { team_name: "England", name: "Jordan Pickford", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Spain", name: "Lamine Yamal", position: "Forward", goals_per_minute: 0.0035 },
  { team_name: "Spain", name: "Dani Olmo", position: "Midfielder", goals_per_minute: 0.0025 },
  { team_name: "Spain", name: "Pedri", position: "Midfielder", goals_per_minute: 0.0020 },
  { team_name: "Spain", name: "Álvaro Morata", position: "Forward", goals_per_minute: 0.0028 },
  { team_name: "Spain", name: "Gavi", position: "Midfielder", goals_per_minute: 0.0015 },
  { team_name: "Spain", name: "Unai Simón", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Germany", name: "Florian Wirtz", position: "Forward", goals_per_minute: 0.0035 },
  { team_name: "Germany", name: "Jamal Musiala", position: "Midfielder", goals_per_minute: 0.0030 },
  { team_name: "Germany", name: "Kai Havertz", position: "Forward", goals_per_minute: 0.0025 },
  { team_name: "Germany", name: "Niclas Füllkrug", position: "Forward", goals_per_minute: 0.0032 },
  { team_name: "Germany", name: "Toni Kroos", position: "Midfielder", goals_per_minute: 0.0010 },
  { team_name: "Germany", name: "Manuel Neuer", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Portugal", name: "Cristiano Ronaldo", position: "Forward", goals_per_minute: 0.0040 },
  { team_name: "Portugal", name: "Bruno Fernandes", position: "Midfielder", goals_per_minute: 0.0030 },
  { team_name: "Portugal", name: "Bernardo Silva", position: "Midfielder", goals_per_minute: 0.0022 },
  { team_name: "Portugal", name: "Rafael Leão", position: "Forward", goals_per_minute: 0.0028 },
  { team_name: "Portugal", name: "Vitinha", position: "Midfielder", goals_per_minute: 0.0012 },
  { team_name: "Portugal", name: "Diogo Costa", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Netherlands", name: "Memphis Depay", position: "Forward", goals_per_minute: 0.0032 },
  { team_name: "Netherlands", name: "Cody Gakpo", position: "Forward", goals_per_minute: 0.0030 },
  { team_name: "Netherlands", name: "Xavi Simons", position: "Midfielder", goals_per_minute: 0.0025 },
  { team_name: "Netherlands", name: "Denzel Dumfries", position: "Defender", goals_per_minute: 0.0010 },
  { team_name: "Netherlands", name: "Frenkie de Jong", position: "Midfielder", goals_per_minute: 0.0008 },
  { team_name: "Netherlands", name: "Mark Flekken", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Belgium", name: "Romelu Lukaku", position: "Forward", goals_per_minute: 0.0038 },
  { team_name: "Belgium", name: "Kevin De Bruyne", position: "Midfielder", goals_per_minute: 0.0025 },
  { team_name: "Belgium", name: "Jérémy Doku", position: "Forward", goals_per_minute: 0.0020 },
  { team_name: "Belgium", name: "Leandro Trossard", position: "Forward", goals_per_minute: 0.0022 },
  { team_name: "Belgium", name: "Youri Tielemans", position: "Midfielder", goals_per_minute: 0.0012 },
  { team_name: "Belgium", name: "Thibaut Courtois", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Croatia", name: "Luka Modrić", position: "Midfielder", goals_per_minute: 0.0015 },
  { team_name: "Croatia", name: "Ivan Perišić", position: "Forward", goals_per_minute: 0.0022 },
  { team_name: "Croatia", name: "Mateo Kovačić", position: "Midfielder", goals_per_minute: 0.0010 },
  { team_name: "Croatia", name: "Andrej Kramarić", position: "Forward", goals_per_minute: 0.0028 },
  { team_name: "Croatia", name: "Joško Gvardiol", position: "Defender", goals_per_minute: 0.0008 },
  { team_name: "Croatia", name: "Dominik Livaković", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Uruguay", name: "Darwin Núñez", position: "Forward", goals_per_minute: 0.0038 },
  { team_name: "Uruguay", name: "Luis Suárez", position: "Forward", goals_per_minute: 0.0032 },
  { team_name: "Uruguay", name: "Federico Valverde", position: "Midfielder", goals_per_minute: 0.0020 },
  { team_name: "Uruguay", name: "Rodrigo Bentancur", position: "Midfielder", goals_per_minute: 0.0012 },
  { team_name: "Uruguay", name: "Ronald Araújo", position: "Defender", goals_per_minute: 0.0006 },
  { team_name: "Uruguay", name: "Sergio Rochet", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Colombia", name: "Luis Díaz", position: "Forward", goals_per_minute: 0.0032 },
  { team_name: "Colombia", name: "Jhon Durán", position: "Forward", goals_per_minute: 0.0028 },
  { team_name: "Colombia", name: "James Rodríguez", position: "Midfielder", goals_per_minute: 0.0020 },
  { team_name: "Colombia", name: "Juan Cuadrado", position: "Midfielder", goals_per_minute: 0.0015 },
  { team_name: "Colombia", name: "Jefferson Lerma", position: "Midfielder", goals_per_minute: 0.0008 },
  { team_name: "Colombia", name: "David Ospina", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Morocco", name: "Youssef En-Nesyri", position: "Forward", goals_per_minute: 0.0032 },
  { team_name: "Morocco", name: "Hakim Ziyech", position: "Midfielder", goals_per_minute: 0.0020 },
  { team_name: "Morocco", name: "Achraf Hakimi", position: "Defender", goals_per_minute: 0.0012 },
  { team_name: "Morocco", name: "Sofyan Amrabat", position: "Midfielder", goals_per_minute: 0.0006 },
  { team_name: "Morocco", name: "Nayef Aguerd", position: "Defender", goals_per_minute: 0.0008 },
  { team_name: "Morocco", name: "Yassine Bounou", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Japan", name: "Takefusa Kubo", position: "Forward", goals_per_minute: 0.0028 },
  { team_name: "Japan", name: "Daizen Maeda", position: "Forward", goals_per_minute: 0.0025 },
  { team_name: "Japan", name: "Ritsu Doan", position: "Midfielder", goals_per_minute: 0.0018 },
  { team_name: "Japan", name: "Wataru Endo", position: "Midfielder", goals_per_minute: 0.0010 },
  { team_name: "Japan", name: "Kaoru Mitoma", position: "Forward", goals_per_minute: 0.0022 },
  { team_name: "Japan", name: "Zion Suzuki", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Senegal", name: "Sadio Mané", position: "Forward", goals_per_minute: 0.0035 },
  { team_name: "Senegal", name: "Ismaïla Sarr", position: "Forward", goals_per_minute: 0.0025 },
  { team_name: "Senegal", name: "Habib Diallo", position: "Forward", goals_per_minute: 0.0022 },
  { team_name: "Senegal", name: "Idrissa Gueye", position: "Midfielder", goals_per_minute: 0.0008 },
  { team_name: "Senegal", name: "Kalidou Koulibaly", position: "Defender", goals_per_minute: 0.0006 },
  { team_name: "Senegal", name: "Édouard Mendy", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "South Korea", name: "Son Heung-min", position: "Forward", goals_per_minute: 0.0040 },
  { team_name: "South Korea", name: "Hwang Hee-chan", position: "Forward", goals_per_minute: 0.0022 },
  { team_name: "South Korea", name: "Lee Kang-in", position: "Midfielder", goals_per_minute: 0.0020 },
  { team_name: "South Korea", name: "Cho Gue-sung", position: "Forward", goals_per_minute: 0.0018 },
  { team_name: "South Korea", name: "Hong Chul", position: "Defender", goals_per_minute: 0.0006 },
  { team_name: "South Korea", name: "Kim Seung-gyu", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Mexico", name: "Hirving Lozano", position: "Forward", goals_per_minute: 0.0030 },
  { team_name: "Mexico", name: "Raúl Jiménez", position: "Forward", goals_per_minute: 0.0025 },
  { team_name: "Mexico", name: "Edson Álvarez", position: "Midfielder", goals_per_minute: 0.0010 },
  { team_name: "Mexico", name: "Guillermo Ochoa", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Mexico", name: "Jesús Gallardo", position: "Defender", goals_per_minute: 0.0008 },
  { team_name: "Mexico", name: "Carlos Rodríguez", position: "Midfielder", goals_per_minute: 0.0015 },
  { team_name: "USA", name: "Christian Pulisic", position: "Forward", goals_per_minute: 0.0032 },
  { team_name: "USA", name: "Folarin Balogun", position: "Forward", goals_per_minute: 0.0025 },
  { team_name: "USA", name: "Tim Weah", position: "Forward", goals_per_minute: 0.0020 },
  { team_name: "USA", name: "Weston McKennie", position: "Midfielder", goals_per_minute: 0.0012 },
  { team_name: "USA", name: "Tyler Adams", position: "Midfielder", goals_per_minute: 0.0008 },
  { team_name: "USA", name: "Matt Turner", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Turkiye", name: "Hakan Çalhanoğlu", position: "Midfielder", goals_per_minute: 0.0020 },
  { team_name: "Turkiye", name: "Kerem Aktürkoğlu", position: "Forward", goals_per_minute: 0.0025 },
  { team_name: "Turkiye", name: "Arda Güler", position: "Midfielder", goals_per_minute: 0.0022 },
  { team_name: "Turkiye", name: "Yusuf Yazıcı", position: "Midfielder", goals_per_minute: 0.0015 },
  { team_name: "Turkiye", name: "Cenk Tosun", position: "Forward", goals_per_minute: 0.0018 },
  { team_name: "Turkiye", name: "Mert Günok", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Switzerland", name: "Breel Embolo", position: "Forward", goals_per_minute: 0.0028 },
  { team_name: "Switzerland", name: "Xherdan Shaqiri", position: "Midfielder", goals_per_minute: 0.0022 },
  { team_name: "Switzerland", name: "Granit Xhaka", position: "Midfielder", goals_per_minute: 0.0012 },
  { team_name: "Switzerland", name: "Ruben Vargas", position: "Forward", goals_per_minute: 0.0018 },
  { team_name: "Switzerland", name: "Manuel Akanji", position: "Defender", goals_per_minute: 0.0006 },
  { team_name: "Switzerland", name: "Yann Sommer", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Ecuador", name: "Moisés Caicedo", position: "Midfielder", goals_per_minute: 0.0015 },
  { team_name: "Ecuador", name: "Enner Valencia", position: "Forward", goals_per_minute: 0.0030 },
  { team_name: "Ecuador", name: "Piero Hincapié", position: "Defender", goals_per_minute: 0.0008 },
  { team_name: "Ecuador", name: "Gonzalo Plata", position: "Forward", goals_per_minute: 0.0020 },
  { team_name: "Ecuador", name: "Carlos Gruezo", position: "Midfielder", goals_per_minute: 0.0008 },
  { team_name: "Ecuador", name: "Hernán Galíndez", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Norway", name: "Erling Haaland", position: "Forward", goals_per_minute: 0.0052 },
  { team_name: "Norway", name: "Martin Ødegaard", position: "Midfielder", goals_per_minute: 0.0025 },
  { team_name: "Norway", name: "Alexander Sørloth", position: "Forward", goals_per_minute: 0.0022 },
  { team_name: "Norway", name: "Sander Berge", position: "Midfielder", goals_per_minute: 0.0010 },
  { team_name: "Norway", name: "Joshua King", position: "Forward", goals_per_minute: 0.0018 },
  { team_name: "Norway", name: "Ørjan Nyland", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Austria", name: "Marko Arnautović", position: "Forward", goals_per_minute: 0.0030 },
  { team_name: "Austria", name: "Marcel Sabitzer", position: "Midfielder", goals_per_minute: 0.0020 },
  { team_name: "Austria", name: "Christoph Baumgartner", position: "Midfielder", goals_per_minute: 0.0018 },
  { team_name: "Austria", name: "Michael Gregoritsch", position: "Forward", goals_per_minute: 0.0015 },
  { team_name: "Austria", name: "David Alaba", position: "Defender", goals_per_minute: 0.0008 },
  { team_name: "Austria", name: "Patrick Pentz", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Australia", name: "Mathew Leckie", position: "Forward", goals_per_minute: 0.0022 },
  { team_name: "Australia", name: "Jamie Maclaren", position: "Forward", goals_per_minute: 0.0028 },
  { team_name: "Australia", name: "Craig Goodwin", position: "Midfielder", goals_per_minute: 0.0018 },
  { team_name: "Australia", name: "Ajdin Hrustic", position: "Midfielder", goals_per_minute: 0.0012 },
  { team_name: "Australia", name: "Harry Souttar", position: "Defender", goals_per_minute: 0.0006 },
  { team_name: "Australia", name: "Mat Ryan", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "IR Iran", name: "Sardar Azmoun", position: "Forward", goals_per_minute: 0.0032 },
  { team_name: "IR Iran", name: "Mehdi Taremi", position: "Forward", goals_per_minute: 0.0030 },
  { team_name: "IR Iran", name: "Alireza Jahanbakhsh", position: "Forward", goals_per_minute: 0.0020 },
  { team_name: "IR Iran", name: "Ehsan Hajsafi", position: "Midfielder", goals_per_minute: 0.0012 },
  { team_name: "IR Iran", name: "Karim Ansarifard", position: "Forward", goals_per_minute: 0.0018 },
  { team_name: "IR Iran", name: "Alireza Beiranvand", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Scotland", name: "Scott McTominay", position: "Midfielder", goals_per_minute: 0.0020 },
  { team_name: "Scotland", name: "Che Adams", position: "Forward", goals_per_minute: 0.0022 },
  { team_name: "Scotland", name: "John McGinn", position: "Midfielder", goals_per_minute: 0.0015 },
  { team_name: "Scotland", name: "Lyndon Dykes", position: "Forward", goals_per_minute: 0.0018 },
  { team_name: "Scotland", name: "Andrew Robertson", position: "Defender", goals_per_minute: 0.0008 },
  { team_name: "Scotland", name: "Angus Gunn", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Wales", name: "Gareth Bale", position: "Forward", goals_per_minute: 0.0032 },
  { team_name: "Wales", name: "Aaron Ramsey", position: "Midfielder", goals_per_minute: 0.0018 },
  { team_name: "Wales", name: "Dan James", position: "Forward", goals_per_minute: 0.0020 },
  { team_name: "Wales", name: "Kieffer Moore", position: "Forward", goals_per_minute: 0.0022 },
  { team_name: "Wales", name: "Joe Allen", position: "Midfielder", goals_per_minute: 0.0008 },
  { team_name: "Wales", name: "Danny Ward", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Denmark", name: "Rasmus Højlund", position: "Forward", goals_per_minute: 0.0030 },
  { team_name: "Denmark", name: "Christian Eriksen", position: "Midfielder", goals_per_minute: 0.0020 },
  { team_name: "Denmark", name: "Jonas Wind", position: "Forward", goals_per_minute: 0.0025 },
  { team_name: "Denmark", name: "Mikkel Damsgaard", position: "Midfielder", goals_per_minute: 0.0015 },
  { team_name: "Denmark", name: "Simon Kjær", position: "Defender", goals_per_minute: 0.0006 },
  { team_name: "Denmark", name: "Kasper Schmeichel", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Serbia", name: "Dušan Vlahović", position: "Forward", goals_per_minute: 0.0035 },
  { team_name: "Serbia", name: "Aleksandar Mitrović", position: "Forward", goals_per_minute: 0.0032 },
  { team_name: "Serbia", name: "Dušan Tadić", position: "Midfielder", goals_per_minute: 0.0022 },
  { team_name: "Serbia", name: "Sergej Milinković-Savić", position: "Midfielder", goals_per_minute: 0.0018 },
  { team_name: "Serbia", name: "Filip Kostić", position: "Midfielder", goals_per_minute: 0.0015 },
  { team_name: "Serbia", name: "Vanja Milinković-Savić", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Egypt", name: "Mohamed Salah", position: "Forward", goals_per_minute: 0.0042 },
  { team_name: "Egypt", name: "Mostafa Mohamed", position: "Forward", goals_per_minute: 0.0025 },
  { team_name: "Egypt", name: "Trezeguet", position: "Forward", goals_per_minute: 0.0020 },
  { team_name: "Egypt", name: "Mohamed Abdelmonem", position: "Defender", goals_per_minute: 0.0008 },
  { team_name: "Egypt", name: "Ahmed Hegazi", position: "Defender", goals_per_minute: 0.0006 },
  { team_name: "Egypt", name: "Mohamed El Shenawy", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Ghana", name: "André Ayew", position: "Forward", goals_per_minute: 0.0028 },
  { team_name: "Ghana", name: "Mohammed Kudus", position: "Midfielder", goals_per_minute: 0.0025 },
  { team_name: "Ghana", name: "Iñaki Williams", position: "Forward", goals_per_minute: 0.0022 },
  { team_name: "Ghana", name: "Antoine Semenyo", position: "Forward", goals_per_minute: 0.0018 },
  { team_name: "Ghana", name: "Thomas Partey", position: "Midfielder", goals_per_minute: 0.0010 },
  { team_name: "Ghana", name: "Lawrence Ati-Zigi", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Tunisia", name: "Wahbi Khazri", position: "Forward", goals_per_minute: 0.0028 },
  { team_name: "Tunisia", name: "Youssef Msakni", position: "Forward", goals_per_minute: 0.0022 },
  { team_name: "Tunisia", name: "Dylan Bronn", position: "Defender", goals_per_minute: 0.0008 },
  { team_name: "Tunisia", name: "Ellyes Skhiri", position: "Midfielder", goals_per_minute: 0.0010 },
  { team_name: "Tunisia", name: "Naïm Sliti", position: "Midfielder", goals_per_minute: 0.0015 },
  { team_name: "Tunisia", name: "Aymen Dahmen", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Cameroon", name: "Eric Maxim Choupo-Moting", position: "Forward", goals_per_minute: 0.0028 },
  { team_name: "Cameroon", name: "Karl Toko Ekambi", position: "Forward", goals_per_minute: 0.0025 },
  { team_name: "Cameroon", name: "Vincent Aboubakar", position: "Forward", goals_per_minute: 0.0030 },
  { team_name: "Cameroon", name: "André-Frank Anguissa", position: "Midfielder", goals_per_minute: 0.0010 },
  { team_name: "Cameroon", name: "Chancel Mbemba", position: "Defender", goals_per_minute: 0.0006 },
  { team_name: "Cameroon", name: "André Onana", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Algeria", name: "Riyad Mahrez", position: "Forward", goals_per_minute: 0.0032 },
  { team_name: "Algeria", name: "Islam Slimani", position: "Forward", goals_per_minute: 0.0028 },
  { team_name: "Algeria", name: "Ismaël Bennacer", position: "Midfielder", goals_per_minute: 0.0012 },
  { team_name: "Algeria", name: "Youcef Atal", position: "Defender", goals_per_minute: 0.0010 },
  { team_name: "Algeria", name: "Aïssa Mandi", position: "Defender", goals_per_minute: 0.0006 },
  { team_name: "Algeria", name: "Rais M'Bolhi", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Panama", name: "Michael Murillo", position: "Defender", goals_per_minute: 0.0010 },
  { team_name: "Panama", name: "Cecil Waterman", position: "Forward", goals_per_minute: 0.0020 },
  { team_name: "Panama", name: "Abdiel Arroyo", position: "Forward", goals_per_minute: 0.0018 },
  { team_name: "Panama", name: "Aníbal Godoy", position: "Midfielder", goals_per_minute: 0.0008 },
  { team_name: "Panama", name: "Fidel Escobar", position: "Defender", goals_per_minute: 0.0006 },
  { team_name: "Panama", name: "Luis Mejía", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Qatar", name: "Almoez Ali", position: "Forward", goals_per_minute: 0.0030 },
  { team_name: "Qatar", name: "Akram Afif", position: "Forward", goals_per_minute: 0.0028 },
  { team_name: "Qatar", name: "Boualem Khoukhi", position: "Midfielder", goals_per_minute: 0.0012 },
  { team_name: "Qatar", name: "Karim Boudiaf", position: "Midfielder", goals_per_minute: 0.0010 },
  { team_name: "Qatar", name: "Pedro Miguel", position: "Defender", goals_per_minute: 0.0006 },
  { team_name: "Qatar", name: "Meshaal Barsham", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Saudi Arabia", name: "Salem Al-Dawsari", position: "Forward", goals_per_minute: 0.0028 },
  { team_name: "Saudi Arabia", name: "Nassim Al-Shamrani", position: "Forward", goals_per_minute: 0.0022 },
  { team_name: "Saudi Arabia", name: "Sami Al-Najei", position: "Midfielder", goals_per_minute: 0.0015 },
  { team_name: "Saudi Arabia", name: "Abdullah Al-Malki", position: "Midfielder", goals_per_minute: 0.0010 },
  { team_name: "Saudi Arabia", name: "Ali Al-Bulaihi", position: "Defender", goals_per_minute: 0.0006 },
  { team_name: "Saudi Arabia", name: "Mohammed Al-Owais", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Iraq", name: "Mohamed Qasim", position: "Forward", goals_per_minute: 0.0025 },
  { team_name: "Iraq", name: "Aymen Hussein", position: "Forward", goals_per_minute: 0.0028 },
  { team_name: "Iraq", name: "Hussein Ali", position: "Midfielder", goals_per_minute: 0.0012 },
  { team_name: "Iraq", name: "Ahmed Yasin", position: "Midfielder", goals_per_minute: 0.0015 },
  { team_name: "Iraq", name: "Saad Natiq", position: "Defender", goals_per_minute: 0.0006 },
  { team_name: "Iraq", name: "Jalal Hasan", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Jordan", name: "Yazan Al-Naimat", position: "Forward", goals_per_minute: 0.0025 },
  { team_name: "Jordan", name: "Musa Al-Tamari", position: "Forward", goals_per_minute: 0.0022 },
  { team_name: "Jordan", name: "Ahmad Samir", position: "Midfielder", goals_per_minute: 0.0012 },
  { team_name: "Jordan", name: "Baha Abdel-Rahman", position: "Midfielder", goals_per_minute: 0.0010 },
  { team_name: "Jordan", name: "Salem Al-Ajalin", position: "Defender", goals_per_minute: 0.0006 },
  { team_name: "Jordan", name: "Yazid Abu Layla", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Uzbekistan", name: "Eldor Shomurodov", position: "Forward", goals_per_minute: 0.0030 },
  { team_name: "Uzbekistan", name: "Jaloliddin Masharipov", position: "Forward", goals_per_minute: 0.0025 },
  { team_name: "Uzbekistan", name: "Otabek Shukurov", position: "Midfielder", goals_per_minute: 0.0012 },
  { team_name: "Uzbekistan", name: "Odiljon Hamrobekov", position: "Midfielder", goals_per_minute: 0.0010 },
  { team_name: "Uzbekistan", name: "Rustam Ashurmatov", position: "Defender", goals_per_minute: 0.0006 },
  { team_name: "Uzbekistan", name: "Utkir Yusupov", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Cape Verde", name: "Dyego Sousa", position: "Forward", goals_per_minute: 0.0025 },
  { team_name: "Cape Verde", name: "Stopira", position: "Defender", goals_per_minute: 0.0008 },
  { team_name: "Cape Verde", name: "Rambé", position: "Forward", goals_per_minute: 0.0020 },
  { team_name: "Cape Verde", name: "Stanley Mendy", position: "Midfielder", goals_per_minute: 0.0012 },
  { team_name: "Cape Verde", name: "López", position: "Midfielder", goals_per_minute: 0.0010 },
  { team_name: "Cape Verde", name: "Vozinha", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Curacao", name: "Leandro Bacuna", position: "Midfielder", goals_per_minute: 0.0018 },
  { team_name: "Curacao", name: "Juninho Bacuna", position: "Midfielder", goals_per_minute: 0.0015 },
  { team_name: "Curacao", name: "Gervane Kastaneer", position: "Forward", goals_per_minute: 0.0022 },
  { team_name: "Curacao", name: "Brandley Kuwas", position: "Forward", goals_per_minute: 0.0020 },
  { team_name: "Curacao", name: "Darryl Lachman", position: "Defender", goals_per_minute: 0.0006 },
  { team_name: "Curacao", name: "Eloy Room", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Czechia", name: "Patrik Schick", position: "Forward", goals_per_minute: 0.0032 },
  { team_name: "Czechia", name: "Tomáš Soucek", position: "Midfielder", goals_per_minute: 0.0018 },
  { team_name: "Czechia", name: "Tomáš Chorý", position: "Forward", goals_per_minute: 0.0025 },
  { team_name: "Czechia", name: "Adam Hlozek", position: "Forward", goals_per_minute: 0.0022 },
  { team_name: "Czechia", name: "Antonín Kinský", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Czechia", name: "Ladislav Krejčí", position: "Midfielder", goals_per_minute: 0.0012 },
  { team_name: "South Africa", name: "Percy Tau", position: "Forward", goals_per_minute: 0.0028 },
  { team_name: "South Africa", name: "Themba Zwane", position: "Forward", goals_per_minute: 0.0025 },
  { team_name: "South Africa", name: "Evidence Makgopa", position: "Forward", goals_per_minute: 0.0022 },
  { team_name: "South Africa", name: "Teboho Mokoena", position: "Midfielder", goals_per_minute: 0.0012 },
  { team_name: "South Africa", name: "Ronwen Williams", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "South Africa", name: "Grant Kekana", position: "Defender", goals_per_minute: 0.0006 },
  { team_name: "Bosnia and Herzegovina", name: "Edin Džeko", position: "Forward", goals_per_minute: 0.0035 },
  { team_name: "Bosnia and Herzegovina", name: "Miralem Pjanić", position: "Midfielder", goals_per_minute: 0.0018 },
  { team_name: "Bosnia and Herzegovina", name: "Smail Prevljak", position: "Forward", goals_per_minute: 0.0022 },
  { team_name: "Bosnia and Herzegovina", name: "Sead Kolašinac", position: "Defender", goals_per_minute: 0.0008 },
  { team_name: "Bosnia and Herzegovina", name: "Anel Hadžić", position: "Midfielder", goals_per_minute: 0.0010 },
  { team_name: "Bosnia and Herzegovina", name: "Ibrahim Šehić", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Cote d'Ivoire", name: "Nicolas Pépé", position: "Forward", goals_per_minute: 0.0028 },
  { team_name: "Cote d'Ivoire", name: "Sébastien Haller", position: "Forward", goals_per_minute: 0.0025 },
  { team_name: "Cote d'Ivoire", name: "Franck Kessié", position: "Midfielder", goals_per_minute: 0.0015 },
  { team_name: "Cote d'Ivoire", name: "Jean Michaël Seri", position: "Midfielder", goals_per_minute: 0.0010 },
  { team_name: "Cote d'Ivoire", name: "Eric Bailly", position: "Defender", goals_per_minute: 0.0006 },
  { team_name: "Cote d'Ivoire", name: "Sylvain Gbohouo", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Paraguay", name: "Antonio Sanabria", position: "Forward", goals_per_minute: 0.0028 },
  { team_name: "Paraguay", name: "Miguel Almirón", position: "Midfielder", goals_per_minute: 0.0022 },
  { team_name: "Paraguay", name: "Dario Lezcano", position: "Forward", goals_per_minute: 0.0020 },
  { team_name: "Paraguay", name: "Matías Viñas", position: "Midfielder", goals_per_minute: 0.0012 },
  { team_name: "Paraguay", name: "Gustavo Gómez", position: "Defender", goals_per_minute: 0.0006 },
  { team_name: "Paraguay", name: "Antony Silva", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Haiti", name: "Duckens Nazon", position: "Forward", goals_per_minute: 0.0025 },
  { team_name: "Haiti", name: "Frantzdy Pierrot", position: "Forward", goals_per_minute: 0.0022 },
  { team_name: "Haiti", name: "Steevens Joseph", position: "Midfielder", goals_per_minute: 0.0012 },
  { team_name: "Haiti", name: "Duty Albert", position: "Midfielder", goals_per_minute: 0.0008 },
  { team_name: "Haiti", name: "Judelin Aveska", position: "Defender", goals_per_minute: 0.0006 },
  { team_name: "Haiti", name: "Johnny Placide", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "Congo DR", name: "Cédric Bakambu", position: "Forward", goals_per_minute: 0.0030 },
  { team_name: "Congo DR", name: "Jonathan Bamba", position: "Forward", goals_per_minute: 0.0022 },
  { team_name: "Congo DR", name: "Charles Pickel", position: "Midfielder", goals_per_minute: 0.0012 },
  { team_name: "Congo DR", name: "Gaël Kakuta", position: "Midfielder", goals_per_minute: 0.0015 },
  { team_name: "Congo DR", name: "Chancel Mbemba", position: "Defender", goals_per_minute: 0.0006 },
  { team_name: "Congo DR", name: "Leyton Matampi", position: "Goalkeeper", goals_per_minute: 0 },
  { team_name: "New Zealand", name: "Chris Wood", position: "Forward", goals_per_minute: 0.0028 },
  { team_name: "New Zealand", name: "Alex Greive", position: "Forward", goals_per_minute: 0.0018 },
  { team_name: "New Zealand", name: "Marko Stamenic", position: "Midfielder", goals_per_minute: 0.0010 },
  { team_name: "New Zealand", name: "Joe Bell", position: "Midfielder", goals_per_minute: 0.0008 },
  { team_name: "New Zealand", name: "Tommy Smith", position: "Defender", goals_per_minute: 0.0006 },
  { team_name: "New Zealand", name: "Max Crocombe", position: "Goalkeeper", goals_per_minute: 0 },
];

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
  { group: "I", matchday: 1, home: "France", away: "Norway", date: "2026-06-16", time: "18:00", venue: "Rose Bowl, Los Angeles" },
  { group: "I", matchday: 1, home: "Senegal", away: "Iraq", date: "2026-06-16", time: "21:00", venue: "Arrowhead Stadium, Kansas City" },
  { group: "I", matchday: 2, home: "France", away: "Senegal", date: "2026-06-21", time: "18:00", venue: "Rose Bowl, Los Angeles" },
  { group: "I", matchday: 2, home: "Norway", away: "Iraq", date: "2026-06-21", time: "21:00", venue: "Arrowhead Stadium, Kansas City" },
  { group: "I", matchday: 3, home: "France", away: "Iraq", date: "2026-06-25", time: "18:00", venue: "Rose Bowl, Los Angeles" },
  { group: "I", matchday: 3, home: "Norway", away: "Senegal", date: "2026-06-25", time: "18:00", venue: "Arrowhead Stadium, Kansas City" },
  { group: "J", matchday: 1, home: "Argentina", away: "Jordan", date: "2026-06-12", time: "18:00", venue: "Estadio Monumental, Buenos Aires" },
  { group: "J", matchday: 1, home: "Algeria", away: "Austria", date: "2026-06-12", time: "21:00", venue: "Estadio Centenario, Montevideo" },
  { group: "J", matchday: 2, home: "Argentina", away: "Algeria", date: "2026-06-17", time: "18:00", venue: "Estadio Monumental, Buenos Aires" },
  { group: "J", matchday: 2, home: "Jordan", away: "Austria", date: "2026-06-17", time: "21:00", venue: "Estadio Centenario, Montevideo" },
  { group: "J", matchday: 3, home: "Argentina", away: "Austria", date: "2026-06-22", time: "18:00", venue: "Estadio Monumental, Buenos Aires" },
  { group: "J", matchday: 3, home: "Algeria", away: "Jordan", date: "2026-06-22", time: "18:00", venue: "Estadio Centenario, Montevideo" },
  { group: "K", matchday: 1, home: "Portugal", away: "Uzbekistan", date: "2026-06-13", time: "18:00", venue: "MetLife Stadium, New Jersey" },
  { group: "K", matchday: 1, home: "Colombia", away: "Congo DR", date: "2026-06-13", time: "21:00", venue: "Lincoln Financial Field, Philadelphia" },
  { group: "K", matchday: 2, home: "Portugal", away: "Colombia", date: "2026-06-18", time: "18:00", venue: "MetLife Stadium, New Jersey" },
  { group: "K", matchday: 2, home: "Uzbekistan", away: "Congo DR", date: "2026-06-18", time: "21:00", venue: "Lincoln Financial Field, Philadelphia" },
  { group: "K", matchday: 3, home: "Portugal", away: "Congo DR", date: "2026-06-22", time: "18:00", venue: "MetLife Stadium, New Jersey" },
  { group: "K", matchday: 3, home: "Colombia", away: "Uzbekistan", date: "2026-06-22", time: "18:00", venue: "Lincoln Financial Field, Philadelphia" },
  { group: "L", matchday: 1, home: "England", away: "Panama", date: "2026-06-14", time: "18:00", venue: "Lincoln Financial Field, Philadelphia" },
  { group: "L", matchday: 1, home: "Croatia", away: "Ghana", date: "2026-06-14", time: "21:00", venue: "NRG Stadium, Houston" },
  { group: "L", matchday: 2, home: "England", away: "Croatia", date: "2026-06-19", time: "18:00", venue: "Lincoln Financial Field, Philadelphia" },
  { group: "L", matchday: 2, home: "Panama", away: "Ghana", date: "2026-06-19", time: "21:00", venue: "NRG Stadium, Houston" },
  { group: "L", matchday: 3, home: "England", away: "Ghana", date: "2026-06-23", time: "18:00", venue: "Lincoln Financial Field, Philadelphia" },
  { group: "L", matchday: 3, home: "Croatia", away: "Panama", date: "2026-06-23", time: "18:00", venue: "NRG Stadium, Houston" },
];

export function autoSeedIfNeeded(db: Database.Database) {
  const count = (db.prepare("SELECT COUNT(*) as c FROM teams").get() as { c: number }).c;
  if (count > 0) return;

  console.log("[auto-seed] DB empty, seeding data...");

  db.prepare("DELETE FROM predictions").run();
  db.prepare("DELETE FROM players").run();
  db.prepare("DELETE FROM fixtures").run();
  db.prepare("DELETE FROM teams").run();

  seedTeams();

  const updateApi = db.prepare("UPDATE teams SET api_id = ? WHERE name = ?");
  for (const [name, apiId] of Object.entries(REAL_API_IDS)) {
    if (apiId > 0) updateApi.run(apiId, name);
  }

  const insertFixture = db.prepare(`
    INSERT INTO fixtures (api_id, home_team_id, away_team_id, matchday, group_name, stage, venue, date, time, status)
    VALUES (?, ?, ?, ?, ?, 'group', ?, ?, ?, 'scheduled')
  `);
  let fixtureCount = 0;
  for (const f of GROUP_FIXTURES) {
    const home = db.prepare("SELECT id FROM teams WHERE name = ?").get(f.home) as { id: number } | undefined;
    const away = db.prepare("SELECT id FROM teams WHERE name = ?").get(f.away) as { id: number } | undefined;
    if (home && away) {
      insertFixture.run(fixtureCount++, home.id, away.id, f.matchday, f.group, f.venue, f.date, f.time);
    }
  }

  const insertPlayer = db.prepare(`
    INSERT INTO players (api_id, team_id, name, position, goals_per_minute, total_goals, total_minutes, yellow_cards, red_cards)
    VALUES (?, ?, ?, ?, ?, 0, 0, 0, 0)
  `);
  let autoId = 10000;
  for (const p of PLAYERS) {
    const team = db.prepare("SELECT id FROM teams WHERE name = ?").get(p.team_name) as { id: number } | undefined;
    if (team) {
      insertPlayer.run(autoId++, team.id, p.name, p.position, p.goals_per_minute);
    }
  }

  const HOST_NATIONS = new Set(["USA", "Mexico", "Canada"]);
  const teams = db.prepare("SELECT id, name, fifa_ranking FROM teams").all() as Array<{ id: number; name: string; fifa_ranking: number }>;
  const updateStrength = db.prepare("UPDATE teams SET attack_strength = ?, defense_strength = ? WHERE id = ?");
  for (const team of teams) {
    const r = team.fifa_ranking || 50;
    // Exponential decay: preserves elite gap, softens extreme low-end values
    let attack = 0.45 + 1.2 * Math.exp(-0.025 * (r - 1));
    const defense = 0.5 + 0.7 * (1 - Math.exp(-0.02 * (r - 1)));
    // Host nations get crowd/atmosphere bonus (~8%)
    if (HOST_NATIONS.has(team.name)) attack = attack * 1.08;
    updateStrength.run(
      Math.round(attack * 1000) / 1000,
      Math.round(defense * 1000) / 1000,
      team.id
    );
  }

  const fixtures = db.prepare("SELECT id FROM fixtures WHERE status = 'scheduled'").all() as Array<{ id: number }>;
  for (const fixture of fixtures) {
    try {
      const prediction = predictMatch(fixture.id);
      if (prediction) savePrediction(prediction);
    } catch {}
  }

  console.log("[auto-seed] Done!");
}
