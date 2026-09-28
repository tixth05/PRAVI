import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(request: Request) {
  try {
    if (!supabase) {
      return NextResponse.json({ 
        success: false, 
        error: 'Supabase storage is not configured.' 
      }, { status: 500 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const folder = (formData.get('folder') as string) || 'attachments';
    const entityType = formData.get('entityType') as string || 'GENERAL';
    const entityId = formData.get('entityId') as string || 'misc';

    if (!file) {
      return NextResponse.json({ success: false, error: 'No file provided in form data' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const sanitizedName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const filePath = `${folder}/${Date.now()}_${sanitizedName}`;

    const { data, error } = await supabase.storage
      .from('pravi-documents')
      .upload(filePath, buffer, {
        contentType: file.type || 'application/octet-stream',
        upsert: false
      });

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    const { data: publicUrlData } = supabase.storage
      .from('pravi-documents')
      .getPublicUrl(filePath);

    // Optionally record in documents table
    await supabase.from('documents').insert({
      id: `doc-${Date.now()}`,
      name: file.name,
      category: folder.toUpperCase(),
      size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
      url: publicUrlData.publicUrl,
      entity_type: entityType,
      entity_id: entityId,
      uploaded_by: 'Authorized User',
      uploaded_at: new Date().toISOString()
    });

    return NextResponse.json({
      success: true,
      data: {
        path: data.path,
        url: publicUrlData.publicUrl,
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`
      }
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
