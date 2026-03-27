-- Deadpool Schema
-- Run this in your Supabase SQL editor

-- Enable UUID generation
create extension if not exists "uuid-ossp";

-- ============================================================
-- PROFILES (extends auth.users)
-- ============================================================
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  display_name text,
  points integer not null default 500,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, display_name, points)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)), 500);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- WEEKS
-- ============================================================
create table public.weeks (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  description text,
  start_date date not null default current_date,
  end_date date not null default (current_date + interval '7 days')::date,
  status text not null default 'active' check (status in ('active', 'settled', 'cancelled')),
  winning_narrative_id uuid,
  created_at timestamptz not null default now()
);

-- ============================================================
-- NARRATIVES (belong to a week)
-- ============================================================
create table public.narratives (
  id uuid primary key default uuid_generate_v4(),
  week_id uuid not null references public.weeks(id) on delete cascade,
  name text not null,
  tag text not null,
  description text,
  color text not null default '#8b5cf6',
  total_staked integer not null default 0,
  is_winner boolean not null default false,
  created_at timestamptz not null default now()
);

-- Add FK for winning narrative
alter table public.weeks
  add constraint fk_winning_narrative
  foreign key (winning_narrative_id) references public.narratives(id);

-- ============================================================
-- STAKES (user bets on a narrative)
-- ============================================================
create table public.stakes (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  narrative_id uuid not null references public.narratives(id) on delete cascade,
  week_id uuid not null references public.weeks(id) on delete cascade,
  amount integer not null check (amount > 0),
  payout integer not null default 0,
  created_at timestamptz not null default now()
);

-- Prevent duplicate stakes on same narrative
create unique index idx_stakes_user_narrative on public.stakes(user_id, narrative_id);

-- ============================================================
-- HELPER FUNCTIONS
-- ============================================================

-- Place a stake (atomic: deducts points + creates stake + updates narrative total)
create or replace function public.place_stake(
  p_user_id uuid,
  p_narrative_id uuid,
  p_amount integer
) returns json as $$
declare
  v_week_id uuid;
  v_week_status text;
  v_user_points integer;
  v_existing_stake uuid;
begin
  -- Get the narrative's week and check it's active
  select n.week_id, w.status into v_week_id, v_week_status
  from public.narratives n
  join public.weeks w on w.id = n.week_id
  where n.id = p_narrative_id;

  if v_week_status != 'active' then
    return json_build_object('error', 'This week is no longer active');
  end if;

  -- Check user has enough points
  select points into v_user_points from public.profiles where id = p_user_id;
  if v_user_points < p_amount then
    return json_build_object('error', 'Not enough points. You have ' || v_user_points);
  end if;

  -- Check if user already staked on this narrative
  select id into v_existing_stake from public.stakes
  where user_id = p_user_id and narrative_id = p_narrative_id;

  if v_existing_stake is not null then
    -- Update existing stake
    update public.stakes set amount = amount + p_amount where id = v_existing_stake;
  else
    -- Create new stake
    insert into public.stakes (user_id, narrative_id, week_id, amount)
    values (p_user_id, p_narrative_id, v_week_id, p_amount);
  end if;

  -- Deduct points
  update public.profiles set points = points - p_amount where id = p_user_id;

  -- Update narrative total
  update public.narratives set total_staked = total_staked + p_amount where id = p_narrative_id;

  return json_build_object('success', true, 'remaining_points', v_user_points - p_amount);
end;
$$ language plpgsql security definer;

-- Settle a week (admin only — sets winner, distributes payouts)
create or replace function public.settle_week(
  p_week_id uuid,
  p_winning_narrative_id uuid
) returns json as $$
declare
  v_total_pool integer;
  v_winning_pool integer;
  v_losing_pool integer;
  r record;
begin
  -- Mark the winning narrative
  update public.narratives set is_winner = true
  where id = p_winning_narrative_id and week_id = p_week_id;

  -- Get pool totals
  select coalesce(sum(total_staked), 0) into v_total_pool
  from public.narratives where week_id = p_week_id;

  select coalesce(total_staked, 0) into v_winning_pool
  from public.narratives where id = p_winning_narrative_id;

  v_losing_pool := v_total_pool - v_winning_pool;

  -- Distribute payouts to winners proportionally
  if v_winning_pool > 0 then
    for r in
      select s.id, s.user_id, s.amount
      from public.stakes s
      where s.narrative_id = p_winning_narrative_id
    loop
      declare
        v_payout integer;
      begin
        -- Winner gets their stake back + proportional share of losing pools
        v_payout := r.amount + (r.amount::float / v_winning_pool * v_losing_pool)::integer;

        update public.stakes set payout = v_payout where id = r.id;
        update public.profiles set points = points + v_payout where id = r.user_id;
      end;
    end loop;
  end if;

  -- Mark week as settled
  update public.weeks
  set status = 'settled', winning_narrative_id = p_winning_narrative_id
  where id = p_week_id;

  return json_build_object(
    'success', true,
    'total_pool', v_total_pool,
    'winning_pool', v_winning_pool,
    'losing_pool', v_losing_pool
  );
end;
$$ language plpgsql security definer;

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table public.profiles enable row level security;
alter table public.weeks enable row level security;
alter table public.narratives enable row level security;
alter table public.stakes enable row level security;

-- Profiles: users can read all, update own
create policy "Profiles are viewable by everyone" on public.profiles for select using (true);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- Weeks: everyone can read, admins can insert/update
create policy "Weeks are viewable by everyone" on public.weeks for select using (true);
create policy "Admins can create weeks" on public.weeks for insert
  with check (exists (select 1 from public.profiles where id = auth.uid() and is_admin = true));
create policy "Admins can update weeks" on public.weeks for update
  using (exists (select 1 from public.profiles where id = auth.uid() and is_admin = true));

-- Narratives: everyone can read, admins can insert/update
create policy "Narratives are viewable by everyone" on public.narratives for select using (true);
create policy "Admins can create narratives" on public.narratives for insert
  with check (exists (select 1 from public.profiles where id = auth.uid() and is_admin = true));
create policy "Admins can update narratives" on public.narratives for update
  using (exists (select 1 from public.profiles where id = auth.uid() and is_admin = true));

-- Stakes: users can read all, insert own
create policy "Stakes are viewable by everyone" on public.stakes for select using (true);
create policy "Users can create own stakes" on public.stakes for insert
  with check (auth.uid() = user_id);
create policy "Stakes can be updated by system" on public.stakes for update using (true);

-- ============================================================
-- INDEXES
-- ============================================================
create index idx_narratives_week on public.narratives(week_id);
create index idx_stakes_week on public.stakes(week_id);
create index idx_stakes_user on public.stakes(user_id);
create index idx_stakes_narrative on public.stakes(narrative_id);

-- ============================================================
-- Make first user admin (run manually after first signup)
-- ============================================================
-- update public.profiles set is_admin = true where id = '<your-user-id>';
