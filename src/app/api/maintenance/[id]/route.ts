import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { ConditionRating } from '@/types';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const wo = await dataStore.getWorkOrderById(id);
    if (!wo) {
      return NextResponse.json({ success: false, error: 'Work Order not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: wo });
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
    const { action, contractorNotes, afterPhotos, verificationNotes, improvedCondition, actor } = body;

    if (action === 'COMPLETE') {
      const completed = await dataStore.completeWorkOrder(
        id, 
        {
          contractorNotes: contractorNotes || 'Maintenance execution completed according to engineering specifications.',
          afterPhotos: afterPhotos || []
        }, 
        actor
      );
      if (!completed) {
        return NextResponse.json({ success: false, error: 'Work order not found' }, { status: 404 });
      }
      return NextResponse.json({
        success: true,
        message: `Work Order ${completed.code} marked COMPLETED. Submitted for human verification.`,
        data: completed
      });
    }

    if (action === 'VERIFY') {
      const verified = await dataStore.verifyWorkOrder(
        id, 
        {
          verificationNotes: verificationNotes || 'Field verification conducted. Pavement and structural criteria meet quality standards.'
        },
        actor
      );
      if (!verified) {
        return NextResponse.json({ success: false, error: 'Work order not found' }, { status: 404 });
      }
      return NextResponse.json({
        success: true,
        message: `Work Order ${verified.code} officially VERIFIED and closed. Asset condition upgraded to ${improvedCondition || 'GOOD'}.`,
        data: verified
      });
    }

    return NextResponse.json({ success: false, error: 'Invalid work order action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
