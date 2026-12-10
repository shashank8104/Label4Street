import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const limit = checkRateLimit(`enquiry:${ip}`, 10, 10 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: 'Too many enquiry requests. Please try again shortly.' },
        {
          status: 429,
          headers: { 'Retry-After': String(limit.retryAfterSeconds) },
        }
      );
    }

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
    const parsedProductId = Number(productId);
    if (!Number.isInteger(parsedProductId) || parsedProductId <= 0 || !customerName || !mobileNumber) {
      return NextResponse.json(
        { error: 'Product, customer name and mobile number are required.' },
        { status: 400 }
      );
    }

    const cleanName = String(customerName).trim();
    const cleanPhone = String(mobileNumber).trim();
    if (cleanName.length < 2 || cleanName.length > 100) {
      return NextResponse.json(
        { error: 'Customer name must be between 2 and 100 characters.' },
        { status: 400 }
      );
    }

    const phoneDigits = cleanPhone.replace(/[^0-9]/g, '');
    if (phoneDigits.length < 8 || phoneDigits.length > 15) {
      return NextResponse.json(
        { error: 'Please enter a valid mobile number.' },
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
      where: { id: parsedProductId },
    });

    if (!product || product.status !== 'PUBLISHED') {
      return NextResponse.json(
        { error: 'The selected product is not available.' },
        { status: 404 }
      );
    }

    let resolvedVariantId: number | null = null;
    if (variantId !== undefined && variantId !== null && variantId !== '') {
      const parsedVariantId = Number(variantId);
      if (!Number.isInteger(parsedVariantId) || parsedVariantId <= 0) {
        return NextResponse.json({ error: 'Invalid variant selected.' }, { status: 400 });
      }
      const variant = await prisma.variant.findFirst({
        where: { id: parsedVariantId, productId: parsedProductId },
        select: { id: true },
      });
      if (!variant) {
        return NextResponse.json({ error: 'Selected variant not found for this product.' }, { status: 400 });
      }
      resolvedVariantId = variant.id;
    }

    // Create enquiry record with initial status NEW
    // Note: Per PRD rule, pending try-on enquiries MUST NOT reduce or reserve stock!
    const enquiry = await prisma.enquiry.create({
      data: {
        productId: parsedProductId,
        variantId: resolvedVariantId,
        customerName: cleanName,
        mobileNumber: cleanPhone.slice(0, 24),
        preferredDate: preferredDate ? new Date(preferredDate) : null,
        preferredTime: preferredTime ? String(preferredTime).trim().slice(0, 60) : null,
        message: message ? String(message).trim().slice(0, 500) : null,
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
