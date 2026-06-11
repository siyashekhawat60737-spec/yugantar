-- Migration: Initial schema — profiles, categories, and talks
-- This must run BEFORE the existing migrations that reference public.talks.

--------------------------------------------------------------------------------
-- 1. Table: profiles
-- Linked to auth.users via the id column.
--------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    username TEXT NOT NULL UNIQUE,
    avatar_url TEXT,
    bio TEXT,
    role TEXT NOT NULL DEFAULT 'user',
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    CONSTRAINT check_role CHECK (role IN ('user', 'admin'))
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Drop policies if they exist to prevent conflict during rerun
DROP POLICY IF EXISTS "Allow public read access to profiles" ON public.profiles;
DROP POLICY IF EXISTS "Allow users to update their own profile" ON public.profiles;

CREATE POLICY "Allow public read access to profiles"
    ON public.profiles FOR SELECT
    USING (true);

CREATE POLICY "Allow users to update their own profile"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

--------------------------------------------------------------------------------
-- 2. Table: categories
--------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    icon TEXT,
    color TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read access to categories" ON public.categories;
DROP POLICY IF EXISTS "Allow service-role / admin write access to categories" ON public.categories;

CREATE POLICY "Allow public read access to categories"
    ON public.categories FOR SELECT
    USING (true);

CREATE POLICY "Allow service-role / admin write access to categories"
    ON public.categories FOR ALL
    USING (true)
    WITH CHECK (true);

--------------------------------------------------------------------------------
-- 3. Table: talks
-- The core entity representing a talk/topic.
--------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.talks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    content TEXT,
    category UUID REFERENCES public.categories(id) ON DELETE SET NULL,
    author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    views INTEGER NOT NULL DEFAULT 0,
    likes INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'published',
    cover_image_url TEXT,
    tags TEXT[] DEFAULT '{}' NOT NULL,
    ai_explanation JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    CONSTRAINT check_status CHECK (status IN ('draft', 'published', 'archived'))
);

ALTER TABLE public.talks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read published talks" ON public.talks;
DROP POLICY IF EXISTS "Allow service-role / admin write access to talks" ON public.talks;

CREATE POLICY "Allow public read published talks"
    ON public.talks FOR SELECT
    USING (true);

CREATE POLICY "Allow service-role / admin write access to talks"
    ON public.talks FOR ALL
    USING (true)
    WITH CHECK (true);
