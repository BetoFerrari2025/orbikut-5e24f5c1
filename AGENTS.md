# Architecture rules
- The community uses existing React Router pages and TanStack Query hooks; keep the admin panel untouched to preserve moderation workflows.
- Anonymous offer access uses a fixed, limited preview RPC without coupon or outbound URL; authenticated detail access remains enforced by posts RLS so login is meaningful.
- Validate offer data and comment thread relationships in PostgreSQL as well as the form; browser-only validation cannot protect public writes.
