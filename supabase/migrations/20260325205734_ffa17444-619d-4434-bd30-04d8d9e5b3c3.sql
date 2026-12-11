
ALTER TABLE menu_items DROP CONSTRAINT menu_items_category_check;
ALTER TABLE menu_items ADD CONSTRAINT menu_items_category_check CHECK (category = ANY (ARRAY[
  'Chopp', 'Cerveja 600ml', 'Latas/Long Neck', 'Whisky', 'Caipirinhas', 'Caipiroscas',
  'Tira Gosto', 'Pastéis', 'Caldos', 'Domingos', 'Destilados', 'Não Alcoólicas'
]));
