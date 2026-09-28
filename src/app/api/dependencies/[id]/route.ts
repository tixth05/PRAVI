import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/data-store';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const dep = await dataStore.getDependencyById(id);
    if (!dep) {
      return NextResponse.json({ success: false, error: 'Dependency not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: dep });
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

    const updated = await dataStore.updateDependency(id, updates, actor);
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Dependency not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
