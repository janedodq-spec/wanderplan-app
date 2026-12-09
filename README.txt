WanderPlan: installable app with sync and push (self-hosted)

PART 1. Host the app (works offline once loaded)
1. Upload index.html, sw.js, manifest.webmanifest and the icon files to an HTTPS host (GitHub Pages, Netlify Drop...).
2. Open the site and install it. Without Part 2 it works as a local-only app.

PART 2. Turn on sync and sharing (Supabase, free tier is enough)
1. Create a project at supabase.com.
2. SQL Editor: paste and run schema.sql.
3. Authentication > URL Configuration: set Site URL (and a Redirect URL) to your hosted app address.
4. Settings > API: copy the Project URL and the anon public key.
5. In the app: Share tab > Sync settings. Paste both, enter your email, press Save and send link, open the emailed link on each device.
6. To share a trip: Share tab > Invite. Viewers can read; editors can change. They sign in with the invited email.

PART 3. Push notifications (needs a server job, so more setup)
1. Run: npx web-push generate-vapid-keys   (keep the private key secret).
2. Install the Supabase CLI. In this folder: supabase functions deploy send-reminders
3. Set secrets: supabase secrets set VAPID_PUBLIC=... VAPID_PRIVATE=... VAPID_SUBJECT=mailto:you@example.com
4. Schedule it daily (Supabase dashboard > Edge Functions > send-reminders > Schedule, or pg_cron).
5. In the app: Sync settings > paste the VAPID public key, then Share tab > Enable push on each device.
On iPhone, push only works after you Add to Home Screen (iOS 16.4 or newer).

Weather (next 15 days, needs activity coordinates) and live exchange rates work in this version because it can reach outside services.

Limits: file uploads (covers, receipts, attachments) are not available in this version. Push reminders use fixed rules (bookings within 2 days, pending payments, expired or due documents) and cover trips you own, not trips shared with you. Last save wins if two people edit the same trip at once.
