-- Runtime tables are private to the server. No database URL is sent to browsers.
create schema if not exists cms;
revoke all on schema cms from public;
create table if not exists cms.accounts(
 id uuid primary key, email text not null, password_hash text not null,
 created_at timestamptz not null default now()
);
create unique index if not exists cms_account_email on cms.accounts(lower(email));
create table if not exists cms.cms_profiles(
 id uuid primary key references cms.accounts(id), display_name text not null check(length(display_name) between 1 and 120),
 role text not null check(role in ('admin','teacher')), active boolean not null default true,
 created_at timestamptz not null default now()
);
create table if not exists cms.cms_posts(
 id uuid primary key default gen_random_uuid(), author_id uuid not null references cms.accounts(id),
 author_name text not null, title text not null check(length(title) between 1 and 180),
 slug text not null unique check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), summary text not null default '',
 body text not null default '', cover_path text, cover_alt text not null default '',
 status text not null default 'draft' check(status in ('draft','published')), published_at timestamptz,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 check(length(summary)<=360 and length(body)<=60000),
 check(status<>'published' or published_at is not null)
);
create index if not exists cms_posts_public_date on cms.cms_posts(published_at desc,id desc) where status='published';
create index if not exists cms_posts_author_date on cms.cms_posts(author_id,updated_at desc,id desc);
create table if not exists cms.media_objects(
 storage_path text primary key, owner_id uuid not null references cms.accounts(id),
 mime_type text not null check(mime_type in ('image/jpeg','image/png','image/webp')),
 bytes bytea not null check(octet_length(bytes) between 1 and 5242880), created_at timestamptz not null default now()
);
create table if not exists cms.cms_assets(
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references cms.accounts(id),
 scope text not null default 'post' check(scope in ('post','site')), storage_path text not null unique references cms.media_objects(storage_path),
 mime_type text not null check(mime_type in ('image/jpeg','image/png','image/webp')),
 size_bytes integer not null check(size_bytes between 1 and 5242880), created_at timestamptz not null default now()
);
create table if not exists cms.cms_post_assets(
 post_id uuid not null references cms.cms_posts(id) on delete cascade,
 asset_id uuid not null references cms.cms_assets(id) on delete cascade, primary key(post_id,asset_id)
);
create index if not exists cms_post_assets_by_asset on cms.cms_post_assets(asset_id);
create table if not exists cms.cms_content_documents(
 id text primary key check(id in ('draft','published')),content jsonb not null,revision integer not null default 1,
 updated_at timestamptz not null default now(),updated_by uuid references cms.accounts(id)
);
create table if not exists cms.cms_site_assets(asset_id uuid primary key references cms.cms_assets(id) on delete cascade);
create table if not exists cms.sessions(
 id uuid primary key default gen_random_uuid(),account_id uuid not null references cms.accounts(id) on delete cascade,
 access_hash text not null unique,refresh_hash text not null unique,
 expires_at timestamptz not null,refresh_expires_at timestamptz not null,created_at timestamptz not null default now()
);
create index if not exists cms_sessions_account on cms.sessions(account_id);
create table if not exists cms.login_limits(key_hash text primary key, attempts integer not null, reset_at timestamptz not null);
revoke all on all tables in schema cms from public;
