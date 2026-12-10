import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';
import type { EnquiryStatus } from '@prisma/client';

const VALID_ENQUIRY_STATUSES = new Set<EnquiryStatus>([
  'NEW',
  'CONTACTED',
  'CONFIRMED',
  'COMPLETED',
  'CANCELLED',
]);

export async function PATCH(req: Request) {
  try {
    const auth = await requireAdminSession();
    if (!auth.ok) return auth.response;

    const { id, status } = await req.json();
    const enquiryId = Number(id);
    if (!Number.isInteger(enquiryId) || enquiryId <= 0 || !VALID_ENQUIRY_STATUSES.has(status)) {
      return NextResponse.json(
        { error: 'Valid enquiry ID and status are required' },
        { status: 400 }
      );
    }

    const updated = await prisma.enquiry.update({
      where: { id: enquiryId },
      data: { status: status as EnquiryStatus },
    });

    return NextResponse.json({ success: true, enquiry: updated });
  } catch (error) {
    console.error('Error updating enquiry:', error);
    return NextResponse.json({ error: 'Failed to update enquiry' }, { status: 500 });
  }
}
