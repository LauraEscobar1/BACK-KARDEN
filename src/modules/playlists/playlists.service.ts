import { AppError } from "../../common/errors/AppError";
import { SongsRepository } from "../songs/songs.repository";

import {
  CreatePlaylistInput,
  Playlist,
  PlaylistDetails,
  PlaylistStructureDebug,
  ReorderPlaylistSongsInput,
  UpdatePlaylistInput
} from "./playlist.types";
import { PlaylistLinkedListService } from "./playlistLinkedList.service";
import { PlaylistsRepository } from "./playlists.repository";

export class PlaylistsService {
  public constructor(
    private readonly playlistsRepository: PlaylistsRepository,
    private readonly songsRepository: SongsRepository,
    private readonly playlistLinkedListService: PlaylistLinkedListService
  ) {}

  public async getPlaylists(): Promise<Playlist[]> {
    return this.playlistsRepository.findAll();
  }

  public async getPlaylistById(playlistId: string): Promise<PlaylistDetails> {
    const playlist = await this.playlistsRepository.findDetailsById(playlistId);

    if (!playlist) {
      throw new AppError("Playlist not found.", 404);
    }

    return playlist;
  }

  public async getPlaylistDetails(playlistId: string): Promise<PlaylistDetails> {
    return this.getPlaylistById(playlistId);
  }

  public async getPlaylistStructure(playlistId: string): Promise<PlaylistStructureDebug> {
    const playlist = await this.requirePlaylist(playlistId);
    const songs = await this.playlistsRepository.getPlaylistSongs(playlistId);
    const linkedList = this.playlistLinkedListService.buildFromSongs(playlist.id, songs, playlist.currentSongId);
    const serializedState = linkedList.serialize();

    return {
      ...serializedState,
      playlistId: playlist.id
    };
  }

  public async createPlaylist(input: CreatePlaylistInput): Promise<Playlist> {
    if (!input.name?.trim()) {
      throw new AppError("Playlist name is required.", 400);
    }

    return this.playlistsRepository.create(input.name.trim(), input.description?.trim() || null);
  }

  public async updatePlaylist(playlistId: string, input: UpdatePlaylistInput): Promise<Playlist> {
    const existingPlaylist = await this.playlistsRepository.findById(playlistId);

    if (!existingPlaylist) {
      throw new AppError("Playlist not found.", 404);
    }

    const updatedPlaylist = await this.playlistsRepository.update(
      playlistId,
      input.name?.trim() || existingPlaylist.name,
      input.description === undefined ? existingPlaylist.description : input.description?.trim() || null
    );

    if (!updatedPlaylist) {
      throw new AppError("Playlist not found.", 404);
    }

    return updatedPlaylist;
  }

  public async deletePlaylist(playlistId: string): Promise<void> {
    const deleted = await this.playlistsRepository.delete(playlistId);

    if (!deleted) {
      throw new AppError("Playlist not found.", 404);
    }
  }

  public async addSongToPlaylist(playlistId: string, songId: string): Promise<PlaylistStructureDebug> {
    const playlist = await this.requirePlaylist(playlistId);
    const song = await this.songsRepository.findById(songId);

    if (!song) {
      throw new AppError("Song not found.", 404);
    }

    const songs = await this.playlistsRepository.getPlaylistSongs(playlistId);
    const alreadyExists = songs.some((playlistSong) => playlistSong.songId === songId);

    if (alreadyExists) {
      throw new AppError("Song is already in the playlist.", 409);
    }

    await this.playlistsRepository.addSongToPlaylist(playlistId, songId);

    return this.getPlaylistStructure(playlist.id);
  }

  public async removeSongFromPlaylist(playlistId: string, songId: string): Promise<PlaylistStructureDebug> {
    const playlist = await this.requirePlaylist(playlistId);
    const songs = await this.playlistsRepository.getPlaylistSongs(playlistId);
    const linkedList = this.playlistLinkedListService.buildFromSongs(playlist.id, songs, playlist.currentSongId);
    const removedNode = linkedList.removeBySongId(songId);

    if (!removedNode) {
      throw new AppError("Song is not part of the playlist.", 404);
    }

    await this.playlistsRepository.removeSongFromPlaylist(
      playlistId,
      songId,
      linkedList.current?.value.songId ?? null
    );

    return this.getPlaylistStructure(playlist.id);
  }

  public async setCurrentSong(playlistId: string, songId: string): Promise<PlaylistStructureDebug> {
    const playlist = await this.requirePlaylist(playlistId);
    const songs = await this.playlistsRepository.getPlaylistSongs(playlistId);
    const linkedList = this.playlistLinkedListService.buildFromSongs(playlist.id, songs, playlist.currentSongId);
    const currentNode = linkedList.setCurrentBySongId(songId);

    if (!currentNode) {
      throw new AppError("Song is not part of the playlist.", 404);
    }

    await this.playlistsRepository.updateCurrentSong(playlistId, currentNode.value.songId);

    return this.getPlaylistStructure(playlist.id);
  }

  public async moveCurrentToNext(playlistId: string): Promise<PlaylistStructureDebug> {
    const playlist = await this.requirePlaylist(playlistId);
    const songs = await this.playlistsRepository.getPlaylistSongs(playlistId);
    const linkedList = this.playlistLinkedListService.buildFromSongs(playlist.id, songs, playlist.currentSongId);
    const nextNode = linkedList.moveNext();

    if (!nextNode) {
      throw new AppError("No next song available.", 409);
    }

    await this.playlistsRepository.updateCurrentSong(playlistId, nextNode.value.songId);

    return this.getPlaylistStructure(playlist.id);
  }

  public async moveCurrentToPrevious(playlistId: string): Promise<PlaylistStructureDebug> {
    const playlist = await this.requirePlaylist(playlistId);
    const songs = await this.playlistsRepository.getPlaylistSongs(playlistId);
    const linkedList = this.playlistLinkedListService.buildFromSongs(playlist.id, songs, playlist.currentSongId);
    const previousNode = linkedList.movePrevious();

    if (!previousNode) {
      throw new AppError("No previous song available.", 409);
    }

    await this.playlistsRepository.updateCurrentSong(playlistId, previousNode.value.songId);

    return this.getPlaylistStructure(playlist.id);
  }

  public async reorderPlaylistSongs(
    playlistId: string,
    input: ReorderPlaylistSongsInput
  ): Promise<PlaylistStructureDebug> {
    const playlist = await this.requirePlaylist(playlistId);
    const songs = await this.playlistsRepository.getPlaylistSongs(playlistId);
    const currentSongIds = songs.map((playlistSong) => playlistSong.songId);
    const requestedSongIds = input.songIds;

    if (!Array.isArray(requestedSongIds) || requestedSongIds.length === 0) {
      throw new AppError("songIds must be a non-empty array.", 400);
    }

    if (requestedSongIds.length !== currentSongIds.length) {
      throw new AppError("songIds must contain the full playlist order.", 400);
    }

    const uniqueSongIds = new Set(requestedSongIds);

    if (uniqueSongIds.size !== requestedSongIds.length) {
      throw new AppError("songIds cannot contain duplicates.", 400);
    }

    const hasSameItems = currentSongIds.every((songId) => uniqueSongIds.has(songId));

    if (!hasSameItems) {
      throw new AppError("songIds must match the current playlist songs exactly.", 400);
    }

    await this.playlistsRepository.reorderPlaylistSongs(playlistId, requestedSongIds);

    return this.getPlaylistStructure(playlist.id);
  }

  private async requirePlaylist(playlistId: string): Promise<Playlist> {
    const playlist = await this.playlistsRepository.findById(playlistId);

    if (!playlist) {
      throw new AppError("Playlist not found.", 404);
    }

    return playlist;
  }
}
