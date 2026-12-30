begin;

create table public.ai_providers (
  name text primary key,
  address text not null,
  model text not null,
  secret text not null,
  hint text not null,
  active boolean not null default false
);

alter table public.ai_providers enable row level security;

revoke all privileges on table public.ai_providers
  from public, anon, authenticated;

grant select, insert, update, delete on table public.ai_providers
  to service_role;

commit;
