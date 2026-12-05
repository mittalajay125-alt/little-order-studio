DROP POLICY IF EXISTS "anyone reads settings" ON public.settings;
DROP POLICY IF EXISTS "admins read settings" ON public.settings;
CREATE POLICY "admins read settings"
ON public.settings
FOR SELECT
TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));
REVOKE SELECT ON public.settings FROM anon;
CREATE OR REPLACE FUNCTION public.get_public_shop_settings()
RETURNS TABLE (
  delivery_enabled boolean,
  contact_phone text,
  contact_whatsapp text,
  stall_address text,
  instagram text,
  shop_latitude double precision,
  shop_longitude double precision
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT
    s.delivery_enabled,
    s.contact_phone,
    s.contact_whatsapp,
    s.stall_address,
    s.instagram,
    s.shop_latitude,
    s.shop_longitude
  FROM public.settings AS s
  WHERE s.id = 1
$$;
REVOKE ALL ON FUNCTION public.get_public_shop_settings() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_public_shop_settings() TO anon, authenticated;