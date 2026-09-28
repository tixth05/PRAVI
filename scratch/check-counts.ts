import { supabase } from '../src/lib/supabase';

async function check() {
  if (!supabase) {
    console.error('Supabase client not initialized!');
    process.exit(1);
  }
  const tables = [
    'roles', 'departments', 'users', 'infrastructure_requests', 'projects',
    'dependencies', 'approvals', 'tenders', 'tender_applications', 'tender_evaluations',
    'assets', 'inspections', 'work_orders', 'notifications', 'audit_events', 'project_assignments'
  ];
  console.log('TABLE ROW COUNTS IN SUPABASE:');
  for (const t of tables) {
    const { count, error } = await supabase.from(t).select('*', { count: 'exact', head: true });
    if (error) console.log(`${t}: ERROR - ${error.message}`);
    else console.log(`${t}: ${count}`);
  }
}
check().catch(console.error);
