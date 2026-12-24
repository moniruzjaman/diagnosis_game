# Agri Wisdom community feedback

## What is public

- Existing `dg_game_ratings` records remain aggregate-only. They are not linked to an individual game and must not be described as game-specific reviews.
- New `dg_game_reviews` submissions are pseudonymous and scoped to a game/session.
- Written comments are returned by the public endpoint only when the player explicitly opts in (`publish_consent = true`) and a moderator sets `moderation_status = 'approved'`.
- Game suggestions remain private and are never included in the public response.
- No player name, email, phone, exact location, IP address or device fingerprint is stored in the review table.

## Deployment order

1. Merge the pull request after CI and review.
2. Apply `supabase/migrations/20261224130000_dg_game_reviews.sql` to the Krishi AI project (`nmngzjrrysjzuxfcklrk`).
3. Deploy `supabase/functions/game-reviews/index.ts` as the `game-reviews` Edge Function with JWT verification disabled. The function verifies the existing HMAC-signed game session itself; do not remove that check.
4. Deploy the Vercel app after the Edge Function is ready. No new paid service or browser-exposed secret is required.
5. Verify the public GET endpoint returns only approved, consented excerpts and the browser still has no table privileges.

## Manual moderation

Review pending submissions in Supabase SQL Editor using:

```sql
select id, game_id, rating, comment, would_recommend, publish_consent, created_at
from public.dg_game_reviews
where moderation_status = 'pending'
order by created_at desc;
```

Approve only appropriate comments with explicit consent:

```sql
update public.dg_game_reviews
set moderation_status = 'approved', updated_at = now()
where id = '<review-uuid>'
  and publish_consent = true
  and comment is not null;
```

Reject unsuitable or identifying content:

```sql
update public.dg_game_reviews
set moderation_status = 'rejected', updated_at = now()
where id = '<review-uuid>';
```

Do not publish suggestions, personal details, contact information, or claims that have not been checked. The public showcase labels the rating sample as early/pilot feedback and displays response counts.

## Test checklist

- [ ] Unauthenticated GET returns category aggregates and approved/consented comments only.
- [ ] Invalid or altered session tokens are rejected on POST.
- [ ] Comment length over 600 characters and suggestions over 400 are truncated server-side.
- [ ] A comment without publication consent is never returned by GET.
- [ ] A consented comment remains hidden while pending or rejected.
- [ ] Approving a consented comment makes it eligible for the next public GET.
- [ ] `anon` and `authenticated` still have no direct table privileges.
