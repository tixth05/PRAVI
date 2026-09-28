import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const project = await dataStore.getProjectById(id);
    if (!project) {
      return NextResponse.json({ success: false, error: 'Project not found' }, { status: 404 });
    }

    const dependencies = await dataStore.getDependencies(id);
    const approvals = await dataStore.getApprovals(id);
    const allAssets = await dataStore.getAssets();
    const linkedAssets = allAssets.filter(a => project.linkedAssetIds?.includes(a.id) || (a as any).projectId === id);
    const auditLogs = await dataStore.getAuditLogs('PROJECT', id);

    return NextResponse.json({
      success: true,
      data: {
        ...project,
        dependencies,
        approvals,
        linkedAssets,
        auditLogs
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

    const updated = await dataStore.updateProject(id, updates, actor);
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Project not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
