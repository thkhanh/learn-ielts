-- Email verification became mandatory when "Forgot password?" was added.
-- Accounts that existed before that change were created under the old rule
-- and would otherwise be locked out at the next sign-in, with no confirmation
-- link ever sent for them. Grandfather them in; every account created from
-- here on still has to confirm.
UPDATE "user" SET "email_verified" = true WHERE "email_verified" = false;
