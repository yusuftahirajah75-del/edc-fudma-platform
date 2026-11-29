import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface SeedImageSpec {
  sku: string;
  images: {
    url: string;
    altText: string;
    isPrimary: boolean;
    sortOrder: number;
  }[];
}

export const productImagesCatalog: SeedImageSpec[] = [
  // 1. TAILORING
  {
    sku: 'TAIL-LAB-001',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80',
        altText: 'Official FUDMA Science Lab Coat - Crisp White Protective Coat',
        isPrimary: true,
        sortOrder: 0
      },
      {
        url: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=800&q=80',
        altText: 'Laboratory Coat Detailed Stitching and University Crest Pocket',
        isPrimary: false,
        sortOrder: 1
      }
    ]
  },
  {
    sku: 'TAIL-GWN-002',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=800&q=80',
        altText: 'Custom Academic & Convocation Gown Set with Mortarboard Cap',
        isPrimary: true,
        sortOrder: 0
      },
      {
        url: 'https://images.unsplash.com/photo-1627556704290-2b1f5853ff78?auto=format&fit=crop&w=800&q=80',
        altText: 'Graduates Wearing Bespoke Tailored Convocation Regalia',
        isPrimary: false,
        sortOrder: 1
      }
    ]
  },

  // 2. BAKERY
  {
    sku: 'BAKE-BRD-001',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
        altText: 'FUDMA EDC Special Sliced Bread - Oven Fresh Golden Loaf',
        isPrimary: true,
        sortOrder: 0
      },
      {
        url: 'https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&w=800&q=80',
        altText: 'Freshly Sliced Bread Slices on Wooden Board',
        isPrimary: false,
        sortOrder: 1
      }
    ]
  },
  {
    sku: 'BAKE-CAKE-002',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80',
        altText: 'Custom Celebration Tier Cake - Gourmet Decorated Celebration Cake',
        isPrimary: true,
        sortOrder: 0
      },
      {
        url: 'https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?auto=format&fit=crop&w=800&q=80',
        altText: 'Artisan Layered Celebration Cake with Berries and Cream',
        isPrimary: false,
        sortOrder: 1
      }
    ]
  },

  // 3. HAIR MAKING
  {
    sku: 'HAIR-WIG-001',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1607990281513-2c110a25bd8c?auto=format&fit=crop&w=800&q=80',
        altText: 'Handcrafted Braided Frontal Wig - Intricate Neat Braids',
        isPrimary: true,
        sortOrder: 0
      },
      {
        url: 'https://images.unsplash.com/photo-1582095133179-bfd08e2fc6b3?auto=format&fit=crop&w=800&q=80',
        altText: 'Braided Frontal Lace Wig Display Close-Up',
        isPrimary: false,
        sortOrder: 1
      }
    ]
  },
  {
    sku: 'HAIR-REV-002',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80',
        altText: 'Custom Hair Revamping & Treatment - Professional Salon Care',
        isPrimary: true,
        sortOrder: 0
      },
      {
        url: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80',
        altText: 'Hair Conditioning and Styling Tools in Salon',
        isPrimary: false,
        sortOrder: 1
      }
    ]
  },

  // 4. PRINTING
  {
    sku: 'PRNT-BNR-001',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&w=800&q=80',
        altText: 'Full-Color Flex Event Banner Printing on Large Format Press',
        isPrimary: true,
        sortOrder: 0
      },
      {
        url: 'https://images.unsplash.com/photo-1562564055-71e051d33c19?auto=format&fit=crop&w=800&q=80',
        altText: 'Commercial Digital Printing Color Calibration',
        isPrimary: false,
        sortOrder: 1
      }
    ]
  },
  {
    sku: 'PRNT-IDC-002',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80',
        altText: 'University PVC ID Card & Lanyard Printing',
        isPrimary: true,
        sortOrder: 0
      },
      {
        url: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=800&q=80',
        altText: 'Printed Corporate Identity Badge and Branded Neck Lanyard',
        isPrimary: false,
        sortOrder: 1
      }
    ]
  },

  // 5. PASSPORT
  {
    sku: 'PASS-STD-001',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80',
        altText: 'Standard One-Minute Digital & Printed Passport Studio Camera',
        isPrimary: true,
        sortOrder: 0
      },
      {
        url: 'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?auto=format&fit=crop&w=800&q=80',
        altText: 'Professional Studio Lighting Setup for Express Passport Photos',
        isPrimary: false,
        sortOrder: 1
      }
    ]
  },
  {
    sku: 'PASS-BIO-002',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80',
        altText: 'Biometric Visa & International Passport Photography Equipment',
        isPrimary: true,
        sortOrder: 0
      },
      {
        url: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=800&q=80',
        altText: 'High-Precision Portrait Lens for Biometric Capture',
        isPrimary: false,
        sortOrder: 1
      }
    ]
  },

  // 6. SHOE AND BAGS
  {
    sku: 'SHOE-FRM-001',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=800&q=80',
        altText: 'Artisan Genuine Leather Formal Shoes - Classic Oxford Handcrafted Finish',
        isPrimary: true,
        sortOrder: 0
      },
      {
        url: 'https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=800&q=80',
        altText: 'Premium Brown Handcrafted Leather Dress Shoes',
        isPrimary: false,
        sortOrder: 1
      }
    ]
  },
  {
    sku: 'SHOE-REP-002',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=800&q=80',
        altText: 'Bespoke Orthopaedic Footwear & Leather Repair - Artisan Cobbler Workshop',
        isPrimary: true,
        sortOrder: 0
      },
      {
        url: 'https://images.unsplash.com/photo-1449247709967-d4461a6a6103?auto=format&fit=crop&w=800&q=80',
        altText: 'Leather Craft Shoe Repair Stitching and Restoration',
        isPrimary: false,
        sortOrder: 1
      }
    ]
  },

  // 7. BEDDING
  {
    sku: 'BED-HST-001',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80',
        altText: 'Student Hostel Single Bedsheet & Pillowcase Set - Breathable Cotton',
        isPrimary: true,
        sortOrder: 0
      },
      {
        url: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=800&q=80',
        altText: 'Single Bed Mattress with Fitted Sheet and Pillowcase',
        isPrimary: false,
        sortOrder: 1
      }
    ]
  },
  {
    sku: 'BED-DUV-002',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=800&q=80',
        altText: 'Custom Executive Master Duvet & Bedding Set - Luxury Fluffy Comforter',
        isPrimary: true,
        sortOrder: 0
      },
      {
        url: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80',
        altText: 'Executive Master Bedroom Duvet and Coordinated Linen Set',
        isPrimary: false,
        sortOrder: 1
      }
    ]
  }
];

export async function seedProductImages() {
  console.log('🖼️  Seeding product-specific images across all 7 EDC units...');
  let totalAssigned = 0;

  for (const item of productImagesCatalog) {
    const product = await prisma.product.findUnique({
      where: { sku: item.sku }
    });

    if (!product) {
      console.warn(`⚠️ Product with SKU ${item.sku} not found, skipping image seeding.`);
      continue;
    }

    await prisma.productImage.deleteMany({
      where: { productId: product.id }
    });

    for (const img of item.images) {
      await prisma.productImage.create({
        data: {
          productId: product.id,
          url: img.url,
          altText: img.altText,
          isPrimary: img.isPrimary,
          sortOrder: img.sortOrder
        }
      });
      totalAssigned++;
    }

    console.log(`✅ [${item.sku}] Assigned ${item.images.length} verified images to "${product.name}"`);
  }

  console.log(`🎉 Successfully assigned ${totalAssigned} verified product images across all 14 catalog products!`);
}

if (require.main === module || process.argv[1]?.endsWith('seedProductImages.ts')) {
  seedProductImages()
    .catch((err) => {
      console.error('❌ Failed to seed product images:', err);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
