import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { overrides, actor } = body;

    const result = await dataStore.convertRequestToProject(id, overrides || {}, actor);
    if (!result) {
      return NextResponse.json({ success: false, error: 'Request not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: `Request successfully approved and converted into Project ${result.project.code}. Cross-department statutory dependencies seeded.`,
      data: result
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
