import { AppError } from "../../common/errors/AppError";

import { CreateSongInput, Song } from "./song.types";
import { SongsRepository } from "./songs.repository";

export class SongsService {
  public constructor(private readonly songsRepository: SongsRepository) {}

  public async getSongs(): Promise<Song[]> {
    return this.songsRepository.findAll();
  }

  public async getSongById(songId: string): Promise<Song> {
    const song = await this.songsRepository.findById(songId);

    if (!song) {
      throw new AppError("Song not found.", 404);
    }

    return song;
  }

  public async createSong(input: CreateSongInput): Promise<Song> {
    if (!input.title?.trim()) {
      throw new AppError("Song title is required.", 400);
    }

    if (!input.artist?.trim()) {
      throw new AppError("Song artist is required.", 400);
    }

    if (!input.audioUrl?.trim()) {
      throw new AppError("Song audioUrl is required.", 400);
    }

    if (!Number.isInteger(input.durationSeconds) || input.durationSeconds <= 0) {
      throw new AppError("Song durationSeconds must be a positive integer.", 400);
    }

    return this.songsRepository.create({
      title: input.title.trim(),
      artist: input.artist.trim(),
      album: input.album?.trim() || null,
      coverImageUrl: input.coverImageUrl?.trim() || null,
      audioUrl: input.audioUrl.trim(),
      durationSeconds: input.durationSeconds,
      isDemo: input.isDemo ?? false
    });
  }
}
