-- Gestion des demandes de profil livreur
ALTER TABLE courier_profiles
ADD COLUMN status TEXT NOT NULL DEFAULT 'PENDING';

-- Les profils existants sont considérés comme déjà approuvés
UPDATE courier_profiles
SET status = 'APPROVED';

-- Un profil existant correspond à un utilisateur livreur
UPDATE users
SET is_courier = TRUE
WHERE id IN (SELECT user_id FROM courier_profiles);

-- Valeurs autorisées
ALTER TABLE courier_profiles
ADD CONSTRAINT courier_profiles_status_check
CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED'));
