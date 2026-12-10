CREATE TABLE public.schedule_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES auth.users(id)
        ON DELETE CASCADE,

    title TEXT NOT NULL,
    event_type TEXT DEFAULT 'class',

    day_of_week INTEGER NOT NULL
        CHECK (day_of_week BETWEEN 0 AND 6),

    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    location TEXT,

    created_at TIMESTAMPTZ DEFAULT NOW(),

    CHECK (end_time > start_time)
);

CREATE INDEX schedule_events_user_id_idx
ON public.schedule_events(user_id);

-- Enable Row Level Security
ALTER TABLE public.schedule_events
ENABLE ROW LEVEL SECURITY;

-- Users can view their own events
CREATE POLICY "Users can view own events"
ON public.schedule_events
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Users can insert their own events
CREATE POLICY "Users can insert own events"
ON public.schedule_events
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Users can update their own events
CREATE POLICY "Users can update own events"
ON public.schedule_events
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Users can delete their own events
CREATE POLICY "Users can delete own events"
ON public.schedule_events
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);