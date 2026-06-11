-- Migration: Add explain caching, tags, community perspectives, and user bookmarks

-- 1. Alter talks table to add tags and ai_explanation column
ALTER TABLE public.talks ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}' NOT NULL;
ALTER TABLE public.talks ADD COLUMN IF NOT EXISTS ai_explanation JSONB;

-- 2. Create community_perspectives table
CREATE TABLE IF NOT EXISTS public.community_perspectives (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    topic_id UUID NOT NULL REFERENCES public.talks(id) ON DELETE CASCADE,
    author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    excerpt TEXT NOT NULL,
    reading_time INTEGER NOT NULL DEFAULT 5,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Enable RLS for community_perspectives
ALTER TABLE public.community_perspectives ENABLE ROW LEVEL SECURITY;

-- Drop policies if exist to prevent conflict
DROP POLICY IF EXISTS "Allow public read community perspectives" ON public.community_perspectives;
DROP POLICY IF EXISTS "Allow authenticated users to insert perspectives" ON public.community_perspectives;

CREATE POLICY "Allow public read community perspectives" 
    ON public.community_perspectives FOR SELECT 
    USING (true);

CREATE POLICY "Allow authenticated users to insert perspectives" 
    ON public.community_perspectives FOR INSERT 
    WITH CHECK (auth.uid() = author_id);

-- 3. Create user_bookmarks table
CREATE TABLE IF NOT EXISTS public.user_bookmarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    talk_id UUID NOT NULL REFERENCES public.talks(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    UNIQUE(user_id, talk_id)
);

-- Enable RLS for user_bookmarks
ALTER TABLE public.user_bookmarks ENABLE ROW LEVEL SECURITY;

-- Drop policies if exist
DROP POLICY IF EXISTS "Allow users to view their own bookmarks" ON public.user_bookmarks;
DROP POLICY IF EXISTS "Allow users to insert their own bookmarks" ON public.user_bookmarks;
DROP POLICY IF EXISTS "Allow users to delete their own bookmarks" ON public.user_bookmarks;

CREATE POLICY "Allow users to view their own bookmarks" 
    ON public.user_bookmarks FOR SELECT 
    USING (auth.uid() = user_id);

CREATE POLICY "Allow users to insert their own bookmarks" 
    ON public.user_bookmarks FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Allow users to delete their own bookmarks" 
    ON public.user_bookmarks FOR DELETE 
    USING (auth.uid() = user_id);
