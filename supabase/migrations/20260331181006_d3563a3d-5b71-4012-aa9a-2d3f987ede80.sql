
-- Remove overly permissive INSERT/UPDATE policies
DROP POLICY IF EXISTS "Anyone can insert menu items" ON public.menu_items;
DROP POLICY IF EXISTS "Anyone can update menu items" ON public.menu_items;

-- Only authenticated users can insert
CREATE POLICY "Authenticated users can insert menu items"
ON public.menu_items
FOR INSERT
TO authenticated
WITH CHECK (true);

-- Only authenticated users can update
CREATE POLICY "Authenticated users can update menu items"
ON public.menu_items
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

-- Only authenticated users can delete
CREATE POLICY "Authenticated users can delete menu items"
ON public.menu_items
FOR DELETE
TO authenticated
USING (true);
