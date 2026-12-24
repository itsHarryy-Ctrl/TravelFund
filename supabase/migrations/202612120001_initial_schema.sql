-- TravelFund initial schema. Run in Supabase SQL editor or with Supabase CLI.
create extension if not exists pgcrypto;
create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 full_name text not null default '', avatar_url text,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.vacation_plans (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 vacation_name text not null check (char_length(vacation_name) between 1 and 80),
 destination text not null check (char_length(destination) between 1 and 100),
 departure_date date not null, return_date date not null,
 total_people integer not null default 1 check (total_people between 1 and 30),
 transportation_cost bigint not null default 0 check (transportation_cost >= 0),
 accommodation_cost bigint not null default 0 check (accommodation_cost >= 0),
 food_cost bigint not null default 0 check (food_cost >= 0),
 activity_cost bigint not null default 0 check (activity_cost >= 0),
 additional_cost bigint not null default 0 check (additional_cost >= 0),
 emergency_fund bigint not null default 0 check (emergency_fund >= 0),
 target_amount bigint not null check (target_amount >= 0),
 current_amount bigint not null default 0 check (current_amount >= 0),
 status text not null default 'active' check (status in ('active','completed')),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 constraint vacation_dates_valid check (return_date >= departure_date)
);
create table if not exists public.savings_transactions (
 id uuid primary key default gen_random_uuid(), vacation_plan_id uuid not null references public.vacation_plans(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 transaction_type text not null check (transaction_type in ('deposit','withdrawal')),
 amount bigint not null check (amount > 0), transaction_date date not null default current_date,
 notes text check (notes is null or char_length(notes) <= 200), created_at timestamptz not null default now()
);
create index if not exists vacation_plans_user_status_idx on public.vacation_plans(user_id,status);
create index if not exists vacation_plans_departure_idx on public.vacation_plans(user_id,departure_date);
create index if not exists savings_transactions_user_date_idx on public.savings_transactions(user_id,transaction_date desc);
create index if not exists savings_transactions_plan_date_idx on public.savings_transactions(vacation_plan_id,transaction_date desc);
create table if not exists public.savings_preferences (
 id uuid primary key default gen_random_uuid(), user_id uuid not null unique references auth.users(id) on delete cascade,
 default_saving_frequency text not null default 'weekly' check (default_saving_frequency in ('daily','weekly','monthly')),
 preferred_saving_amount bigint not null default 0 check (preferred_saving_amount >= 0),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at before update on public.profiles for each row execute function public.touch_updated_at();
drop trigger if exists vacation_plans_touch_updated_at on public.vacation_plans;
create trigger vacation_plans_touch_updated_at before update on public.vacation_plans for each row execute function public.touch_updated_at();
drop trigger if exists savings_preferences_touch_updated_at on public.savings_preferences;
create trigger savings_preferences_touch_updated_at before update on public.savings_preferences for each row execute function public.touch_updated_at();

-- Keep current_amount in sync with the transaction ledger.
create or replace function public.recompute_vacation_balance() returns trigger
language plpgsql security definer set search_path = public as $$
declare plan_id uuid; owner_id uuid; new_balance bigint;
begin
 plan_id := coalesce(new.vacation_plan_id, old.vacation_plan_id);
 select user_id into owner_id from public.vacation_plans where id = plan_id for update;
 if owner_id is null then return coalesce(new, old); end if;
 select coalesce(sum(case transaction_type when 'deposit' then amount else -amount end), 0)
 into new_balance from public.savings_transactions where vacation_plan_id = plan_id;
 if new_balance < 0 then raise exception 'Withdrawal exceeds available savings balance'; end if;
 update public.vacation_plans set current_amount = new_balance where id = plan_id;
 return coalesce(new, old);
end $$;
drop trigger if exists savings_transactions_recompute_balance on public.savings_transactions;
create trigger savings_transactions_recompute_balance after insert or delete on public.savings_transactions for each row execute function public.recompute_vacation_balance();

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
 insert into public.profiles(id, full_name) values (new.id, coalesce(new.raw_user_meta_data->>'full_name','')) on conflict (id) do nothing;
 insert into public.savings_preferences(user_id) values (new.id) on conflict (user_id) do nothing;
 return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.vacation_plans enable row level security;
alter table public.savings_transactions enable row level security;
alter table public.savings_preferences enable row level security;
drop policy if exists "Users read own profile" on public.profiles;
drop policy if exists "Users insert own profile" on public.profiles;
drop policy if exists "Users update own profile" on public.profiles;
drop policy if exists "Users manage own plans" on public.vacation_plans;
drop policy if exists "Users read own transactions" on public.savings_transactions;
drop policy if exists "Users insert own transactions" on public.savings_transactions;
drop policy if exists "Users delete own transactions" on public.savings_transactions;
drop policy if exists "Users manage own preferences" on public.savings_preferences;
create policy "Users read own profile" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "Users insert own profile" on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy "Users update own profile" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "Users manage own plans" on public.vacation_plans for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Users read own transactions" on public.savings_transactions for select to authenticated using (user_id = (select auth.uid()));
create policy "Users insert own transactions" on public.savings_transactions for insert to authenticated with check (user_id = (select auth.uid()) and exists (select 1 from public.vacation_plans p where p.id = vacation_plan_id and p.user_id = (select auth.uid())));
create policy "Users delete own transactions" on public.savings_transactions for delete to authenticated using (user_id = (select auth.uid()));
create policy "Users manage own preferences" on public.savings_preferences for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- The ledger trigger is the only writer of current_amount. Keep clients from setting a false balance.
revoke insert, update on public.vacation_plans from authenticated;
grant insert (user_id, vacation_name, destination, departure_date, return_date, total_people,
 transportation_cost, accommodation_cost, food_cost, activity_cost, additional_cost, emergency_fund,
 target_amount, status) on public.vacation_plans to authenticated;
grant update (vacation_name, destination, departure_date, return_date, total_people,
 transportation_cost, accommodation_cost, food_cost, activity_cost, additional_cost, emergency_fund,
 target_amount, status) on public.vacation_plans to authenticated;
revoke update on public.savings_transactions from authenticated;
