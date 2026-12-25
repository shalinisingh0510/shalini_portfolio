-- Apply as the project database owner after schema.sql and blog-extend.sql.
-- Inspect existing grants/policies first. Public site users never act as editors.
begin;
create table if not exists public.blog_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null check(length(trim(email)) between 3 and 160),
  created_at timestamptz not null default now()
);


alter function public.set_updated_at() set search_path = '';
drop policy if exists "Authenticated can read subscribers" on public.blog_subscribers;
drop policy if exists "Public can insert subscribers" on public.blog_subscribers;
drop policy if exists "Allow public insert contact messages" on public.contact_messages;
drop policy if exists portfolio_contact on public.contact_messages;
create policy portfolio_contact on public.contact_messages for insert to anon,authenticated
  with check (length(trim(name)) between 2 and 120 and length(trim(message)) between 10 and 5000
    and length(email)<=160 and position('@' in email)>1 and status='new');
alter table public.blog_likes add column if not exists owner_token uuid;
-- Clear browser table and column grants, including default privileges.
do $$
declare rel text; cols text;
begin
  foreach rel in array array['contact_messages','blog_subscribers','blog_posts','blog_categories',
    'blog_post_tags','blog_tags','blog_comments','blog_likes'] loop
    execute format('alter table public.%I enable row level security',rel);
    execute format('revoke all on public.%I from public, anon, authenticated',rel);
    select string_agg(quote_ident(column_name),',') into cols from information_schema.columns
      where table_schema='public' and table_name=rel;
    execute format('revoke all (%s) on public.%I from public, anon, authenticated',cols,rel);
  end loop;
end $$;

drop policy if exists "Authenticated can manage categories" on public.blog_categories;
drop policy if exists "Authenticated can manage posts" on public.blog_posts;
drop policy if exists "Authenticated can manage tags" on public.blog_tags;
drop policy if exists "Authenticated can manage post tags" on public.blog_post_tags;
drop policy if exists "Allow authenticated read contact messages" on public.contact_messages;
drop policy if exists "Allow authenticated update contact messages" on public.contact_messages;
drop policy if exists "Public can delete own likes" on public.blog_likes;
drop policy if exists "Public can insert likes" on public.blog_likes;
drop policy if exists "Public can read likes" on public.blog_likes;
drop policy if exists "Public can insert comments" on public.blog_comments;
drop policy if exists "Public can read comments" on public.blog_comments;
drop policy if exists "Public can read post tags" on public.blog_post_tags;

grant select on public.blog_categories, public.blog_tags, public.blog_post_tags to anon,authenticated;
grant select(id,slug,title,excerpt,content,published_at,category_id,is_published)
  on public.blog_posts to anon,authenticated;
grant insert(name,email,message) on public.contact_messages to anon,authenticated;
grant insert(email) on public.blog_subscribers to anon,authenticated;
grant select(id,post_id) on public.blog_likes to anon,authenticated;
grant select(id,post_id,commenter_name,comment_text,created_at),
      insert(post_id,commenter_name,comment_text) on public.blog_comments to anon,authenticated;

drop policy if exists portfolio_published on public.blog_posts;
create policy portfolio_published on public.blog_posts as restrictive for select
  to anon,authenticated using(is_published);
drop policy if exists portfolio_signup on public.blog_subscribers;
create policy portfolio_signup on public.blog_subscribers for insert
  to anon,authenticated with check (length(trim(email)) between 3 and 160 and position('@' in email)>1);

do $$
declare rel text;
begin
  foreach rel in array array['blog_likes','blog_comments','blog_post_tags'] loop
    execute format('drop policy if exists portfolio_read on public.%I',rel);
    execute format('drop policy if exists portfolio_published on public.%I',rel);
    execute format('create policy portfolio_read on public.%I for select to anon,authenticated using (true)',rel);
    execute format('create policy portfolio_published on public.%I as restrictive for all to anon,authenticated using (exists (select 1 from public.blog_posts p where p.id=post_id and p.is_published))',rel);
  end loop;
end $$;
drop policy if exists portfolio_comment on public.blog_comments;
create policy portfolio_comment on public.blog_comments for insert to anon,authenticated
  with check (length(trim(commenter_name)) between 2 and 100 and length(trim(comment_text)) between 2 and 2000);

-- Anonymous likes are capabilities scoped to one post. The private token is
-- never selected by clients. Historical likes have no token and are read-only.
create schema if not exists portfolio_private;
revoke all on schema portfolio_private from public,anon,authenticated;
grant usage on schema portfolio_private to anon,authenticated;
create or replace function portfolio_private.set_like(p_post uuid,p_token uuid,p_liked boolean)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if p_token is null or p_liked is null or not exists
    (select 1 from public.blog_posts where id=p_post and is_published) then
    raise exception 'Invalid like request' using errcode='22023';
  end if;
  if p_liked then
    insert into public.blog_likes(post_id,fingerprint,owner_token)
    values(p_post,'v2:'||p_token::text,p_token) on conflict(post_id,fingerprint) do nothing;
  else
    delete from public.blog_likes where post_id=p_post and owner_token=p_token
      and fingerprint='v2:'||p_token::text;
  end if;
  return found;
end $$;
revoke all on function portfolio_private.set_like(uuid,uuid,boolean) from public;
grant execute on function portfolio_private.set_like(uuid,uuid,boolean) to anon,authenticated;
create or replace function public.portfolio_like(p_post uuid,p_token uuid,p_liked boolean)
returns boolean language sql security invoker set search_path = '' as $$
 select portfolio_private.set_like(p_post,p_token,p_liked)
$$;
revoke all on function public.portfolio_like(uuid,uuid,boolean) from public;
grant execute on function public.portfolio_like(uuid,uuid,boolean) to anon,authenticated;
notify pgrst, 'reload schema';
commit;
