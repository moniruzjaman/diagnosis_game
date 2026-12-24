# Diagnosis Game Hub database

The game hub uses the shared KrishiAI Supabase project. Game-specific objects are namespaced with the `dg_` prefix so they do not collide with KrishiAI's existing crop, weather, profile or report tables.

## Data model

| Table | Purpose |
|---|---|
| `dg_sessions` | Pseudonymous play sessions; no names, email, phone, IP or device identifiers |
| `dg_game_results` | Idempotent score/result records for the three core journey stages and all seven arcade games |
| `dg_achievement_unlocks` | Achievement unlocks per play session |
| `dg_journey_progress` | Scout → Doctor → Farmer learning journey progress |
| `dg_game_events` | Sanitized phase/game events for learning-quality analysis |
| `dg_game_ratings` | Structured 1–5 ratings; no free-text comments |
| `dg_game_reviews` | Pseudonymous written feedback with explicit publication consent and manual moderation |

Supported game IDs: `scout`, `doctor`, `farmer`, `quiz`, `match`, `hunt`, `sort`, `snake3d`, `triangle3d`, `patch3d`.

## Security

- RLS is enabled on every `dg_` table.
- `anon` and `authenticated` receive no table privileges.
- Browser clients have no direct table privileges. All writes go through the deployed `game-sync` Supabase Edge Function, which uses the project service-role key inside the Supabase runtime.
- The Edge Function issues HMAC-signed pseudonymous session tokens. Subsequent writes must present a valid signature; a session UUID by itself is rejected.
- The service-role key is never sent to the browser or committed to Git.
- Public review reads and submissions use a separate `game-reviews` Edge Function. It validates the HMAC-signed game session on writes; GET exposes only explicitly consented and moderator-approved comments.
- Review suggestions remain private. Do not approve comments containing personal or identifying information.
- The app profile (name, role, division, experience and preferences) remains local-only; it is not copied into these tables.
- Metadata must contain structured learning metrics only. Do not send names, contact details, exact locations, IP addresses, user-agent strings, device identifiers, free-text answers or secrets.
- Session UUIDs are pseudonymous identifiers, not user accounts and not proof of professional competence.

## Deployment configuration

The `diagnosis_game` Vercel project has these public build-time variables configured for production, preview and development:

- `VITE_SUPABASE_URL=https://nmngzjrrysjzuxfcklrk.supabase.co`
- `VITE_SUPABASE_PUBLISHABLE_KEY=<Supabase publishable key>`

The Supabase Edge Function uses the project service-role key from its own server-side runtime environment. Do not add a service-role key to Vercel browser variables, use a `VITE_`/`NEXT_PUBLIC_` prefix for it, or commit it to Git.

## Migration

The canonical migration is:

`supabase/migrations/20261221151839_diagnosis_game_shared_game_data.sql`

The same schema is mirrored in `supabase/schema.sql` for manual review. The migration has been applied to the Krishi AI project and verified through the Supabase database tools.

## Integration status

The local-first guest sync client queues completed arcade results, achievement unlocks and journey progress in `localStorage`, then retries when connectivity returns. The `game-sync` Edge Function is deployed to the KrishiAI Supabase project. Guest sessions are pseudonymous and do not require login. Remote sync is best-effort: local game progress remains available if the network or database is unavailable. Remote data is currently stored per browser session; cross-device account linking and remote-state restoration are not implemented.

A future authenticated account-linking flow can be added separately, with explicit consent and ownership-based RLS. Do not create player profiles or store PII just to enable guest analytics.

## Community feedback showcase

The hub shows early aggregate category ratings from `dg_game_ratings` with sample counts. These are platform-level ratings only, not per-game ratings. New written reviews use `dg_game_reviews`; comments remain hidden until explicit publication consent and manual approval. See [`docs/COMMUNITY_REVIEWS.md`](../docs/COMMUNITY_REVIEWS.md) for deployment and moderation steps. The review migration is intentionally staged in the feature PR and is not applied to production until approved.
