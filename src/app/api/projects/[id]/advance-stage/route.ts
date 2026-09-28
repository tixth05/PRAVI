import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { LifecycleStageKey } from '@/types';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { targetStage, actor, overrideJustification } = body;

    const project = await dataStore.getProjectById(id);
    if (!project) {
      return NextResponse.json({ success: false, error: 'Project not found' }, { status: 404 });
    }

    // Validation: Check if there are blocking dependencies for the current or target stage
    const dependencies = await dataStore.getDependencies(id);
    const blockingDeps = dependencies.filter(
      d => d.blockerStatus === 'BLOCKING' && d.status !== 'APPROVED'
    );

    if (blockingDeps.length > 0 && !overrideJustification) {
      return NextResponse.json({
        success: false,
        error: `Cannot advance lifecycle to ${targetStage}. ${blockingDeps.length} mandatory blocking dependency clearance(s) pending review (e.g. "${blockingDeps[0].title}"). Human approval required.`,
        blockingDependencies: blockingDeps
      }, { status: 400 });
    }

    const updated = await dataStore.updateProject(id, {
      lifecycleStage: targetStage as LifecycleStageKey,
      health: blockingDeps.length === 0 ? 'HEALTHY' : 'NEEDS_ATTENTION'
    }, actor);

    return NextResponse.json({
      success: true,
      message: `Project lifecycle successfully progressed to ${targetStage}`,
      data: updated
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
