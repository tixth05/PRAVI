import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const assetId = searchParams.get('assetId');
    const status = searchParams.get('status');

    let list = await dataStore.getInspections(assetId || undefined);
    if (status) list = list.filter(i => i.status === status);

    return NextResponse.json({ success: true, data: list });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { inspectionId, data, actor } = body;

    const result = await dataStore.submitInspection(inspectionId || '', data, actor);
    return NextResponse.json({
      success: true,
      message: 'Inspection submitted successfully. Condition recorded, asset risk updated.',
      data: result
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
