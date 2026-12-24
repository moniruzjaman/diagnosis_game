# Agri Wisdom social artwork

The production build generates platform-ready JPEGs locally with the repository's existing `canvas` dependency. No paid image, design, or rendering service is used.

Generated under `dist/`:

| File | Dimensions | Suggested use |
|---|---:|---|
| `og/og-hub-v9.jpg` | 1200 × 630 | Website Open Graph, Facebook, LinkedIn, WhatsApp, Discord |
| `social/agri-wisdom-landscape-1280x720.jpg` | 1280 × 720 | X/Twitter, YouTube thumbnail and landscape posts |
| `social/agri-wisdom-square-1080x1080.jpg` | 1080 × 1080 | Instagram/Facebook square posts |
| `social/agri-wisdom-portrait-1080x1350.jpg` | 1080 × 1350 | Instagram portrait feed posts |
| `social/agri-wisdom-story-1080x1920.jpg` | 1080 × 1920 | Stories, Reels, TikTok and WhatsApp Status |

The hub artwork combines the existing game-specific preview artwork for crop diagnosis, pest and disease identification, IPM decisions, farm management, 3D field play and farm-tool recognition. It deliberately avoids a fixed game count so future additions do not make the campaign artwork or metadata stale.

The main OG image is generated after `decode-og-assets.mjs`, using the decoded game preview JPEGs as local inputs. The per-game OG images remain separate and retain their own route metadata.
