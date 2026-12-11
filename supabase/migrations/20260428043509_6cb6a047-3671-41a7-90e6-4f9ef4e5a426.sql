
-- =========================
-- PROFILES
-- =========================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- =========================
-- BARS (multi-tenant root)
-- =========================
CREATE TABLE public.bars (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  tagline TEXT,
  description TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  phone TEXT,
  whatsapp TEXT,
  instagram TEXT,
  logo_url TEXT,
  cover_url TEXT,
  template_id TEXT NOT NULL DEFAULT 'brasilidade',
  primary_color TEXT,
  secondary_color TEXT,
  accent_color TEXT,
  is_published BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_bars_owner ON public.bars(owner_id);
CREATE INDEX idx_bars_slug ON public.bars(slug);

ALTER TABLE public.bars ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners can view their bars"
  ON public.bars FOR SELECT
  USING (auth.uid() = owner_id);

CREATE POLICY "Anyone can view published bars"
  ON public.bars FOR SELECT
  USING (is_published = true);

CREATE POLICY "Owners can insert their bars"
  ON public.bars FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Owners can update their bars"
  ON public.bars FOR UPDATE
  USING (auth.uid() = owner_id);

CREATE POLICY "Owners can delete their bars"
  ON public.bars FOR DELETE
  USING (auth.uid() = owner_id);

-- =========================
-- BAR MENU ITEMS
-- =========================
CREATE TABLE public.bar_menu_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bar_id UUID NOT NULL REFERENCES public.bars(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  price NUMERIC(10,2) NOT NULL DEFAULT 0,
  image_url TEXT,
  available BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_bar_menu_items_bar ON public.bar_menu_items(bar_id);
CREATE INDEX idx_bar_menu_items_category ON public.bar_menu_items(bar_id, category);

ALTER TABLE public.bar_menu_items ENABLE ROW LEVEL SECURITY;

-- Helper: is current user the owner of this bar?
CREATE OR REPLACE FUNCTION public.is_bar_owner(_bar_id UUID, _user_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.bars
    WHERE id = _bar_id AND owner_id = _user_id
  )
$$;

-- Helper: is this bar published?
CREATE OR REPLACE FUNCTION public.is_bar_published(_bar_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.bars
    WHERE id = _bar_id AND is_published = true
  )
$$;

CREATE POLICY "Owners manage their menu items"
  ON public.bar_menu_items FOR ALL
  USING (public.is_bar_owner(bar_id, auth.uid()))
  WITH CHECK (public.is_bar_owner(bar_id, auth.uid()));

CREATE POLICY "Anyone can view items of published bars"
  ON public.bar_menu_items FOR SELECT
  USING (public.is_bar_published(bar_id));

-- =========================
-- CHAT SESSIONS
-- =========================
CREATE TABLE public.bar_chat_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  bar_id UUID REFERENCES public.bars(id) ON DELETE CASCADE,
  messages JSONB NOT NULL DEFAULT '[]'::jsonb,
  collected_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_chat_sessions_user ON public.bar_chat_sessions(user_id);

ALTER TABLE public.bar_chat_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own chat sessions"
  ON public.bar_chat_sessions FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- =========================
-- TRIGGERS: updated_at + auto profile
-- =========================
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_bars_updated BEFORE UPDATE ON public.bars
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_bar_menu_items_updated BEFORE UPDATE ON public.bar_menu_items
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_chat_sessions_updated BEFORE UPDATE ON public.bar_chat_sessions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, email, display_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)));
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
