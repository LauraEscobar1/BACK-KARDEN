import { Router } from "express";

import { asyncHandler } from "../../common/utils/asyncHandler";
import { SongsRepository } from "../songs/songs.repository";
import { PlaylistsController } from "./playlists.controller";
import { PlaylistLinkedListService } from "./playlistLinkedList.service";
import { PlaylistsRepository } from "./playlists.repository";
import { PlaylistsService } from "./playlists.service";

const playlistsRepository = new PlaylistsRepository();
const songsRepository = new SongsRepository();
const playlistLinkedListService = new PlaylistLinkedListService();
const playlistsService = new PlaylistsService(
  playlistsRepository,
  songsRepository,
  playlistLinkedListService
);
const playlistsController = new PlaylistsController(playlistsService);

export const playlistsRouter = Router();

/**
 * @swagger
 * tags:
 *   - name: Playlists
 *     description: Playlist management endpoints
 *
 * components:
 *   schemas:
 *     Playlist:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         name:
 *           type: string
 *         description:
 *           type: string
 *           nullable: true
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /api/playlists:
 *   get:
 *     summary: Get all playlists
 *     tags: [Playlists]
 *     responses:
 *       200:
 *         description: Playlists retrieved successfully
 */
playlistsRouter.get(
  "/",
  asyncHandler(async (request, response) => {
    await playlistsController.getPlaylists(request, response);
  })
);

/**
 * @swagger
 * /api/playlists/{id}:
 *   get:
 *     summary: Get one playlist by id
 *     tags: [Playlists]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Playlist retrieved successfully
 *       404:
 *         description: Playlist not found
 */
playlistsRouter.get(
  "/:id",
  asyncHandler(async (request, response) => {
    await playlistsController.getPlaylistById(request, response);
  })
);

/**
 * @swagger
 * /api/playlists/{id}/details:
 *   get:
 *     summary: Get full playlist details with songs in exact playback order
 *     tags: [Playlists]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Ordered playlist details retrieved successfully
 */
playlistsRouter.get(
  "/:id/details",
  asyncHandler(async (request, response) => {
    await playlistsController.getPlaylistDetails(request, response);
  })
);

/**
 * @swagger
 * /api/playlists/{id}/structure:
 *   get:
 *     summary: Get the reconstructed doubly linked list structure for a playlist
 *     tags: [Playlists]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Playlist linked list structure retrieved successfully
 */
playlistsRouter.get(
  "/:id/structure",
  asyncHandler(async (request, response) => {
    await playlistsController.getPlaylistStructure(request, response);
  })
);

/**
 * @swagger
 * /api/playlists:
 *   post:
 *     summary: Create a new playlist
 *     tags: [Playlists]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Playlist created successfully
 */
playlistsRouter.post(
  "/",
  asyncHandler(async (request, response) => {
    await playlistsController.createPlaylist(request, response);
  })
);

/**
 * @swagger
 * /api/playlists/{id}:
 *   patch:
 *     summary: Update a playlist
 *     tags: [Playlists]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Playlist updated successfully
 *       404:
 *         description: Playlist not found
 */
playlistsRouter.patch(
  "/:id",
  asyncHandler(async (request, response) => {
    await playlistsController.updatePlaylist(request, response);
  })
);

/**
 * @swagger
 * /api/playlists/{id}/reorder:
 *   patch:
 *     summary: Reorder songs inside a playlist for drag and drop style clients
 *     tags: [Playlists]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [songIds]
 *             properties:
 *               songIds:
 *                 type: array
 *                 description: Full ordered list of all song ids after the reorder operation
 *                 items:
 *                   type: string
 *                   format: uuid
 *           example:
 *             songIds:
 *               - "11111111-1111-1111-1111-111111111111"
 *               - "22222222-2222-2222-2222-222222222222"
 *               - "33333333-3333-3333-3333-333333333333"
 *     responses:
 *       200:
 *         description: Playlist order updated and linked list rebuilt successfully
 */
playlistsRouter.patch(
  "/:id/reorder",
  asyncHandler(async (request, response) => {
    await playlistsController.reorderPlaylistSongs(request, response);
  })
);

/**
 * @swagger
 * /api/playlists/{id}:
 *   delete:
 *     summary: Delete a playlist
 *     tags: [Playlists]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       204:
 *         description: Playlist deleted successfully
 *       404:
 *         description: Playlist not found
 */
playlistsRouter.delete(
  "/:id",
  asyncHandler(async (request, response) => {
    await playlistsController.deletePlaylist(request, response);
  })
);

/**
 * @swagger
 * /api/playlists/{id}/songs:
 *   post:
 *     summary: Append a song to the end of a playlist
 *     tags: [Playlists]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [songId]
 *             properties:
 *               songId:
 *                 type: string
 *                 format: uuid
 *     responses:
 *       201:
 *         description: Song appended and linked list rebuilt successfully
 */
playlistsRouter.post(
  "/:id/songs",
  asyncHandler(async (request, response) => {
    await playlistsController.addSongToPlaylist(request, response);
  })
);

/**
 * @swagger
 * /api/playlists/{id}/songs/{songId}:
 *   delete:
 *     summary: Remove a song from a playlist and relink the structure
 *     tags: [Playlists]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: path
 *         name: songId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Song removed and linked list rebuilt successfully
 */
playlistsRouter.delete(
  "/:id/songs/:songId",
  asyncHandler(async (request, response) => {
    await playlistsController.removeSongFromPlaylist(request, response);
  })
);

/**
 * @swagger
 * /api/playlists/{id}/current/{songId}:
 *   post:
 *     summary: Set the current pointer to a specific song
 *     tags: [Playlists]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: path
 *         name: songId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Current pointer updated successfully
 */
playlistsRouter.post(
  "/:id/current/:songId",
  asyncHandler(async (request, response) => {
    await playlistsController.setCurrentSong(request, response);
  })
);

/**
 * @swagger
 * /api/playlists/{id}/current/next:
 *   post:
 *     summary: Move the current pointer to the next node in the linked list
 *     tags: [Playlists]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Current pointer moved to next node
 */
playlistsRouter.post(
  "/:id/current/next",
  asyncHandler(async (request, response) => {
    await playlistsController.moveCurrentToNext(request, response);
  })
);

/**
 * @swagger
 * /api/playlists/{id}/current/previous:
 *   post:
 *     summary: Move the current pointer to the previous node in the linked list
 *     tags: [Playlists]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Current pointer moved to previous node
 */
playlistsRouter.post(
  "/:id/current/previous",
  asyncHandler(async (request, response) => {
    await playlistsController.moveCurrentToPrevious(request, response);
  })
);
