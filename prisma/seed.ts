// prisma/seed.ts
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma';

async function main() {
  // --- Site Settings (configurable placeholders) ---
  const settings = [
    { key: 'WHATSAPP_NUMBER', value: process.env.WHATSAPP_NUMBER || '+91XXXXXXXXXX' },
    { key: 'STORE_ADDRESS', value: process.env.STORE_ADDRESS || '[Address placeholder: Kanpur, Uttar Pradesh, India]' },
    { key: 'MAP_LINK', value: process.env.MAP_LINK || 'https://maps.google.com/?q=placeholder' },
    { key: 'LOW_STOCK_THRESHOLD', value: process.env.LOW_STOCK_THRESHOLD || '3' },
  ];

  for (const s of settings) {
    await prisma.siteSetting.upsert({
      where: { key: s.key },
      update: { value: s.value },
      create: s,
    });
  }

  // --- Initial Admin Super User ---
  const initialEmail = process.env.ADMIN_INITIAL_EMAIL || 'admin@label4street.local';
  const initialPassword = process.env.ADMIN_INITIAL_PASSWORD || 'ChangeMeImmediately123!';
  const passwordHash = await bcrypt.hash(initialPassword, 10);

  await prisma.adminUser.upsert({
    where: { email: initialEmail },
    update: {},
    create: {
      email: initialEmail,
      passwordHash,
      role: 'SUPER_ADMIN',
      active: true,
    },
  });

  // --- Brands & Categories ---
  const brand = await prisma.brand.upsert({
    where: { name: 'Demo Streetwear' },
    update: {},
    create: { name: 'Demo Streetwear' },
  });

  const categoryNames = ['T-Shirts', 'Hoodies', 'Joggers'];
  const categories: Record<string, { id: number; name: string; slug: string }> = {};

  for (const name of categoryNames) {
    const slug = name.toLowerCase().replace(/\s+/g, '-');
    const cat = await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name, slug },
    });
    categories[name] = cat;
  }

  // --- Sample Products (idempotent upsert by slug) ---
  const demoProduct = await prisma.product.upsert({
    where: { slug: 'demo-oversized-heavyweight-tee' },
    update: {},
    create: {
      name: 'Oversized Heavyweight Tee (Sample Demo)',
      slug: 'demo-oversized-heavyweight-tee',
      description: '240 GSM premium combed cotton oversized streetwear tee with dropped shoulders. Sample/demo catalogue item.',
      brandId: brand.id,
      categoryId: categories['T-Shirts']!.id,
      mrp: 1499,
      mrpVerified: true,
      sellingPrice: 799,
      fabric: '100% Combed Cotton, 240 GSM',
      fit: 'Oversized Boxy Fit',
      audience: 'Unisex',
      source: 'MANUFACTURER_UNBRANDED',
      status: 'PUBLISHED',
      featured: true,
      media: {
        create: [
          { url: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80', alt: 'Demo Tee Front', order: 0 },
          { url: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=800&q=80', alt: 'Demo Tee Back', order: 1 },
        ],
      },
      variants: {
        create: [
          { sku: 'L4S-TSHIRT-BLK-S', size: 'S', colour: 'Washed Black', stockQuantity: 4 },
          { sku: 'L4S-TSHIRT-BLK-M', size: 'M', colour: 'Washed Black', stockQuantity: 6 },
          { sku: 'L4S-TSHIRT-BLK-L', size: 'L', colour: 'Washed Black', stockQuantity: 2 },
          { sku: 'L4S-TSHIRT-BLK-XL', size: 'XL', colour: 'Washed Black', stockQuantity: 0 },
        ],
      },
    },
  });

  console.log('✅ Demo seed executed idempotently. Seed product id:', demoProduct.id);
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
