export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  genre: string;
  duration: number;
  audioUrl: string;
}

export interface Social {
  platform: string;
  url: string;
  label: string;
}

export interface EcosystemItem {
  title: string;
  url: string;
  description: string;
}

export interface WorldData {
  socials: Social[];
  ecosystem: EcosystemItem[];
}

export interface Screening {
  id: string;
  title: string;
  videoUrl: string;
  description: string;
  active: boolean;
}

export interface TrackNode {
  id: string;
  title: string;
  artist: string;
  genre: string;
  color: string;
  radius: number;
  importance: number;
  data: Track;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
}
