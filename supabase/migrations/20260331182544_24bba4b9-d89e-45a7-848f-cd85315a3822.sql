
-- Drop existing permissive write policies
DROP POLICY IF EXISTS "Authenticated users can insert menu items" ON public.menu_items;
DROP POLICY IF EXISTS "Authenticated users can update menu items" ON public.menu_items;
DROP POLICY IF EXISTS "Authenticated users can delete menu items" ON public.menu_items;

-- Create admin-only write policies scoped to the specific admin email
CREATE POLICY "Admin can insert menu items"
ON public.menu_items
FOR INSERT
TO authenticated
WITH CHECK (auth.jwt() ->> 'email' = 'EMAIL_DO_ADMIN');

CREATE POLICY "Admin can update menu items"
ON public.menu_items
FOR UPDATE
TO authenticated
USING (auth.jwt() ->> 'email' = 'EMAIL_DO_ADMIN')
WITH CHECK (auth.jwt() ->> 'email' = 'EMAIL_DO_ADMIN');

CREATE POLICY "Admin can delete menu items"
ON public.menu_items
FOR DELETE
TO authenticated
USING (auth.jwt() ->> 'email' = 'EMAIL_DO_ADMIN');
