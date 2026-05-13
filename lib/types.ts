export type Session = {
  id: string;
  code: string;
  team_size: number;
  locked: boolean;
};

export type Teammate = {
  id?: string;
  session_id?: string;
  slot?: number;
  submitted?: boolean;
  name: string;
  pronouns: string;
  accent_hex: string;
  favorite_spot: string;
  adjective: string;
  noun: string;
  lang: string;
  karaoke: string;
  animal: string;
  verb: string;
  goal: string;
};
