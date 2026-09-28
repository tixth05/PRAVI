import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const appr = await dataStore.getApprovalById(id);
    if (!appr) {
      return NextResponse.json({ success: false, error: 'Approval request not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: appr });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// HUMAN DECISION ENDPOINT
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { decision, notes, actor } = body;

    if (!decision || !['APPROVED', 'REJECTED', 'CHANGES_REQUESTED', 'CONDITIONALLY_APPROVED'].includes(decision)) {
      return NextResponse.json({ success: false, error: 'Invalid decision option' }, { status: 400 });
    }

    if (!notes || notes.trim().length < 5) {
      return NextResponse.json({ success: false, error: 'Mandatory decision justification notes required' }, { status: 400 });
    }

    const mappedDecision = decision === 'CHANGES_REQUESTED' ? 'CONDITIONALLY_APPROVED' : decision;

    const updated = await dataStore.decideApproval(id, mappedDecision, notes, actor);
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Approval request not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: `Approval decision registered as ${decision}. Dependencies and audit logs updated.`,
      data: updated
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
