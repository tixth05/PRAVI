import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

console.log('Testing Supabase direct connection...');
console.log('SUPABASE_URL set:', Boolean(url));
console.log('SUPABASE_KEY set:', Boolean(key));

if (!url || !key) {
  console.error('Missing Supabase credentials in process.env');
  process.exit(1);
}

const supabase = createClient(url, key);

async function testConnection() {
  try {
    // 1. Test query on projects
    const { data: projects, error: pError } = await supabase.from('projects').select('*').limit(5);
    if (pError) {
      console.error('Query projects error:', pError);
    } else {
      console.log('Projects count in Supabase:', projects.length);
      console.log('Projects sample:', projects.map(p => ({ id: p.id, code: p.code, name: p.name })));
    }

    // 2. Test query on infrastructure_requests
    const { data: requests, error: rError } = await supabase.from('infrastructure_requests').select('*').limit(5);
    if (rError) {
      console.error('Query infrastructure_requests error:', rError);
    } else {
      console.log('Requests count in Supabase:', requests.length);
    }

    // 3. Test query on approvals
    const { data: approvals, error: aError } = await supabase.from('approvals').select('*').limit(5);
    if (aError) {
      console.error('Query approvals error:', aError);
    } else {
      console.log('Approvals count in Supabase:', approvals.length);
    }

    // 4. Test query on tenders
    const { data: tenders, error: tError } = await supabase.from('tenders').select('*').limit(5);
    if (tError) {
      console.error('Query tenders error:', tError);
    } else {
      console.log('Tenders count in Supabase:', tenders.length);
    }

    // 5. Test query on assets
    const { data: assets, error: astError } = await supabase.from('assets').select('*').limit(5);
    if (astError) {
      console.error('Query assets error:', astError);
    } else {
      console.log('Assets count in Supabase:', assets.length);
    }
  } catch (err) {
    console.error('Connection exception:', err);
  }
}

testConnection();
