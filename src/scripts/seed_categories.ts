import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const globalCategories = [
  {
    name: "Mode & Beauté",
    slug: "mode-beaute",
    icon: "ShoppingBag",
    fields_config: [
      { name: "taille", label: "Taille / Pointure", type: "text", placeholder: "Ex: XL, 42..." },
      { name: "matiere", label: "Matière", type: "text", placeholder: "Ex: Coton, Cuir..." },
      { name: "couleur", label: "Couleur", type: "text", placeholder: "Ex: Noir, Rouge..." }
    ]
  },
  {
    name: "Électronique",
    slug: "electronique",
    icon: "Smartphone",
    fields_config: [
      { name: "marque", label: "Marque", type: "text", placeholder: "Ex: Samsung, Apple..." },
      { name: "modele", label: "Modèle", type: "text", placeholder: "Ex: Galaxy S24..." },
      { name: "garantie", label: "Garantie (mois)", type: "number", placeholder: "Ex: 12" }
    ]
  },
  {
    name: "Maison & Déco",
    slug: "maison-deco",
    icon: "Home",
    fields_config: [
      { name: "dimensions", label: "Dimensions", type: "text", placeholder: "Ex: 200x150 cm" },
      { name: "poids", label: "Poids (kg)", type: "number", placeholder: "Ex: 5" }
    ]
  },
  {
    name: "Alimentation",
    slug: "alimentation",
    icon: "Utensils",
    fields_config: [
      { name: "contenance", label: "Contenance / Volume", type: "text", placeholder: "Ex: 1.5L, 500g" },
      { name: "date_expiration", label: "Date d'expiration", type: "text", placeholder: "Ex: 12/2026" }
    ]
  }
];

async function main() {
  console.log("Seeding global categories...");
  for (const cat of globalCategories) {
    await prisma.globalCategory.upsert({
      where: { slug: cat.slug },
      update: { fields_config: cat.fields_config, icon: cat.icon },
      create: cat
    });
    console.log(`- ${cat.name} added/updated`);
  }
  console.log("Done!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
