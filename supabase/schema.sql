create table profiles (
  id uuid primary key references auth.users(id),
  email text,
  full_name text,
  avatar_url text,
  plan text default 'free',
  stripe_customer_id text,
  stripe_subscription_id text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table restaurants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  name text not null,
  address text,
  timezone text default 'America/New_York',
  created_at timestamptz default now()
);

create table stations (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid references restaurants(id) on delete cascade,
  name text not null,
  type text not null check (type in ('cold', 'hot', 'frozen', 'receiving')),
  target_min numeric not null,
  target_max numeric not null,
  check_frequency_hours numeric default 2,
  active boolean default true,
  created_at timestamptz default now()
);

create table staff_tokens (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid references restaurants(id) on delete cascade,
  token uuid default gen_random_uuid() unique,
  label text not null,
  active boolean default true,
  created_at timestamptz default now()
);

create table temp_logs (
  id uuid primary key default gen_random_uuid(),
  station_id uuid references stations(id) on delete cascade,
  restaurant_id uuid references restaurants(id) on delete cascade,
  temperature numeric not null,
  in_range boolean not null,
  recorded_by text not null,
  staff_token_id uuid references staff_tokens(id),
  corrective_action_type text check (corrective_action_type in ('discarded','reheated','moved','equipment_serviced','cooled_down','other')),
  corrective_action_notes text,
  recorded_at timestamptz default now()
);

alter table profiles enable row level security;
alter table restaurants enable row level security;
alter table stations enable row level security;
alter table staff_tokens enable row level security;
alter table temp_logs enable row level security;

create policy "Users see own profile" on profiles for all using (id = auth.uid());
create policy "Users manage own restaurants" on restaurants for all using (user_id = auth.uid());
create policy "Users manage own stations" on stations for all using (restaurant_id in (select id from restaurants where user_id = auth.uid()));
create policy "Users manage own tokens" on staff_tokens for all using (restaurant_id in (select id from restaurants where user_id = auth.uid()));
create policy "Users see own logs" on temp_logs for all using (restaurant_id in (select id from restaurants where user_id = auth.uid()));

-- Public access policies for staff logging (token-based)
create policy "Public log insert via token" on temp_logs for insert with check (
  staff_token_id in (select id from staff_tokens where active = true)
);
create policy "Public read stations via token" on stations for select using (
  restaurant_id in (select restaurant_id from staff_tokens where active = true)
);
create policy "Public read logs via token" on temp_logs for select using (
  restaurant_id in (select restaurant_id from staff_tokens where active = true)
);
