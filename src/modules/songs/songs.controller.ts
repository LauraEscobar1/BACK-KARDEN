import { Request, Response } from "express";

import { SongsService } from "./songs.service";

export class SongsController {
  public constructor(private readonly songsService: SongsService) {}

  public async getSongs(_request: Request, response: Response): Promise<void> {
    const songs = await this.songsService.getSongs();
    response.json(songs);
  }

  public async getSongById(request: Request, response: Response): Promise<void> {
    const song = await this.songsService.getSongById(request.params.id);
    response.json(song);
  }

  public async createSong(request: Request, response: Response): Promise<void> {
    const song = await this.songsService.createSong(request.body);
    response.status(201).json(song);
  }
}
