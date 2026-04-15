import { Song } from "../songs/song.types";

export type Playlist = {
  id: string;
  name: string;
  description: string | null;
  currentSongId: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type PlaylistSong = {
  playlistId: string;
  songId: string;
  position: number;
  addedAt: Date;
  song?: Song;
};

export type PlaylistDetails = {
  id: string;
  name: string;
  description: string | null;
  currentSongId: string | null;
  createdAt: Date;
  updatedAt: Date;
  songs: PlaylistSong[];
};

export type PlaylistLinkedNodeValue = {
  playlistId: string;
  songId: string;
  position: number;
  addedAt: Date;
  song: Song;
};

export type SerializedPlaylistNode = {
  songId: string;
  position: number;
  prevSongId: string | null;
  nextSongId: string | null;
  title: string;
};

export type PlaylistStructureDebug = {
  playlistId: string;
  headSongId: string | null;
  tailSongId: string | null;
  currentSongId: string | null;
  totalSongs: number;
  nodes: SerializedPlaylistNode[];
};

export type ReorderPlaylistSongsInput = {
  songIds: string[];
};

export type CreatePlaylistInput = {
  name: string;
  description?: string | null;
};

export type UpdatePlaylistInput = {
  name?: string;
  description?: string | null;
};
