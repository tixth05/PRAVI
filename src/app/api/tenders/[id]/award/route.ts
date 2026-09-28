import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';
import { getServerUser, canAwardTender } from '@/lib/auth-server';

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
        error: 'Unauthorized: Authentication required to award tender contracts.'
      }, { status: 401 });
    }

    const tender = await dataStore.getTenderById(id);
    if (!tender) {
      return NextResponse.json({ success: false, error: 'Tender not found' }, { status: 404 });
    }

    if (!canAwardTender(user, tender)) {
      return NextResponse.json({
        success: false,
        error: `Forbidden: User role ${user.role} (${user.departmentName || user.department}) is not authorized to award tender contracts.`
      }, { status: 403 });
    }

    const body = await request.json();
    const { applicationId, actor } = body;

    const ok = await dataStore.awardTender(id, applicationId, actor || {
      id: user.id,
      name: user.name,
      role: user.role,
      departmentName: user.departmentName
    });

    if (!ok) {
      return NextResponse.json({ success: false, error: 'Could not award tender' }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: 'Tender contract successfully awarded. Project advanced to construction phase.'
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
