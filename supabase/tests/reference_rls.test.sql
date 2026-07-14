begin;
select plan(15);

select has_table('public', 'team_profiles', 'team_profiles exists');
select has_table('public', 'reference_projects', 'reference_projects exists');
select has_table('public', 'reference_images', 'reference_images exists');
select has_table('public', 'reference_project_products', 'product tags exist');
select has_table('public', 'reference_activity', 'activity log exists');

select policies_are('public', 'reference_projects', array[
  'published projects are public',
  'team reads all projects',
  'team creates projects',
  'team updates projects'
], 'project RLS policies are complete');

select policies_are('public', 'team_profiles', array[
  'profiles read self or admin',
  'profiles admin insert',
  'profiles admin update'
], 'profile RLS policies are complete');

select policies_are('public', 'reference_images', array[
  'published images are public',
  'team reads all images',
  'team creates images',
  'team updates images',
  'team removes images'
], 'image RLS policies are complete');

select policies_are('public', 'reference_project_products', array[
  'published product tags are public',
  'team reads product tags',
  'team creates product tags',
  'team removes product tags'
], 'tag RLS policies are complete');

select function_returns('public', 'is_active_team_member', array[]::text[], 'boolean', 'active member check exists');
select function_returns('public', 'is_team_admin', array[]::text[], 'boolean', 'admin check exists');
select function_returns('public', 'finalize_reference', array['bigint', 'jsonb'], 'text', 'atomic publishing function exists');
select has_policy('storage', 'objects', 'active team uploads reference images', 'storage upload is protected');
select has_policy('storage', 'objects', 'active team updates reference images', 'storage update is protected');
select has_policy('storage', 'objects', 'active team removes reference images', 'storage removal is protected');

select * from finish();
rollback;
