begin;
create table if not exists cms.museum_entries (
  id uuid primary key,
  category text not null,
  display_name text not null check (char_length(display_name) between 1 and 40),
  title text not null check (char_length(title) between 1 and 100),
  body text not null check (char_length(body) between 10 and 2000),
  image bytea check (octet_length(image) <= 2097152),
  image_type text check (image_type in ('image/jpeg','image/png','image/webp')),
  video_url text,
  status text not null default 'pending' check (status in ('pending','published','archived')),
  created_at timestamptz not null default now(),
  published_at timestamptz,
  reviewed_by uuid references cms.cms_profiles(id),
  check ((image is null) = (image_type is null))
);
create index if not exists museum_entries_status_created on cms.museum_entries(status, created_at desc);
create table if not exists cms.museum_rate (
  day date not null,
  key text not null,
  total integer not null,
  primary key(day,key)
);
create table if not exists cms.museum_views (
  day date primary key,
  total bigint not null check(total >= 0)
);
commit;
