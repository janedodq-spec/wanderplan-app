-- Run once in Supabase: SQL Editor
create table trips(id text primary key, owner uuid not null default auth.uid(), json text not null, upd bigint not null);
create table trip_members(trip_id text references trips(id) on delete cascade, email text not null, role text not null check (role in ('editor','viewer')), primary key(trip_id,email));
create table push_subs(endpoint text primary key, user_id uuid not null default auth.uid(), sub jsonb not null);
create function is_owner(tid text) returns boolean language sql security definer set search_path=public as $$ select exists(select 1 from trips where id=tid and owner=auth.uid()) $$;
alter table trips enable row level security; alter table trip_members enable row level security; alter table push_subs enable row level security;
create policy trips_select on trips for select using (owner=auth.uid() or exists(select 1 from trip_members m where m.trip_id=id and lower(m.email)=lower(auth.jwt()->>'email')));
create policy trips_insert on trips for insert with check (owner=auth.uid());
create policy trips_update on trips for update using (owner=auth.uid() or exists(select 1 from trip_members m where m.trip_id=id and m.role='editor' and lower(m.email)=lower(auth.jwt()->>'email')));
create policy trips_delete on trips for delete using (owner=auth.uid());
create policy tm_select on trip_members for select using (is_owner(trip_id) or lower(email)=lower(auth.jwt()->>'email'));
create policy tm_write on trip_members for all using (is_owner(trip_id)) with check (is_owner(trip_id));
create policy ps_all on push_subs for all using (user_id=auth.uid()) with check (user_id=auth.uid());
alter publication supabase_realtime add table trips;
