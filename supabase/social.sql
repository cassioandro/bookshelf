-- Bookorbis social layer (v1.26.0): public profiles, follows, posts, likes, comments.
-- Additive only: creates five new tables; bookorbis_state is not touched.
-- Accounts are public: every signed-in user can read profiles, follows, posts, likes and comments.
-- Each user writes only their own rows (Row Level Security). Private notes never reach these tables:
-- the app inserts a post only when the user taps "Share to feed" (or turns on auto-share for finished books).

create table public.profiles(
  id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_.]{3,20}$'),
  name text not null default '' check (char_length(name) <= 60),
  bio text not null default '' check (char_length(bio) <= 160),
  avatar text not null default '' check (char_length(avatar) <= 40000 and (avatar = '' or avatar like 'data:image/jpeg;base64,%')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.follows(
  follower uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  followee uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower, followee),
  check (follower <> followee)
);
create index follows_followee_idx on public.follows(followee);
create table public.posts(
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('note','quote','finished','added','rating')),
  book_title text not null default '' check (char_length(book_title) <= 200),
  book_author text not null default '' check (char_length(book_author) <= 160),
  book_cover text not null default '' check (book_cover = '' or book_cover ~ '^https://(covers\.openlibrary\.org|books\.google\.com|books\.googleusercontent\.com)/' and char_length(book_cover) <= 600),
  book_color text not null default '' check (book_color = '' or book_color ~ '^#[0-9a-fA-F]{6}$'),
  text text not null default '' check (char_length(text) <= 2000),
  page int check (page is null or page between 1 and 99999),
  rating smallint check (rating is null or rating between 1 and 5),
  created_at timestamptz not null default now()
);
create index posts_user_created_idx on public.posts(user_id, created_at desc);
create table public.likes(
  post_id bigint not null references public.posts(id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
create index likes_user_idx on public.likes(user_id);
create table public.comments(
  id bigint generated always as identity primary key,
  post_id bigint not null references public.posts(id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  text text not null check (char_length(btrim(text)) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index comments_post_idx on public.comments(post_id, created_at);
create index comments_user_idx on public.comments(user_id);

alter table public.profiles enable row level security;
alter table public.follows enable row level security;
alter table public.posts enable row level security;
alter table public.likes enable row level security;
alter table public.comments enable row level security;

create policy "profiles read" on public.profiles for select to authenticated using (true);
create policy "profiles insert own" on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy "profiles update own" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "follows read" on public.follows for select to authenticated using (true);
create policy "follows insert own" on public.follows for insert to authenticated with check (follower = (select auth.uid()));
create policy "follows delete own" on public.follows for delete to authenticated using (follower = (select auth.uid()));

create policy "posts read" on public.posts for select to authenticated using (true);
create policy "posts insert own" on public.posts for insert to authenticated with check (user_id = (select auth.uid()));
create policy "posts delete own" on public.posts for delete to authenticated using (user_id = (select auth.uid()));

create policy "likes read" on public.likes for select to authenticated using (true);
create policy "likes insert own" on public.likes for insert to authenticated with check (user_id = (select auth.uid()));
create policy "likes delete own" on public.likes for delete to authenticated using (user_id = (select auth.uid()));

create policy "comments read" on public.comments for select to authenticated using (true);
create policy "comments insert own" on public.comments for insert to authenticated with check (user_id = (select auth.uid()));
create policy "comments delete own or post owner" on public.comments for delete to authenticated
  using (user_id = (select auth.uid()) or exists (select 1 from public.posts p where p.id = post_id and p.user_id = (select auth.uid())));

revoke all on public.profiles, public.follows, public.posts, public.likes, public.comments from anon;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, delete on public.follows, public.posts, public.likes, public.comments to authenticated;

create or replace function public.touch_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;
create trigger profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();

-- new posts, likes and comments arrive live
alter publication supabase_realtime add table public.posts, public.likes, public.comments;
