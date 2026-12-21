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

Supported game IDs: `scout`, `doctor`, `farmer`, `quiz`, `match`, `hunt`, `sort`, `snake3d`, `triangle3d`, `patch3d`.

## Security

- RLS is enabled on every `dg_` table.
- `anon` and `authenticated` receive no table privileges.
- The server-side `service_role` key is the only writer and must never be exposed to browser code or committed to Git.
- The app profile (name, role, division, experience and preferences) remains local-only; it is not copied into these tables.
- Metadata must contain structured learning metrics only. Do not send names, contact details, exact locations, IP addresses, user-agent strings, device identifiers, free-text answers or secrets.
- Session UUIDs are pseudonymous identifiers, not user accounts and not proof of professional competence.

## Deployment configuration

Set these as Vercel server environment variables for the `diagnosis_game` project:

- `SUPABASE_URL=https://nmngzjrrysjzuxfcklrk.supabase.co`
- `SUPABASE_SERVICE_ROLE_KEY=<server-only secret from Supabase API keys>`

Do not use a `NEXT_PUBLIC_` prefix for the service-role key. The Supabase URL is public configuration; the service key is not.

## Migration

The canonical migration is:

`supabase/migrations/20261221151839_diagnosis_game_shared_game_data.sql`

The same schema is mirrored in `supabase/schema.sql` for manual review. The migration has been applied to the Krishi AI project and verified through the Supabase database tools.

## Integration status

The database tables and server-side helper functions are prepared. The current app still treats browser `localStorage` as the player-facing source of truth, so scores, achievements and journey progress are not yet synchronized to Supabase or across devices. The next implementation phase is to add rate-limited Vercel API handlers, create/restore a pseudonymous session, send completed game results and achievement unlocks, and merge remote data without overwriting local progress. No login should be required to play.

A future authenticated account-linking flow can be added separately, with explicit consent and ownership-based RLS. Do not create player profiles or store PII just to enable guest analytics.
