grant update(user_id) on public.member_profiles to authenticated;
-- Ownership policies prevent changing user_id to another account.
