import { PlaylistLinkedNodeValue, PlaylistSong, PlaylistStructureDebug, SerializedPlaylistNode } from "./playlist.types";

export class PlaylistLinkedListNode {
  public prev: PlaylistLinkedListNode | null = null;
  public next: PlaylistLinkedListNode | null = null;

  public constructor(public readonly value: PlaylistLinkedNodeValue) {}
}

export class PlaylistLinkedList {
  public head: PlaylistLinkedListNode | null = null;
  public tail: PlaylistLinkedListNode | null = null;
  public current: PlaylistLinkedListNode | null = null;

  public append(value: PlaylistLinkedNodeValue): PlaylistLinkedListNode {
    const node = new PlaylistLinkedListNode(value);

    if (!this.head) {
      this.head = node;
      this.tail = node;
      return node;
    }

    node.prev = this.tail;
    if (this.tail) {
      this.tail.next = node;
    }
    this.tail = node;

    return node;
  }

  public setCurrentBySongId(songId: string): PlaylistLinkedListNode | null {
    let cursor = this.head;

    while (cursor) {
      if (cursor.value.songId === songId) {
        this.current = cursor;
        return cursor;
      }

      cursor = cursor.next;
    }

    return null;
  }

  public moveNext(): PlaylistLinkedListNode | null {
    if (!this.current) {
      this.current = this.head;
      return this.current;
    }

    if (!this.current.next) {
      return null;
    }

    this.current = this.current.next;
    return this.current;
  }

  public movePrevious(): PlaylistLinkedListNode | null {
    if (!this.current) {
      this.current = this.head;
      return this.current;
    }

    if (!this.current.prev) {
      return null;
    }

    this.current = this.current.prev;
    return this.current;
  }

  public removeBySongId(songId: string): PlaylistLinkedListNode | null {
    let cursor = this.head;

    while (cursor) {
      if (cursor.value.songId === songId) {
        if (cursor.prev) {
          cursor.prev.next = cursor.next;
        } else {
          this.head = cursor.next;
        }

        if (cursor.next) {
          cursor.next.prev = cursor.prev;
        } else {
          this.tail = cursor.prev;
        }

        if (this.current?.value.songId === songId) {
          this.current = cursor.next ?? cursor.prev ?? null;
        }

        cursor.prev = null;
        cursor.next = null;
        return cursor;
      }

      cursor = cursor.next;
    }

    return null;
  }

  public serialize(): PlaylistStructureDebug {
    const nodes: SerializedPlaylistNode[] = [];
    let cursor = this.head;

    while (cursor) {
      nodes.push({
        songId: cursor.value.songId,
        position: cursor.value.position,
        prevSongId: cursor.prev?.value.songId ?? null,
        nextSongId: cursor.next?.value.songId ?? null,
        title: cursor.value.song.title
      });
      cursor = cursor.next;
    }

    return {
      playlistId: this.head?.value.playlistId ?? this.current?.value.playlistId ?? "",
      headSongId: this.head?.value.songId ?? null,
      tailSongId: this.tail?.value.songId ?? null,
      currentSongId: this.current?.value.songId ?? null,
      totalSongs: nodes.length,
      nodes
    };
  }
}

export class PlaylistLinkedListService {
  public buildFromSongs(playlistId: string, songs: PlaylistSong[], currentSongId: string | null): PlaylistLinkedList {
    const linkedList = new PlaylistLinkedList();

    for (const playlistSong of songs) {
      if (!playlistSong.song) {
        continue;
      }

      linkedList.append({
        playlistId,
        songId: playlistSong.songId,
        position: playlistSong.position,
        addedAt: playlistSong.addedAt,
        song: playlistSong.song
      });
    }

    if (currentSongId) {
      linkedList.setCurrentBySongId(currentSongId);
    }

    return linkedList;
  }
}
