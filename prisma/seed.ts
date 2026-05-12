import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const CATEGORIES = [
  { name: 'Mode & Vêtements', slug: 'mode-vetements', icon: 'Shirt' },
  { name: 'Électronique & Smartphones', slug: 'electronique-smartphones', icon: 'Smartphone' },
  { name: 'Beauté & Cosmétiques', slug: 'beaute-cosmetiques', icon: 'Sparkles' },
  { name: 'Maison & Déco', slug: 'maison-deco', icon: 'Home' },
  { name: 'Alimentation & Épicerie', slug: 'alimentation-epicerie', icon: 'Apple' },
  { name: 'Sport & Loisirs', slug: 'sport-loisirs', icon: 'Dribbble' },
  { name: 'Auto & Moto', slug: 'auto-moto', icon: 'Car' },
  { name: 'Bébé & Enfant', slug: 'bebe-enfant', icon: 'Baby' },
  { name: 'Autre', slug: 'autre', icon: 'MoreHorizontal' },
];

async function main() {
  console.log('🌱 Start seeding global categories...');
  
  for (const cat of CATEGORIES) {
    await prisma.globalCategory.upsert({
      where: { slug: cat.slug },
      update: {},
      create: {
        name: cat.name,
        slug: cat.slug,
        icon: cat.icon,
      },
    });
  }
  
  console.log('✅ Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

