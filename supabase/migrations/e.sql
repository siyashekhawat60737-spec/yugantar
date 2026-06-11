-- Migration: Add tables for topic meanings, reactions, and subtopic seeds

--------------------------------------------------------------------------------
-- 1. Table: topic_meanings
-- Stores the 4-angle meanings for each talk/topic.
--------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.topic_meanings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    talk_id UUID UNIQUE NOT NULL REFERENCES public.talks(id) ON DELETE CASCADE,
    philosophical TEXT,
    scientific TEXT,
    historical TEXT,
    cultural TEXT,
    status TEXT DEFAULT 'completed' NOT NULL, -- 'generating', 'completed', 'failed'
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    CONSTRAINT check_status CHECK (status IN ('generating', 'completed', 'failed'))
);

ALTER TABLE public.topic_meanings ENABLE ROW LEVEL SECURITY;

-- Drop policies if they exist to prevent errors during rerun
DROP POLICY IF EXISTS "Allow public read access to topic meanings" ON public.topic_meanings;
DROP POLICY IF EXISTS "Allow service-role / admin write access to topic meanings" ON public.topic_meanings;

CREATE POLICY "Allow public read access to topic meanings" 
    ON public.topic_meanings FOR SELECT 
    USING (true);

CREATE POLICY "Allow service-role / admin write access to topic meanings" 
    ON public.topic_meanings FOR ALL 
    USING (true) 
    WITH CHECK (true);

--------------------------------------------------------------------------------
-- 2. Table: talk_reactions
-- Stores the count of reactions (inspired, curious, challenged, moved) for each talk.
--------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.talk_reactions (
    talk_id UUID PRIMARY KEY REFERENCES public.talks(id) ON DELETE CASCADE,
    inspired INTEGER DEFAULT 0 NOT NULL,
    curious INTEGER DEFAULT 0 NOT NULL,
    challenged INTEGER DEFAULT 0 NOT NULL,
    moved INTEGER DEFAULT 0 NOT NULL
);

ALTER TABLE public.talk_reactions ENABLE ROW LEVEL SECURITY;

-- Drop policies if they exist
DROP POLICY IF EXISTS "Allow public read access to reactions" ON public.talk_reactions;
DROP POLICY IF EXISTS "Allow anyone to update/insert reactions" ON public.talk_reactions;

CREATE POLICY "Allow public read access to reactions" 
    ON public.talk_reactions FOR SELECT 
    USING (true);

CREATE POLICY "Allow anyone to update/insert reactions" 
    ON public.talk_reactions FOR ALL 
    USING (true) 
    WITH CHECK (true);

--------------------------------------------------------------------------------
-- 3. Table: subtopic_seeds
-- Logs user custom suggestions for "What does this mean to YOU?".
--------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.subtopic_seeds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_talk_id UUID NOT NULL REFERENCES public.talks(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE public.subtopic_seeds ENABLE ROW LEVEL SECURITY;

-- Drop policies if they exist
DROP POLICY IF EXISTS "Allow public read access to subtopic seeds" ON public.subtopic_seeds;
DROP POLICY IF EXISTS "Allow public inserts to subtopic seeds" ON public.subtopic_seeds;

CREATE POLICY "Allow public read access to subtopic seeds" 
    ON public.subtopic_seeds FOR SELECT 
    USING (true);

CREATE POLICY "Allow public inserts to subtopic seeds" 
    ON public.subtopic_seeds FOR INSERT 
    WITH CHECK (true);
