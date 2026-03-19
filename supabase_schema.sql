-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- PROJECTS TABLE
create table projects (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users not null,
  name text not null,
  description text,
  status text check (status in ('Concept', 'In progress', 'Completed')) default 'Concept',
  is_public boolean default false,
  icon_name text,
  tech_stack text[],
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- HABITS TABLE
create table habits (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users not null,
  name text not null,
  category text,
  color text,
  streak integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- HABIT LOGS (to track completions)
create table habit_logs (
  id uuid default uuid_generate_v4() primary key,
  habit_id uuid references habits on delete cascade not null,
  completed_at date default current_date not null,
  unique(habit_id, completed_at)
);

-- ASSETS TABLE
create table assets (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users not null,
  name text not null,
  type text check (type in ('Code', 'Image', 'Document', 'Other')),
  size text,
  file_url text,
  tags text[],
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS POLICIES (Row Level Security)
alter table projects enable row level security;
alter table habits enable row level security;
alter table habit_logs enable row level security;
alter table assets enable row level security;

-- Policies for Projects
create policy "Users can view their own projects" on projects for select using (auth.uid() = user_id);
create policy "Users can insert their own projects" on projects for insert with check (auth.uid() = user_id);
create policy "Users can update their own projects" on projects for update using (auth.uid() = user_id);
create policy "Public can view public projects" on projects for select using (is_public = true);

-- Policies for Habits
create policy "Users can view their own habits" on habits for select using (auth.uid() = user_id);
create policy "Users can insert their own habits" on habits for insert with check (auth.uid() = user_id);

-- Policies for Assets
create policy "Users can view their own assets" on assets for select using (auth.uid() = user_id);
create policy "Users can insert their own assets" on assets for insert with check (auth.uid() = user_id);

-- PROFILES TABLE
create table if not exists profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  username text unique,
  avatar_url text,
  website text,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS for Profiles
alter table profiles enable row level security;
create policy "Public profiles are viewable by everyone" on profiles for select using (true);
create policy "Users can insert their own profile" on profiles for insert with check (auth.uid() = id);
create policy "Users can update their own profile" on profiles for update using (auth.uid() = id);

-- Function to handle new user signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to call the function on signup
create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- STORAGE BUCKET (to be run separately if not using UI)
/*
insert into storage.buckets (id, name, public) 
values ('assets', 'assets', true);

create policy "Public Access" on storage.objects for select using ( bucket_id = 'assets' );
create policy "Authenticated Users can upload assets" on storage.objects for insert with check ( bucket_id = 'assets' AND auth.role() = 'authenticated' );
create policy "Users can delete their own assets" on storage.objects for delete using ( bucket_id = 'assets' AND auth.uid() = (storage.foldername(name))[1]::uuid );
*/
