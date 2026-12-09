import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';
webpush.setVapidDetails(Deno.env.get('VAPID_SUBJECT')!, Deno.env.get('VAPID_PUBLIC')!, Deno.env.get('VAPID_PRIVATE')!);
Deno.serve(async () => {
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { data: subs } = await sb.from('push_subs').select('endpoint,sub,user_id');
  const { data: trips } = await sb.from('trips').select('owner,json');
  const now = Date.now(), today = new Date().toISOString().slice(0, 10);
  let sent = 0;
  for (const s of subs ?? []) {
    const msgs: string[] = [];
    for (const r of trips ?? []) {
      if (r.owner !== s.user_id) continue;
      const t = JSON.parse(r.json);
      for (const b of t.books ?? []) {
        const d = (Date.parse(b.start) - now) / 864e5;
        if (b.status !== 'Cancelled' && d > 0 && d <= 2) msgs.push(`${b.type} soon: ${b.name} (${b.start})`);
        if (b.paid !== 'Paid' && b.status !== 'Cancelled') msgs.push(b.due && b.due <= today ? `Payment due: ${b.name} (${b.due})` : `Payment pending: ${b.name}`);
      }
      for (const d of t.docs ?? []) {
        if (d.exp && d.exp < today) msgs.push(`${d.name} has expired`);
        if (d.remind && d.remind <= today && !d.done) msgs.push(`Reminder: ${d.name}`);
      }
    }
    if (!msgs.length) continue;
    try { await webpush.sendNotification(s.sub, JSON.stringify({ title: 'WanderPlan', body: msgs.slice(0, 3).join(' · ') })); sent++; }
    catch (e) { if (e.statusCode === 404 || e.statusCode === 410) await sb.from('push_subs').delete().eq('endpoint', s.endpoint); }
  }
  return new Response(JSON.stringify({ sent }));
});
