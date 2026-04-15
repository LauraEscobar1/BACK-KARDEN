import { Request, Response } from "express";

import { PlaylistsService } from "./playlists.service";

export class PlaylistsController {
  public constructor(private readonly playlistsService: PlaylistsService) {}

  public async getPlaylists(_request: Request, response: Response): Promise<void> {
    const playlists = await this.playlistsService.getPlaylists();
    response.json(playlists);
  }

  public async getPlaylistById(request: Request, response: Response): Promise<void> {
    const playlist = await this.playlistsService.getPlaylistById(request.params.id);
    response.json(playlist);
  }

  public async getPlaylistStructure(request: Request, response: Response): Promise<void> {
    const structure = await this.playlistsService.getPlaylistStructure(request.params.id);
    response.json(structure);
  }

  public async getPlaylistDetails(request: Request, response: Response): Promise<void> {
    const playlist = await this.playlistsService.getPlaylistDetails(request.params.id);
    response.json(playlist);
  }

  public async createPlaylist(request: Request, response: Response): Promise<void> {
    const playlist = await this.playlistsService.createPlaylist(request.body);
    response.status(201).json(playlist);
  }

  public async updatePlaylist(request: Request, response: Response): Promise<void> {
    const playlist = await this.playlistsService.updatePlaylist(request.params.id, request.body);
    response.json(playlist);
  }

  public async deletePlaylist(request: Request, response: Response): Promise<void> {
    await this.playlistsService.deletePlaylist(request.params.id);
    response.status(204).send();
  }

  public async addSongToPlaylist(request: Request, response: Response): Promise<void> {
    const structure = await this.playlistsService.addSongToPlaylist(request.params.id, request.body.songId);
    response.status(201).json(structure);
  }

  public async removeSongFromPlaylist(request: Request, response: Response): Promise<void> {
    const structure = await this.playlistsService.removeSongFromPlaylist(request.params.id, request.params.songId);
    response.json(structure);
  }

  public async setCurrentSong(request: Request, response: Response): Promise<void> {
    const structure = await this.playlistsService.setCurrentSong(request.params.id, request.params.songId);
    response.json(structure);
  }

  public async moveCurrentToNext(request: Request, response: Response): Promise<void> {
    const structure = await this.playlistsService.moveCurrentToNext(request.params.id);
    response.json(structure);
  }

  public async moveCurrentToPrevious(request: Request, response: Response): Promise<void> {
    const structure = await this.playlistsService.moveCurrentToPrevious(request.params.id);
    response.json(structure);
  }

  public async reorderPlaylistSongs(request: Request, response: Response): Promise<void> {
    const structure = await this.playlistsService.reorderPlaylistSongs(request.params.id, request.body);
    response.json(structure);
  }
}
