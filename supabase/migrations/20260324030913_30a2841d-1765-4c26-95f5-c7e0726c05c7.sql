
CREATE TABLE public.menu_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price NUMERIC(10,2) NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Cervejas', 'Drinks', 'Petiscos', 'Doses')),
  available BOOLEAN NOT NULL DEFAULT true,
  image TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view menu items"
  ON public.menu_items FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert menu items"
  ON public.menu_items FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update menu items"
  ON public.menu_items FOR UPDATE
  USING (true);

INSERT INTO public.menu_items (name, description, price, category, available) VALUES
  ('Cerveja Original 600ml', 'A clássica gelada, puro malte, servida na temperatura ideal.', 14.90, 'Cervejas', true),
  ('Skol Litrão', 'Cerveja leve e refrescante, perfeita pro calor de Salvador.', 11.90, 'Cervejas', true),
  ('Heineken Long Neck', 'Premium importada, puro malte holandês.', 12.90, 'Cervejas', true),
  ('Chopp de Vinho', 'Blend especial da casa, servido bem gelado com canela.', 16.90, 'Drinks', true),
  ('Caipirinha de Limão', 'Cachaça artesanal, limão tahiti e açúcar. Pura Bahia.', 18.90, 'Drinks', true),
  ('Batida de Coco', 'Leite de coco, cachaça e leite condensado. Cremosa.', 15.90, 'Drinks', true),
  ('Porção de Camarão', 'Camarões empanados e fritos, acompanha molho tártaro.', 59.90, 'Petiscos', true),
  ('Bolinho de Feijoada', 'Crocante por fora, cremoso por dentro. Sabor único.', 32.90, 'Petiscos', true),
  ('Acarajé da Casa', 'Receita tradicional baiana com vatapá, caruru e camarão.', 24.90, 'Petiscos', true),
  ('Calabresa Acebolada', 'Linguiça calabresa fatiada com cebolas caramelizadas.', 28.90, 'Petiscos', true),
  ('Dose de Cachaça Artesanal', 'Cachaça envelhecida em barril de carvalho. Premium.', 12.90, 'Doses', true),
  ('Dose de Whisky', 'Whisky 12 anos, servido com ou sem gelo.', 22.90, 'Doses', true);
