export interface Team {
  name: string;
  code: string;
  flag: string;
}

export interface Match {
  id: number;
  kickoff: string;
  home: Team;
  away: Team;
  venue: string;
  round: string;
  status: 'upcoming' | 'finished';
  homeScore: number | null;
  awayScore: number | null;
}

export interface Standing extends Team {
  points: number;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
}

export interface NewsItem {
  title: string;
  summary: string;
  category: string;
  readTime: string;
}

export interface Venue {
  id: number;
  name: string;
  city: string;
  capacity: number;
  image: string;
}

export interface Player {
  id: number;
  name: string;
  country: string;
  countryCode?: string;
  flag: string;
  avatarUrl?: string | null;
  position: string;
  club: string;
  rating: number;
  pace: number;
  shooting: number;
  passing: number;
  dribbling: number;
  defending: number;
  physical: number;
}

export interface TeamIntelligence {
  id: number;
  name: string;
  code: string;
  flag: string;
  group: string;
  headCoach: string | null;
  formationPrimary: string | null;
  formationSecondary: string | null;
  tacticalLabel: string | null;
  tacticalDescription: string | null;
  squadStatus: string | null;
  _count: { players: number };
}

export interface HistoricalMatch {
  id: number;
  matchDate: string;
  homeCode: string;
  awayCode: string;
  homeScore: number;
  awayScore: number;
  knockout: boolean;
  hostCode: string | null;
  competition: string;
}

export interface Data {
  matches: Match[];
  standings: Standing[];
  news: NewsItem[];
  venues: Venue[];
  players: Player[];
  teams: TeamIntelligence[];
  history: HistoricalMatch[];
}
