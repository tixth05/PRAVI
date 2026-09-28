import { supabaseService } from '../src/lib/supabase-service';

async function testService() {
  console.log('Testing SupabaseService...');

  const projects = await supabaseService.getProjects();
  console.log(`Projects loaded: ${projects.length}`);
  if (projects.length > 0) {
    console.log(`Sample project: ${projects[0].code} - ${projects[0].name} (Stage: ${projects[0].lifecycleStage})`);
  }

  const requests = await supabaseService.getRequests();
  console.log(`Requests loaded: ${requests.length}`);

  const approvals = await supabaseService.getApprovals();
  console.log(`Approvals loaded: ${approvals.length}`);

  const tenders = await supabaseService.getTenders();
  console.log(`Tenders loaded: ${tenders.length}`);

  const assets = await supabaseService.getAssets();
  console.log(`Assets loaded: ${assets.length}`);

  const inspections = await supabaseService.getInspections();
  console.log(`Inspections loaded: ${inspections.length}`);

  const workOrders = await supabaseService.getWorkOrders();
  console.log(`Work Orders loaded: ${workOrders.length}`);

  const kpis = await supabaseService.getSummaryStats();
  console.log('Dynamic KPIs computed from DB:', kpis);

  console.log('SupabaseService test passed successfully!');
}

testService().catch(err => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
