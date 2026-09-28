import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { calculateAssetRisk } from '@/lib/risk-engine';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const asset = await dataStore.getAssetById(id);
    if (!asset) {
      return NextResponse.json({ success: false, error: 'Asset not found' }, { status: 404 });
    }

    const inspections = await dataStore.getInspections(id);
    const workOrders = await dataStore.getWorkOrders(id);
    const auditLogs = await dataStore.getAuditLogs('ASSET', id);
    const riskAssessment = calculateAssetRisk(asset, 3, 1);

    let linkedProject = null;
    if ((asset as any).projectId) {
      linkedProject = await dataStore.getProjectById((asset as any).projectId);
    }

    return NextResponse.json({
      success: true,
      data: {
        ...asset,
        inspections,
        workOrders,
        auditLogs,
        riskAssessment,
        linkedProject
      }
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { updates, actor } = body;

    const updated = await dataStore.updateAsset(id, updates, actor);
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Asset not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
