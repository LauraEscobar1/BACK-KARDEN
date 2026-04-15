import { query } from "../../config/database";

import { CreateSongInput, Song } from "./song.types";

type SongRow = {
  id: string;
  title: string;
  artist: string;
  album: string | null;
  cover_image_url: string | null;
  audio_url: string;
  duration_seconds: number;
  is_demo: boolean;
  created_at: Date;
};

const mapSong = (row: SongRow): Song => {
  return {
    id: row.id,
    title: row.title,
    artist: row.artist,
    album: row.album,
    coverImageUrl: row.cover_image_url,
    audioUrl: row.audio_url,
    durationSeconds: row.duration_seconds,
    isDemo: row.is_demo,
    createdAt: row.created_at
  };
};

export class SongsRepository {
  public async findAll(): Promise<Song[]> {
    const result = await query<SongRow>(
      `
        SELECT id, title, artist, album, cover_image_url, audio_url, duration_seconds, is_demo, created_at
        FROM songs
        ORDER BY created_at DESC
      `
    );

    return result.rows.map(mapSong);
  }

  public async findById(songId: string): Promise<Song | null> {
    const result = await query<SongRow>(
      `
        SELECT id, title, artist, album, cover_image_url, audio_url, duration_seconds, is_demo, created_at
        FROM songs
        WHERE id = $1
      `,
      [songId]
    );

    return result.rows[0] ? mapSong(result.rows[0]) : null;
  }

  public async create(input: CreateSongInput): Promise<Song> {
    const result = await query<SongRow>(
      `
        INSERT INTO songs (title, artist, album, cover_image_url, audio_url, duration_seconds, is_demo)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING id, title, artist, album, cover_image_url, audio_url, duration_seconds, is_demo, created_at
      `,
      [
        input.title,
        input.artist,
        input.album ?? null,
        input.coverImageUrl ?? null,
        input.audioUrl,
        input.durationSeconds,
        input.isDemo ?? false
      ]
    );

    return mapSong(result.rows[0]);
  }
}
