import { Router } from "express";

import { healthRouter } from "../modules/health/health.routes";
import { playlistsRouter } from "../modules/playlists/playlists.routes";
import { songsRouter } from "../modules/songs/songs.routes";

export const apiRouter = Router();

apiRouter.use("/health", healthRouter);
apiRouter.use("/songs", songsRouter);
apiRouter.use("/playlists", playlistsRouter);
