import { supabase } from '../src/lib/supabase';

async function testStorage() {
  if (!supabase) {
    console.error('Supabase not configured');
    return;
  }
  const { data, error } = await supabase.storage.listBuckets();
  console.log('BUCKETS:', data, 'ERROR:', error);

  // If 'pravi-documents' does not exist, try to create it
  const hasDocs = data?.some(b => b.name === 'pravi-documents');
  if (!hasDocs) {
    console.log('Attempting to create bucket: pravi-documents');
    const { data: createData, error: createError } = await supabase.storage.createBucket('pravi-documents', {
      public: true,
      fileSizeLimit: 52428800 // 50MB
    });
    console.log('CREATE RESULT:', createData, 'ERROR:', createError);
  }
}

testStorage().catch(console.error);
