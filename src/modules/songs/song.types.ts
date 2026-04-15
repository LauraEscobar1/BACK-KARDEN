export type Song = {
  id: string;
  title: string;
  artist: string;
  album: string | null;
  coverImageUrl: string | null;
  audioUrl: string;
  durationSeconds: number;
  isDemo: boolean;
  createdAt: Date;
};

export type CreateSongInput = {
  title: string;
  artist: string;
  album?: string | null;
  coverImageUrl?: string | null;
  audioUrl: string;
  durationSeconds: number;
  isDemo?: boolean;
};
