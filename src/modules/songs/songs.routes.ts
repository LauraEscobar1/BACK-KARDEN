import { Router } from "express";

import { asyncHandler } from "../../common/utils/asyncHandler";
import { SongsController } from "./songs.controller";
import { SongsRepository } from "./songs.repository";
import { SongsService } from "./songs.service";

const songsRepository = new SongsRepository();
const songsService = new SongsService(songsRepository);
const songsController = new SongsController(songsService);

export const songsRouter = Router();

/**
 * @swagger
 * tags:
 *   - name: Songs
 *     description: Song management endpoints
 *
 * components:
 *   schemas:
 *     Song:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         title:
 *           type: string
 *         artist:
 *           type: string
 *         album:
 *           type: string
 *           nullable: true
 *         coverImageUrl:
 *           type: string
 *           nullable: true
 *         audioUrl:
 *           type: string
 *         durationSeconds:
 *           type: integer
 *         isDemo:
 *           type: boolean
 *         createdAt:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /api/songs:
 *   get:
 *     summary: Get all songs
 *     tags: [Songs]
 *     responses:
 *       200:
 *         description: Songs retrieved successfully
 */
songsRouter.get(
  "/",
  asyncHandler(async (request, response) => {
    await songsController.getSongs(request, response);
  })
);

/**
 * @swagger
 * /api/songs/{id}:
 *   get:
 *     summary: Get one song by id
 *     tags: [Songs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Song retrieved successfully
 *       404:
 *         description: Song not found
 */
songsRouter.get(
  "/:id",
  asyncHandler(async (request, response) => {
    await songsController.getSongById(request, response);
  })
);

/**
 * @swagger
 * /api/songs:
 *   post:
 *     summary: Create a new song
 *     tags: [Songs]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, artist, audioUrl, durationSeconds]
 *             properties:
 *               title:
 *                 type: string
 *               artist:
 *                 type: string
 *               album:
 *                 type: string
 *               coverImageUrl:
 *                 type: string
 *               audioUrl:
 *                 type: string
 *               durationSeconds:
 *                 type: integer
 *               isDemo:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Song created successfully
 */
songsRouter.post(
  "/",
  asyncHandler(async (request, response) => {
    await songsController.createSong(request, response);
  })
);
