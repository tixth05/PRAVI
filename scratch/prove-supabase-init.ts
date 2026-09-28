import { supabase } from '../src/lib/supabase';

async function proveInit() {
  const startTime = Date.now();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  let host = 'UNKNOWN';
  try {
    const parsed = new URL(url);
    host = parsed.host;
  } catch {}

  const initialized = Boolean(supabase);
  console.log(`CLIENT_INITIALIZED: ${initialized}`);
  console.log(`DATABASE_HOST: ${host}`);

  if (!supabase) {
    console.error('QUERY_SUCCEEDED: false');
    console.error('ERROR: Supabase client is null');
    process.exit(1);
  }

  const { count, error } = await supabase.from('projects').select('*', { count: 'exact', head: true });
  const responseTimeMs = Date.now() - startTime;

  if (error) {
    console.log(`QUERY_SUCCEEDED: false`);
    console.log(`ERROR: ${error.message}`);
    process.exit(1);
  }

  console.log(`QUERY_SUCCEEDED: true`);
  console.log(`DATABASE_RESPONSE_TIME_MS: ${responseTimeMs}`);
  console.log(`PROJECTS_COUNT: ${count}`);
}

proveInit().catch(console.error);
