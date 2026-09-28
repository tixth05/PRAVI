import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const insp = await dataStore.getInspectionById(id);
    if (!insp) {
      return NextResponse.json({ success: false, error: 'Inspection not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: insp });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
