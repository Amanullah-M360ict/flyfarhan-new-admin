import { sessionExpiredResponse } from '@/lib/auth/session-expiry';
// ============================================================
// Route Handler: Single Product (get, update, delete)
// ============================================================
// Calls the server data layer in features/products/api/data.ts.
// ============================================================

import { deleteProduct, getProductById, updateProduct } from '@/features/products/api/data';
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';

type Params = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.backendToken || !session.user?.email) return sessionExpiredResponse();

  const { id } = await params;
  const data = await getProductById(Number(id));

  if (!data.success) {
    return NextResponse.json(data, { status: 404 });
  }

  return NextResponse.json(data);
}

export async function PUT(request: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.backendToken || !session.user?.email) return sessionExpiredResponse();

  const { id } = await params;
  const body = await request.json();
  const data = await updateProduct(Number(id), body);

  if (!data.success) {
    return NextResponse.json(data, { status: 404 });
  }

  return NextResponse.json(data);
}

export async function DELETE(request: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.backendToken || !session.user?.email) return sessionExpiredResponse();

  const { id } = await params;
  const data = await deleteProduct(Number(id));

  if (!data.success) {
    return NextResponse.json(data, { status: 404 });
  }

  return NextResponse.json(data);
}
