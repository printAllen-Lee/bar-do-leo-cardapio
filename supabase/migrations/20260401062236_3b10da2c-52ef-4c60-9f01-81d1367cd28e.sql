
CREATE TABLE public.feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item_name TEXT NOT NULL,
  rating SMALLINT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;

-- Anyone can submit feedback (public menu)
CREATE POLICY "Anyone can insert feedback" ON public.feedback
  FOR INSERT TO anon, authenticated WITH CHECK (true);

-- Only authenticated users (admin) can view feedback
CREATE POLICY "Authenticated can view feedback" ON public.feedback
  FOR SELECT TO authenticated USING (true);

-- Only authenticated users can delete feedback
CREATE POLICY "Authenticated can delete feedback" ON public.feedback
  FOR DELETE TO authenticated USING (true);
