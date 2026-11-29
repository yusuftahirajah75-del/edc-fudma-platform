import { PrismaClient, PublicationStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting official EDC FUDMA database seeding...');
  console.log('Slogan: "OUR SKILLS, YOUR SOLUTIONS."');

  // 1. Roles & Permissions
  const roles = [
    { name: 'SUPER_ADMIN', description: 'Full system administrative control across all EDC units and operations' },
    { name: 'CENTER_ADMIN', description: 'EDC Centre administrative management and overall operations oversight' },
    { name: 'UNIT_MANAGER', description: 'Management of an official EDC business unit, pricing and staff' },
    { name: 'SALES_MANAGER', description: 'Sales, quotations, orders, and commercial customer workflows' },
    { name: 'FINANCE_OFFICER', description: 'Financial reconciliation, payment verification, and refund approvals' },
    { name: 'PRODUCTION_STAFF', description: 'Unit production operations, craftsmanship, proofs, and status updates' },
    { name: 'CUSTOMER_SUPPORT', description: 'Customer inquiry resolution, ticket handling, and communications' },
    { name: 'CUSTOMER', description: 'Registered university students, staff members, corporate and public clients' }
  ];

  for (const role of roles) {
    await prisma.role.upsert({
      where: { name: role.name },
      update: { description: role.description },
      create: role
    });
  }
  console.log('✅ Roles initialized.');

  // 2. The Seven Official EDC Business Units
  const unitsData = [
    {
      code: 'TAILORING',
      name: 'Tailoring Unit',
      slug: 'tailoring-unit',
      description: 'Bespoke academic regalia, convocation gowns, university science lab coats, departmental uniforms, corporate attire, and garment alterations.',
      slogan: 'Precision Tailoring for Academic & Corporate Excellence',
      supportsAppointments: true,
      supportsCustomOrders: true,
      supportsStandardProducts: true,
      contactEmail: 'tailoring.edc@fudma.edu.ng',
      contactPhone: '+234 800 000 0001',
      locationDetails: 'EDC Production Complex, Block A, Sports Complex Take-Off Campus, Dutsin-Ma'
    },
    {
      code: 'BAKERY',
      name: 'Bakery Unit',
      slug: 'bakery-unit',
      description: 'Oven-fresh sliced bread, gourmet celebration cakes, doughnuts, savory meat pies, pastries, and university event catering.',
      slogan: 'Oven-Fresh Goodness Daily',
      supportsAppointments: false,
      supportsCustomOrders: true,
      supportsStandardProducts: true,
      contactEmail: 'bakery.edc@fudma.edu.ng',
      contactPhone: '+234 800 000 0002',
      locationDetails: 'EDC Bakery Pavilion, Sports Complex Take-Off Campus, Dutsin-Ma'
    },
    {
      code: 'HAIR_MAKING',
      name: 'Hair Making Unit',
      slug: 'hair-making-unit',
      description: 'Artisan hand-tied braided wigs, knotless braids, hair attachments, professional hair revamping, and salon styling.',
      slogan: 'Crowning Your Royal Elegance',
      supportsAppointments: true,
      supportsCustomOrders: true,
      supportsStandardProducts: true,
      contactEmail: 'hairmaking.edc@fudma.edu.ng',
      contactPhone: '+234 800 000 0003',
      locationDetails: 'EDC Beauty & Hair Care Studio, Sports Complex Take-Off Campus, Dutsin-Ma'
    },
    {
      code: 'PRINTING',
      name: 'Printing Unit',
      slug: 'printing-unit',
      description: 'High-resolution large-format flex banners, academic textbooks, flyers, customized notebooks, PVC ID cards, and branded souvenirs.',
      slogan: 'Crisp Impressions, Lasting Branding',
      supportsAppointments: false,
      supportsCustomOrders: true,
      supportsStandardProducts: true,
      contactEmail: 'printing.edc@fudma.edu.ng',
      contactPhone: '+234 800 000 0004',
      locationDetails: 'EDC Digital Press Hall, Sports Complex Take-Off Campus, Dutsin-Ma'
    },
    {
      code: 'PASSPORT',
      name: 'One Minute Passport',
      slug: 'one-minute-passport',
      description: 'Instant high-definition digital and printed passport photographs for student registration, matriculation, NYSC, and international visas.',
      slogan: 'Studio Quality in Sixty Seconds',
      supportsAppointments: true,
      supportsCustomOrders: false,
      supportsStandardProducts: true,
      contactEmail: 'passport.edc@fudma.edu.ng',
      contactPhone: '+234 800 000 0005',
      locationDetails: 'EDC Express Photo Studio, Sports Complex Take-Off Campus, Dutsin-Ma'
    },
    {
      code: 'SHOE_BAG',
      name: 'Shoe and Bags Unit',
      slug: 'shoe-and-bags-unit',
      description: 'Genuine artisan leather formal shoes, casual footwear, handcrafted bags, executive wallets, and leather restoration.',
      slogan: 'Mastercrafted Leather, Enduring Quality',
      supportsAppointments: false,
      supportsCustomOrders: true,
      supportsStandardProducts: true,
      contactEmail: 'shoebags.edc@fudma.edu.ng',
      contactPhone: '+234 800 000 0006',
      locationDetails: 'EDC Leatherworks Workshop, Sports Complex Take-Off Campus, Dutsin-Ma'
    },
    {
      code: 'BEDDING',
      name: 'Bedding Unit',
      slug: 'bedding-unit',
      description: 'Breathable cotton hostel bedsheets, executive master duvet sets, orthopaedic pillows, and custom home linens.',
      slogan: 'Restful Comfort for Peak Productivity',
      supportsAppointments: false,
      supportsCustomOrders: true,
      supportsStandardProducts: true,
      contactEmail: 'bedding.edc@fudma.edu.ng',
      contactPhone: '+234 800 000 0007',
      locationDetails: 'EDC Textile & Bedding Center, Sports Complex Take-Off Campus, Dutsin-Ma'
    }
  ];

  const seededUnits: Record<string, any> = {};
  for (const unit of unitsData) {
    const record = await prisma.unit.upsert({
      where: { code: unit.code },
      update: unit,
      create: unit
    });
    seededUnits[unit.code] = record;
  }
  console.log('✅ Seven Official EDC Business Units initialized.');

  // 3. Categories & Initial Products for each of the 7 Units
  const catalogSetup = [
    {
      unitCode: 'TAILORING',
      categories: [
        { name: 'Academic & Laboratory Wear', slug: 'academic-laboratory-wear' },
        { name: 'Corporate & Bespoke Apparel', slug: 'corporate-bespoke-apparel' }
      ],
      products: [
        {
          name: 'Official FUDMA Science Lab Coat',
          slug: 'fudma-science-lab-coat',
          sku: 'TAIL-LAB-001',
          categorySlug: 'academic-laboratory-wear',
          description: 'Standard white protective cotton-polyester laboratory coat embroidered with the official Federal University Dutsin-Ma crest.',
          basePrice: 6500.00,
          isQuotationOnly: false,
          preparationTimeDays: 1,
          quantityOnHand: 85
        },
        {
          name: 'Custom Academic & Convocation Gown',
          slug: 'custom-convocation-gown',
          sku: 'TAIL-GWN-002',
          categorySlug: 'academic-laboratory-wear',
          description: 'Bespoke academic regalia set including faculty hood and mortarboard cap tailored to exact measurements.',
          basePrice: 25000.00,
          isQuotationOnly: true,
          preparationTimeDays: 5,
          quantityOnHand: 30
        }
      ]
    },
    {
      unitCode: 'BAKERY',
      categories: [
        { name: 'Fresh Bread', slug: 'fresh-bread' },
        { name: 'Cakes & Events', slug: 'cakes-events' },
        { name: 'Pastries & Snacks', slug: 'pastries-snacks' }
      ],
      products: [
        {
          name: 'FUDMA EDC Special Sliced Bread (Family Loaf)',
          slug: 'fudma-special-sliced-bread',
          sku: 'BAKE-BRD-001',
          categorySlug: 'fresh-bread',
          description: 'Freshly baked, soft enriched sliced bread prepared daily at the EDC Bakery with milk, butter, and fortified vitamins.',
          basePrice: 1200.00,
          isQuotationOnly: false,
          preparationTimeDays: 0,
          quantityOnHand: 150
        },
        {
          name: 'Custom Celebration Tier Cake',
          slug: 'custom-celebration-tier-cake',
          sku: 'BAKE-CAKE-002',
          categorySlug: 'cakes-events',
          description: 'Multi-tiered bespoke celebration cake for birthdays, convocations, and weddings. Rich vanilla, red velvet, or chocolate sponge.',
          basePrice: 18500.00,
          isQuotationOnly: true,
          preparationTimeDays: 2,
          quantityOnHand: 20
        }
      ]
    },
    {
      unitCode: 'HAIR_MAKING',
      categories: [
        { name: 'Wigs & Extensions', slug: 'wigs-extensions' },
        { name: 'Braiding & Styling', slug: 'braiding-styling' }
      ],
      products: [
        {
          name: 'Handcrafted Braided Frontal Wig',
          slug: 'handcrafted-braided-frontal-wig',
          sku: 'HAIR-WIG-001',
          categorySlug: 'wigs-extensions',
          description: 'Lightweight, natural-looking hand-braided knotless lace frontal wig with adjustable breathable cap.',
          basePrice: 28000.00,
          isQuotationOnly: false,
          preparationTimeDays: 3,
          quantityOnHand: 15
        },
        {
          name: 'Custom Hair Revamping & Treatment',
          slug: 'custom-hair-revamping-treatment',
          sku: 'HAIR-REV-002',
          categorySlug: 'braiding-styling',
          description: 'Complete wig washing, deep conditioning, detangling, closure repair, and professional salon styling.',
          basePrice: 6500.00,
          isQuotationOnly: false,
          preparationTimeDays: 2,
          quantityOnHand: 40
        }
      ]
    },
    {
      unitCode: 'PRINTING',
      categories: [
        { name: 'Large Format & Banners', slug: 'large-format-banners' },
        { name: 'ID Cards & Stationery', slug: 'id-cards-stationery' }
      ],
      products: [
        {
          name: 'Full-Color Flex Event Banner Printing (6ft x 4ft)',
          slug: 'full-color-flex-banner',
          sku: 'PRNT-BNR-001',
          categorySlug: 'large-format-banners',
          description: 'High-resolution weather-resistant outdoor flex banner printing with reinforced eyelets for campus conferences and events.',
          basePrice: 12000.00,
          isQuotationOnly: false,
          preparationTimeDays: 1,
          quantityOnHand: 100
        },
        {
          name: 'University PVC ID Card & Lanyard Printing',
          slug: 'university-pvc-id-card-printing',
          sku: 'PRNT-IDC-002',
          categorySlug: 'id-cards-stationery',
          description: 'Dual-sided thermal PVC identity card printing with custom branded FUDMA lanyard and protective holder.',
          basePrice: 3500.00,
          isQuotationOnly: false,
          preparationTimeDays: 1,
          quantityOnHand: 200
        }
      ]
    },
    {
      unitCode: 'PASSPORT',
      categories: [
        { name: 'Express Passport Photos', slug: 'express-passport-photos' },
        { name: 'Biometric & Visa Portraits', slug: 'biometric-visa-portraits' }
      ],
      products: [
        {
          name: 'Standard One-Minute Digital & Printed Passport (8 Copies)',
          slug: 'one-minute-passport-8-copies',
          sku: 'PASS-STD-001',
          categorySlug: 'express-passport-photos',
          description: 'Instant studio-lit passport photography with red, white, or blue background, colour correction, and 8 glossy prints plus softcopy.',
          basePrice: 1500.00,
          isQuotationOnly: false,
          preparationTimeDays: 0,
          quantityOnHand: 500
        },
        {
          name: 'Biometric Visa & International Passport Photography',
          slug: 'biometric-visa-passport-photo',
          sku: 'PASS-BIO-002',
          categorySlug: 'biometric-visa-portraits',
          description: 'ICAO-compliant high-resolution biometric portrait session formatted to exact embassy and international passport specifications.',
          basePrice: 2500.00,
          isQuotationOnly: false,
          preparationTimeDays: 0,
          quantityOnHand: 300
        }
      ]
    },
    {
      unitCode: 'SHOE_BAG',
      categories: [
        { name: 'Handcrafted Footwear', slug: 'handcrafted-footwear' },
        { name: 'Leather Bags & Wallets', slug: 'leather-bags-wallets' },
        { name: 'Repairs & Restorations', slug: 'repairs-restorations' }
      ],
      products: [
        {
          name: 'Artisan Genuine Leather Formal Shoes',
          slug: 'artisan-leather-formal-shoes',
          sku: 'SHOE-FRM-001',
          categorySlug: 'handcrafted-footwear',
          description: 'Handcrafted Nigerian leather derby shoes with cushioned insoles, Goodyear welt construction, and non-slip soles.',
          basePrice: 22000.00,
          isQuotationOnly: false,
          preparationTimeDays: 4,
          quantityOnHand: 18
        },
        {
          name: 'Bespoke Orthopaedic Footwear & Leather Repair',
          slug: 'bespoke-leather-shoe-repair',
          sku: 'SHOE-REP-002',
          categorySlug: 'repairs-restorations',
          description: 'Complete shoe re-soling, leather bag restoration, stitch reinforcement, and polish service.',
          basePrice: 4500.00,
          isQuotationOnly: false,
          preparationTimeDays: 2,
          quantityOnHand: 35
        }
      ]
    },
    {
      unitCode: 'BEDDING',
      categories: [
        { name: 'Hostel Bedding', slug: 'hostel-bedding' },
        { name: 'Duvets & Pillows', slug: 'duvets-pillows' }
      ],
      products: [
        {
          name: 'Student Hostel Single Bedsheet & Pillowcase Set',
          slug: 'student-hostel-single-bedsheet-set',
          sku: 'BED-HST-001',
          categorySlug: 'hostel-bedding',
          description: '100% breathable cotton single bedsheet tailored specifically for standard university hostel bunks, includes matching pillowcase.',
          basePrice: 5500.00,
          isQuotationOnly: false,
          preparationTimeDays: 1,
          quantityOnHand: 60
        },
        {
          name: 'Custom Executive Master Duvet & Bedding Set',
          slug: 'custom-executive-master-duvet-set',
          sku: 'BED-DUV-002',
          categorySlug: 'duvets-pillows',
          description: 'Luxury 6x6 fiber duvet comforter with four pillow covers and matching fitted bedsheet.',
          basePrice: 32000.00,
          isQuotationOnly: false,
          preparationTimeDays: 3,
          quantityOnHand: 25
        }
      ]
    }
  ];

  for (const group of catalogSetup) {
    const unitRecord = seededUnits[group.unitCode];
    if (!unitRecord) continue;

    for (const cat of group.categories) {
      const category = await prisma.category.upsert({
        where: {
          unitId_slug: {
            unitId: unitRecord.id,
            slug: cat.slug
          }
        },
        update: { name: cat.name },
        create: {
          unitId: unitRecord.id,
          name: cat.name,
          slug: cat.slug
        }
      });

      const matchedProducts = group.products.filter(p => p.categorySlug === cat.slug);
      for (const prod of matchedProducts) {
        const productRecord = await prisma.product.upsert({
          where: { slug: prod.slug },
          update: {
            name: prod.name,
            sku: prod.sku,
            unitId: unitRecord.id,
            categoryId: category.id,
            description: prod.description,
            basePrice: prod.basePrice,
            isQuotationOnly: prod.isQuotationOnly,
            preparationTimeDays: prod.preparationTimeDays,
            publicationStatus: PublicationStatus.PUBLISHED
          },
          create: {
            name: prod.name,
            slug: prod.slug,
            sku: prod.sku,
            unitId: unitRecord.id,
            categoryId: category.id,
            description: prod.description,
            basePrice: prod.basePrice,
            isQuotationOnly: prod.isQuotationOnly,
            preparationTimeDays: prod.preparationTimeDays,
            publicationStatus: PublicationStatus.PUBLISHED
          }
        });

        await prisma.inventory.upsert({
          where: { productId: productRecord.id },
          update: { quantityOnHand: prod.quantityOnHand },
          create: {
            productId: productRecord.id,
            quantityOnHand: prod.quantityOnHand,
            lowStockThreshold: 5
          }
        });
      }
    }
  }
  console.log('✅ Catalog categories, products, and inventory initialized.');

  // 3b. Product Images
  try {
    const { seedProductImages } = await import('./seedProductImages');
    await seedProductImages();
  } catch (err) {
    console.error('Warning: seedProductImages could not be imported:', err);
  }

  // 4. System Settings
  const settings = [
    { key: 'EDC_NAME', value: 'Entrepreneurship Development Centre, Federal University Dutsin-Ma', isPublic: true },
    { key: 'EDC_SLOGAN', value: 'OUR SKILLS, YOUR SOLUTIONS.', isPublic: true },
    { key: 'EDC_LOCATION', value: 'Federal University Dutsin-Ma, Katsina State, Nigeria', isPublic: true },
    { key: 'EDC_PRIMARY_EMAIL', value: 'edc@fudma.edu.ng', isPublic: true },
    { key: 'EDC_PRIMARY_PHONE', value: '+234 803 695 2915', isPublic: true },
    { key: 'PAYSTACK_CURRENCY', value: 'NGN', isPublic: false },
    { key: 'CAMPUS_DELIVERY_FEE', value: '500.00', isPublic: true },
    { key: 'ALLOW_BANK_TRANSFERS', value: 'true', isPublic: false },
    { key: 'MAINTENANCE_MODE', value: 'false', isPublic: true }
  ];

  for (const s of settings) {
    await prisma.systemSetting.upsert({
      where: { key: s.key },
      update: { value: s.value, isPublic: s.isPublic },
      create: s
    });
  }
  console.log('✅ System settings initialized.');

  // 5. Default Official Accounts
  try {
    const { seedDefaultAccounts } = await import('./seedUsers');
    await seedDefaultAccounts();
  } catch (err) {
    console.error('Warning: seedDefaultAccounts could not be imported:', err);
  }

  console.log('🌟 Official EDC FUDMA database seeding complete.');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
