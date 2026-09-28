import { supabase } from '../src/lib/supabase';

async function testUpload() {
  if (!supabase) throw new Error('Supabase client not initialized');

  const testBuffer = Buffer.from('PRAVI Research Test Document Content - ' + new Date().toISOString(), 'utf-8');
  const fileName = `test-upload-${Date.now()}.txt`;
  const filePath = `documents/${fileName}`;

  console.log(`Uploading test file ${filePath} to bucket 'pravi-documents'...`);
  const { data, error } = await supabase.storage.from('pravi-documents').upload(filePath, testBuffer, {
    contentType: 'text/plain',
    upsert: true
  });

  if (error) {
    console.error('UPLOAD ERROR:', error.message);
    process.exit(1);
  }

  console.log('UPLOAD SUCCESS:', data);

  const { data: publicData } = supabase.storage.from('pravi-documents').getPublicUrl(filePath);
  console.log('PUBLIC URL:', publicData.publicUrl);

  // Clean up
  const { error: removeError } = await supabase.storage.from('pravi-documents').remove([filePath]);
  console.log('CLEANUP SUCCESS:', !removeError);
}

testUpload().catch(console.error);
