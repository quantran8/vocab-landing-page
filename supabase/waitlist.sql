-- Waitlist for the landing page, on its own Supabase project. Run once in the SQL editor; see README.md "Waitlist".

create table if not exists public.waitlist_signups (
  email      text primary key,
  locale     text,
  utm        jsonb not null default '{}'::jsonb,
  referrer   text,
  ip_hash    text,
  created_at timestamptz not null default now()
);
create index if not exists waitlist_signups_ip_recent on public.waitlist_signups (ip_hash, created_at);

-- RLS on with no policy: the anon key can neither read nor write the table, only call join_waitlist.
alter table public.waitlist_signups enable row level security;
revoke all on public.waitlist_signups from anon, authenticated;

create or replace function public.join_waitlist(
  p_email text, p_locale text default null, p_utm jsonb default null,
  p_referrer text default null, p_website text default null
) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_ip    text := trim(split_part(coalesce(current_setting('request.headers', true)::json ->> 'x-forwarded-for', ''), ',', 1));
  v_hash  text := case when v_ip = '' then null else encode(sha256(convert_to(v_ip, 'UTF8')), 'hex') end;
begin
  if coalesce(p_website, '') <> '' then return; end if;

  if length(v_email) > 254 or v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise sqlstate 'PT400' using message = 'invalid';
  end if;

  -- PTxxx sets the HTTP status PostgREST answers with.
  if v_hash is not null and (select count(*) from waitlist_signups
      where ip_hash = v_hash and created_at > now() - interval '10 minutes') >= 5 then
    raise sqlstate 'PT429' using message = 'rate';
  end if;

  insert into waitlist_signups (email, locale, utm, referrer, ip_hash)
  values (
    v_email,
    left(p_locale, 10),
    case when jsonb_typeof(p_utm) = 'object' then p_utm else '{}'::jsonb end,
    left(p_referrer, 255),
    v_hash
  )
  on conflict (email) do nothing;
end $$;

revoke all on function public.join_waitlist(text, text, jsonb, text, text) from public;
grant execute on function public.join_waitlist(text, text, jsonb, text, text) to anon;
