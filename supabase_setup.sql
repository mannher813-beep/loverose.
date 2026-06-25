-- ========================================================
-- LoveRose Database Schema & Initialization
-- Copy and paste this script into your Supabase SQL Editor
-- ========================================================

-- Enable necessary extensions
create extension if not exists "uuid-ossp";

-- 1. PROFILES TABLE
create table if not exists public.profiles (
    uid text primary key,
    email text unique not null,
    name text not null,
    age integer not null,
    location text not null,
    bio text,
    avatar_url text,
    role text default 'user',
    relationship_intents text[] default '{}'::text[],
    gender text not null,
    looking_for text not null,
    verified boolean default false,
    occupation text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on profiles
alter table public.profiles enable row level security;

-- Policies for profiles
create policy "Allow public read of profiles" on public.profiles 
    for select using (true);

create policy "Allow users to insert their own profile" on public.profiles 
    for insert with check (true);

create policy "Allow users to update their own profile" on public.profiles 
    for update using (true);


-- 2. LIKES TABLE
create table if not exists public.likes (
    id uuid primary key default uuid_generate_v4(),
    from_uid text not null references public.profiles(uid) on delete cascade,
    to_uid text not null references public.profiles(uid) on delete cascade,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    unique(from_uid, to_uid)
);

alter table public.likes enable row level security;

create policy "Allow public select on likes" on public.likes for select using (true);
create policy "Allow public insert on likes" on public.likes for insert with check (true);


-- 3. MATCHES TABLE
create table if not exists public.matches (
    id text primary key,
    users text[] not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.matches enable row level security;

create policy "Allow public select on matches" on public.matches for select using (true);
create policy "Allow public insert on matches" on public.matches for insert with check (true);


-- 4. MESSAGES TABLE
create table if not exists public.messages (
    id text primary key,
    match_id text not null references public.matches(id) on delete cascade,
    sender_id text not null references public.profiles(uid) on delete cascade,
    contenu text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    is_read boolean default false,
    word_count integer not null,
    is_free boolean default true
);

alter table public.messages enable row level security;

create policy "Allow public select on messages" on public.messages for select using (true);
create policy "Allow public insert on messages" on public.messages for insert with check (true);


-- 5. NOTIFICATIONS TABLE
create table if not exists public.notifications (
    id text primary key default 'notif_' || md5(random()::text),
    user_id text not null references public.profiles(uid) on delete cascade,
    sender_id text references public.profiles(uid) on delete cascade,
    sender_name text,
    sender_avatar text,
    type text not null, -- 'match', 'message', 'credit', 'system'
    lu boolean default false,
    content text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.notifications enable row level security;

create policy "Allow public access to notifications" on public.notifications for select using (true);
create policy "Allow update of notifications" on public.notifications for update using (true);
create policy "Allow insert of notifications" on public.notifications for insert with check (true);


-- 6. USER CREDITS TABLE
create table if not exists public.user_credits (
    user_id text primary key references public.profiles(uid) on delete cascade,
    balance integer default 5 not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.user_credits enable row level security;

create policy "Allow public access to user_credits" on public.user_credits for select using (true);
create policy "Allow public insert to user_credits" on public.user_credits for insert with check (true);
create policy "Allow public update to user_credits" on public.user_credits for update using (true);


-- 7. CREDIT TRANSACTIONS TABLE
create table if not exists public.credit_transactions (
    id text primary key default 'tx_' || md5(random()::text),
    user_id text not null references public.profiles(uid) on delete cascade,
    amount integer not null,
    type text not null, -- 'purchase', 'spend'
    description text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.credit_transactions enable row level security;

create policy "Allow public access to credit_transactions" on public.credit_transactions for select using (true);
create policy "Allow public insert to credit_transactions" on public.credit_transactions for insert with check (true);


-- 8. PAYMENTS TABLE
create table if not exists public.payments (
    id text primary key default 'pay_' || md5(random()::text),
    user_id text not null references public.profiles(uid) on delete cascade,
    montant numeric not null,
    currency text default 'FCFA',
    statut text not null, -- 'success', 'pending', 'failed'
    pack_name text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.payments enable row level security;

create policy "Allow public access to payments" on public.payments for select using (true);
create policy "Allow public insert to payments" on public.payments for insert with check (true);


-- 9. VERIFICATION REQUESTS TABLE
create table if not exists public.verification_requests (
    id text primary key default 'req_' || md5(random()::text),
    user_id text not null references public.profiles(uid) on delete cascade,
    documents text[] not null,
    statut text default 'pending' not null, -- 'pending', 'approved', 'rejected'
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.verification_requests enable row level security;

create policy "Allow public access to verification_requests" on public.verification_requests for select using (true);
create policy "Allow public insert to verification_requests" on public.verification_requests for insert with check (true);


-- 10. REPORTS TABLE
create table if not exists public.reports (
    id text primary key default 'rep_' || md5(random()::text),
    reporter_id text not null references public.profiles(uid) on delete cascade,
    reported_id text not null references public.profiles(uid) on delete cascade,
    motif text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.reports enable row level security;

create policy "Allow public access to reports" on public.reports for select using (true);
create policy "Allow public insert to reports" on public.reports for insert with check (true);


-- 11. SUBSCRIPTIONS TABLE
create table if not exists public.subscriptions (
    id text primary key default 'sub_' || md5(random()::text),
    user_id text not null references public.profiles(uid) on delete cascade,
    type_abonnement text default 'Free' not null, -- 'Free', 'Premium', 'VIP'
    start_date timestamp with time zone default timezone('utc'::text, now()) not null,
    end_date timestamp with time zone not null
);

alter table public.subscriptions enable row level security;

create policy "Allow public access to subscriptions" on public.subscriptions for select using (true);
create policy "Allow public insert to subscriptions" on public.subscriptions for insert with check (true);
create policy "Allow public update to subscriptions" on public.subscriptions for update using (true);


-- ========================================================
-- RPC FUNCTIONS REQUIRED BY LOVE_ROSE
-- ========================================================

-- RPC 1: Add credits to user wallet
create or replace function public.add_credits(
    p_user_id text,
    p_amount integer
)
returns integer as $$
declare
    v_new_balance integer;
begin
    insert into public.user_credits (user_id, balance, updated_at)
    values (p_user_id, p_amount, now())
    on conflict (user_id) do update
    set balance = public.user_credits.balance + p_amount,
        updated_at = now()
    returning balance into v_new_balance;

    -- Also insert a transaction log
    insert into public.credit_transactions (user_id, amount, type, description, created_at)
    values (p_user_id, p_amount, 'purchase', 'Achat de crédits', now());

    return v_new_balance;
end;
$$ language plpgsql security definer;


-- RPC 2: Decrement credit on message sent
create or replace function public.decrement_credit_on_message(
    p_user_id text
)
returns integer as $$
declare
    v_new_balance integer;
begin
    update public.user_credits
    set balance = max(0, balance - 1),
        updated_at = now()
    where user_id = p_user_id
    returning balance into v_new_balance;

    -- Also insert a transaction log
    insert into public.credit_transactions (user_id, amount, type, description, created_at)
    values (p_user_id, -1, 'spend', 'Message payant envoyé', now());

    return v_new_balance;
end;
$$ language plpgsql security definer;
