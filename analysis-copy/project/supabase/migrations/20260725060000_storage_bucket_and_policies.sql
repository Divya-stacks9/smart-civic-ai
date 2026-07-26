/*
# Storage bucket and policies for complaint images

1. Storage
- Creates a public bucket named `complaints`.
2. Security
- Authenticated users can upload complaint images.
- Anyone can read images from the public bucket.
- Complaint owners and authority users can update/delete images under a
  complaint-id folder.
*/

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'complaints',
  'complaints',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE
SET
  name = EXCLUDED.name,
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

CREATE OR REPLACE FUNCTION public.is_authority_user()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = auth.uid()
      AND p.role = 'authority'
  );
$$;

CREATE OR REPLACE FUNCTION public.can_manage_complaint_object(object_name text)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, storage
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.complaints c
    WHERE c.id = CASE
        WHEN (storage.foldername(object_name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
          THEN (storage.foldername(object_name))[1]::uuid
        ELSE NULL
      END
      AND c.citizen_id = auth.uid()
  )
  OR public.is_authority_user();
$$;

DROP POLICY IF EXISTS "complaint images are publicly readable" ON storage.objects;
CREATE POLICY "complaint images are publicly readable"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'complaints');

DROP POLICY IF EXISTS "authenticated users can upload complaint images" ON storage.objects;
CREATE POLICY "authenticated users can upload complaint images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'complaints'
  AND public.can_manage_complaint_object(name)
);

DROP POLICY IF EXISTS "complaint owners and authorities can update images" ON storage.objects;
CREATE POLICY "complaint owners and authorities can update images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'complaints'
  AND public.can_manage_complaint_object(name)
)
WITH CHECK (
  bucket_id = 'complaints'
  AND public.can_manage_complaint_object(name)
);

DROP POLICY IF EXISTS "complaint owners and authorities can delete images" ON storage.objects;
CREATE POLICY "complaint owners and authorities can delete images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'complaints'
  AND public.can_manage_complaint_object(name)
);
