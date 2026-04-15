import { query } from "../config/database";

const seedDemoSongs = async (): Promise<void> => {
  await query(
    `
      INSERT INTO songs (title, artist, album, cover_image_url, audio_url, duration_seconds, is_demo)
      VALUES
        ('Midnight Motion', 'Karden Studio', 'Demo Waves', 'https://example.com/covers/midnight-motion.jpg', 'https://example.com/audio/midnight-motion.mp3', 215, TRUE),
        ('Neon Streets', 'Karden Studio', 'Demo Waves', 'https://example.com/covers/neon-streets.jpg', 'https://example.com/audio/neon-streets.mp3', 198, TRUE),
        ('Golden Echo', 'Karden Studio', 'Signal Bloom', 'https://example.com/covers/golden-echo.jpg', 'https://example.com/audio/golden-echo.mp3', 244, TRUE)
      ON CONFLICT DO NOTHING
    `
  );

  console.log("Demo songs seeded successfully.");
};

seedDemoSongs().catch((error: unknown) => {
  console.error("Failed to seed demo songs.", error);
  process.exit(1);
});
