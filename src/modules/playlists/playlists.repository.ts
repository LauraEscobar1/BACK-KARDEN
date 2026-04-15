import { query, withTransaction } from "../../config/database";

import { Playlist, PlaylistDetails, PlaylistSong } from "./playlist.types";

type PlaylistRow = {
  id: string;
  name: string;
  description: string | null;
  current_song_id: string | null;
  created_at: Date;
  updated_at: Date;
};

type PlaylistSongRow = {
  playlist_id: string;
  song_id: string;
  position: number;
  added_at: Date;
  title: string;
  artist: string;
  album: string | null;
  cover_image_url: string | null;
  audio_url: string;
  duration_seconds: number;
  is_demo: boolean;
  created_at: Date;
};

const mapPlaylist = (row: PlaylistRow): Playlist => {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    currentSongId: row.current_song_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
};

const mapPlaylistSong = (row: PlaylistSongRow): PlaylistSong => {
  return {
    playlistId: row.playlist_id,
    songId: row.song_id,
    position: row.position,
    addedAt: row.added_at,
    song: {
      id: row.song_id,
      title: row.title,
      artist: row.artist,
      album: row.album,
      coverImageUrl: row.cover_image_url,
      audioUrl: row.audio_url,
      durationSeconds: row.duration_seconds,
      isDemo: row.is_demo,
      createdAt: row.created_at
    }
  };
};

export class PlaylistsRepository {
  public async findAll(): Promise<Playlist[]> {
    const result = await query<PlaylistRow>(
      `
        SELECT id, name, description, current_song_id, created_at, updated_at
        FROM playlists
        ORDER BY created_at DESC
      `
    );

    return result.rows.map(mapPlaylist);
  }

  public async findById(playlistId: string): Promise<Playlist | null> {
    const result = await query<PlaylistRow>(
      `
        SELECT id, name, description, current_song_id, created_at, updated_at
        FROM playlists
        WHERE id = $1
      `,
      [playlistId]
    );

    return result.rows[0] ? mapPlaylist(result.rows[0]) : null;
  }

  public async findDetailsById(playlistId: string): Promise<PlaylistDetails | null> {
    const playlist = await this.findById(playlistId);

    if (!playlist) {
      return null;
    }

    const songs = await this.getPlaylistSongs(playlistId);

    return {
      ...playlist,
      songs
    };
  }

  public async getPlaylistSongs(playlistId: string): Promise<PlaylistSong[]> {
    const result = await query<PlaylistSongRow>(
      `
        SELECT
          ps.playlist_id,
          ps.song_id,
          ps.position,
          ps.added_at,
          s.title,
          s.artist,
          s.album,
          s.cover_image_url,
          s.audio_url,
          s.duration_seconds,
          s.is_demo,
          s.created_at
        FROM playlist_songs ps
        INNER JOIN songs s ON s.id = ps.song_id
        WHERE ps.playlist_id = $1
        ORDER BY ps.position ASC
      `,
      [playlistId]
    );

    return result.rows.map(mapPlaylistSong);
  }

  public async create(name: string, description: string | null): Promise<Playlist> {
    const result = await query<PlaylistRow>(
      `
        INSERT INTO playlists (name, description)
        VALUES ($1, $2)
        RETURNING id, name, description, current_song_id, created_at, updated_at
      `,
      [name, description]
    );

    return mapPlaylist(result.rows[0]);
  }

  public async update(playlistId: string, name: string, description: string | null): Promise<Playlist | null> {
    const result = await query<PlaylistRow>(
      `
        UPDATE playlists
        SET name = $2, description = $3, updated_at = NOW()
        WHERE id = $1
        RETURNING id, name, description, current_song_id, created_at, updated_at
      `,
      [playlistId, name, description]
    );

    return result.rows[0] ? mapPlaylist(result.rows[0]) : null;
  }

  public async delete(playlistId: string): Promise<boolean> {
    const result = await query(
      `
        DELETE FROM playlists
        WHERE id = $1
      `,
      [playlistId]
    );

    return (result.rowCount ?? 0) > 0;
  }

  public async addSongToPlaylist(playlistId: string, songId: string): Promise<void> {
    await withTransaction(async (client) => {
      const positionResult = await client.query<{ next_position: string }>(
        `
          SELECT (COALESCE(MAX(position), 0) + 1)::text AS next_position
          FROM playlist_songs
          WHERE playlist_id = $1
        `,
        [playlistId]
      );

      const nextPosition = Number(positionResult.rows[0].next_position);

      await client.query(
        `
          INSERT INTO playlist_songs (playlist_id, song_id, position)
          VALUES ($1, $2, $3)
        `,
        [playlistId, songId, nextPosition]
      );

      await client.query(
        `
          UPDATE playlists
          SET current_song_id = COALESCE(current_song_id, $2), updated_at = NOW()
          WHERE id = $1
        `,
        [playlistId, songId]
      );
    });
  }

  public async removeSongFromPlaylist(
    playlistId: string,
    songId: string,
    nextCurrentSongId: string | null
  ): Promise<void> {
    await withTransaction(async (client) => {
      await client.query(
        `
          DELETE FROM playlist_songs
          WHERE playlist_id = $1 AND song_id = $2
        `,
        [playlistId, songId]
      );

      const remainingRows = await client.query<{ song_id: string }>(
        `
          SELECT song_id
          FROM playlist_songs
          WHERE playlist_id = $1
          ORDER BY position ASC
        `,
        [playlistId]
      );

      for (const [index, row] of remainingRows.rows.entries()) {
        await client.query(
          `
            UPDATE playlist_songs
            SET position = $3
            WHERE playlist_id = $1 AND song_id = $2
          `,
          [playlistId, row.song_id, index + 1]
        );
      }

      await client.query(
        `
          UPDATE playlists
          SET current_song_id = $2, updated_at = NOW()
          WHERE id = $1
        `,
        [playlistId, nextCurrentSongId]
      );
    });
  }

  public async updateCurrentSong(playlistId: string, songId: string | null): Promise<void> {
    await query(
      `
        UPDATE playlists
        SET current_song_id = $2, updated_at = NOW()
        WHERE id = $1
      `,
      [playlistId, songId]
    );
  }

  public async reorderPlaylistSongs(playlistId: string, orderedSongIds: string[]): Promise<void> {
    await withTransaction(async (client) => {
      for (const [index, songId] of orderedSongIds.entries()) {
        await client.query(
          `
            UPDATE playlist_songs
            SET position = $3
            WHERE playlist_id = $1 AND song_id = $2
          `,
          [playlistId, songId, orderedSongIds.length + index + 1]
        );
      }

      for (const [index, songId] of orderedSongIds.entries()) {
        await client.query(
          `
            UPDATE playlist_songs
            SET position = $3
            WHERE playlist_id = $1 AND song_id = $2
          `,
          [playlistId, songId, index + 1]
        );
      }

      await client.query(
        `
          UPDATE playlists
          SET updated_at = NOW()
          WHERE id = $1
        `,
        [playlistId]
      );
    });
  }
}
