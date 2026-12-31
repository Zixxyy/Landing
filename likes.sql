-- Run once in the Supabase SQL Editor.
begin;
create table if not exists public.portfolio_likes (
  project text not null check (length(project) between 1 and 200),
  visitor uuid not null,
  primary key (project, visitor)
);
alter table public.portfolio_likes enable row level security;
revoke all on public.portfolio_likes from public, anon, authenticated;

-- Only return totals and the current browser's own selection.
create or replace function public.portfolio_counts(browser_id uuid)
returns table (project text, total bigint, liked boolean)
language sql stable security definer set search_path = ''
as $$
  select project, count(*), bool_or(visitor = browser_id)
  from public.portfolio_likes group by project;
$$;

create or replace function public.portfolio_like(browser_id uuid, title text, enabled boolean)
returns bigint language plpgsql security definer set search_path = ''
as $$
begin
  if enabled then
    insert into public.portfolio_likes values (title, browser_id) on conflict do nothing;
  else
    delete from public.portfolio_likes where project = title and visitor = browser_id;
  end if;
  return (select count(*) from public.portfolio_likes where project = title);
end;
$$;

revoke all on function public.portfolio_counts(uuid), public.portfolio_like(uuid,text,boolean) from public;
grant execute on function public.portfolio_counts(uuid), public.portfolio_like(uuid,text,boolean) to anon;
-- One visitor per browser profile, even after a reload.
create table if not exists public.portfolio_visitors (
  visitor uuid primary key
);
alter table public.portfolio_visitors enable row level security;
revoke all on public.portfolio_visitors from public, anon, authenticated;

create or replace function public.portfolio_visit(browser_id uuid)
returns bigint language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.portfolio_visitors (visitor) values (browser_id)
    on conflict do nothing;
  return (select count(*) from public.portfolio_visitors);
end;
$$;

revoke all on function public.portfolio_visit(uuid) from public;
grant execute on function public.portfolio_visit(uuid) to anon;
commit;
