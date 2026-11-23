import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      productId,
      variantId,
      customerName,
      mobileNumber,
      preferredDate,
      preferredTime,
      message,
      privacyAck,
      consentMarketing,
    } = body;

    // Validation
    if (!productId || !customerName || !mobileNumber) {
      return NextResponse.json(
        { error: 'Product, customer name and mobile number are required.' },
        { status: 400 }
      );
    }

    if (!privacyAck) {
      return NextResponse.json(
        { error: 'Privacy acknowledgment is required.' },
        { status: 400 }
      );
    }

    // Verify product exists and is published
    const product = await prisma.product.findUnique({
      where: { id: Number(productId) },
    });

    if (!product || product.status !== 'PUBLISHED') {
      return NextResponse.json(
        { error: 'The selected product is not available.' },
        { status: 404 }
      );
    }

    // Create enquiry record with initial status NEW
    // Note: Per PRD rule, pending try-on enquiries MUST NOT reduce or reserve stock!
    const enquiry = await prisma.enquiry.create({
      data: {
        productId: Number(productId),
        variantId: variantId ? Number(variantId) : null,
        customerName: String(customerName).trim(),
        mobileNumber: String(mobileNumber).trim(),
        preferredDate: preferredDate ? new Date(preferredDate) : null,
        preferredTime: preferredTime ? String(preferredTime).trim() : null,
        message: message ? String(message).trim() : null,
        privacyAck: Boolean(privacyAck),
        consentMarketing: Boolean(consentMarketing),
        status: 'NEW',
      },
    });

    return NextResponse.json(
      {
        success: true,
        enquiryId: enquiry.id,
        message:
          'Enquiry submitted successfully. Store team will contact customer directly to confirm availability and schedule.',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Enquiry API submission error:', error);
    return NextResponse.json(
      { error: 'Internal server error processing enquiry.' },
      { status: 500 }
    );
  }
}
