ALTER TABLE courier_profiles DROP CONSTRAINT courier_profiles_default_fee_check;
ALTER TABLE courier_profiles ADD CONSTRAINT courier_profiles_default_fee_check
    CHECK (default_fee BETWEEN 0 AND 1000);