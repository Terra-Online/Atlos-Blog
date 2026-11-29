ALTER TABLE sponsor_people ADD COLUMN public_avatar_url TEXT;
ALTER TABLE sponsor_people ADD COLUMN public_amount REAL CHECK (public_amount > 0 AND public_amount <= 999999999);
ALTER TABLE sponsor_people ADD COLUMN public_currency TEXT CHECK (public_currency GLOB '[A-Z][A-Z][A-Z]');
