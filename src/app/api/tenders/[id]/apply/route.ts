import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { getServerUser } from '@/lib/auth-server';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = getServerUser(request);

    if (!user) {
      return NextResponse.json({
        success: false,
        error: 'Unauthorized: Contractor authentication required to submit bids.'
      }, { status: 401 });
    }

    if (user.role !== 'CONTRACTOR' && user.role !== 'GOVERNMENT_ADMIN') {
      return NextResponse.json({
        success: false,
        error: 'Forbidden: Only registered EPC contractors may submit tender bids.'
      }, { status: 403 });
    }

    const body = await request.json();
    const { applicationData, actor } = body;

    const sanitizedApp = {
      ...applicationData,
      contractorId: user.role === 'CONTRACTOR' ? user.id : applicationData.contractorId,
      contractorName: user.role === 'CONTRACTOR' ? user.name : applicationData.contractorName,
    };

    const app = await dataStore.applyToTender(id, sanitizedApp, actor || {
      id: user.id,
      name: user.name,
      role: user.role,
      departmentName: user.departmentName
    });

    if (!app) {
      return NextResponse.json({ success: false, error: 'Tender not found or unavailable' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: 'Tender bid submitted successfully. Application registered in evaluation pipeline.',
      data: app
    }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
