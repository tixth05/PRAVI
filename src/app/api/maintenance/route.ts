import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const assetId = searchParams.get('assetId');
    const status = searchParams.get('status');

    let list = await dataStore.getWorkOrders(assetId || undefined, status || undefined);

    return NextResponse.json({ success: true, data: list });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { workOrder, actor } = body;

    const newWo = await dataStore.createWorkOrder(workOrder, actor);
    return NextResponse.json({
      success: true,
      message: `Work Order ${newWo.code} created successfully`,
      data: newWo
    }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
