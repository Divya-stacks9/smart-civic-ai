/*
# Create sample authority account for testing

1. Purpose
- Creates a ready-to-use authority (municipal official) account so the
  Authority Portal can be exercised end-to-end without manual setup.
- The auth user is created with a known password, and a matching profile
  row with role = 'authority' is inserted.

2. Accounts created
- Email: authority@smartcivic.ai
- Password: Authority@2025
- Full name: Civic Authority
- Role: authority

3. Security notes
- The auth user is created directly in auth.users with a bcrypt-hashed
  password and a generated uuid. The profile row is upserted with the
  authoritative role = 'authority'.
- The account is intended for demo/testing only. Rotate the password
  before production use.
- RLS policies on profiles are unchanged.
*/

DO $$
DECLARE
  authority_uid uuid;
BEGIN
  -- Create the demo account only when no authority profile exists.
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE role = 'authority') THEN
    IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'authority@smartcivic.ai') THEN
      authority_uid := gen_random_uuid();
      INSERT INTO auth.users (
        id,
        instance_id,
        aud,
        role,
        email,
        encrypted_password,
        email_confirmed_at,
        raw_user_meta_data,
        created_at,
        updated_at,
        last_sign_in_at
      ) VALUES (
        authority_uid,
        '00000000-0000-0000-0000-000000000000',
        'authenticated',
        'authenticated',
        'authority@smartcivic.ai',
        crypt('Authority@2025', gen_salt('bf')),
        now(),
        jsonb_build_object('fullName', 'Civic Authority', 'role', 'authority'),
        now(),
        now(),
        now()
      );
    ELSE
      SELECT id INTO authority_uid FROM auth.users WHERE email = 'authority@smartcivic.ai';
    END IF;

    -- Upsert the matching profile row with role = 'authority'.
    INSERT INTO public.profiles (id, email, full_name, role)
    VALUES (authority_uid, 'authority@smartcivic.ai', 'Civic Authority', 'authority')
    ON CONFLICT (id) DO UPDATE
      SET role = 'authority',
          full_name = 'Civic Authority',
          email = 'authority@smartcivic.ai';
  END IF;
END $$;
