const { PrismaClient } = require("@prisma/client");
const { Pool } = require("pg");
const { PrismaPg } = require("@prisma/adapter-pg");
require("dotenv").config();

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error("DATABASE_URL is not defined in environment variables");
  process.exit(1);
}

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const GLOBAL_CATEGORIES = [
  {
    name: "Mode & Vetements",
    slug: "mode-vetements",
    icon: "Shirt",
    fields_config: [
      { name: "taille", label: "Taille / Pointure", type: "text", placeholder: "Ex: XL, 42" },
      { name: "couleur", label: "Couleur", type: "text", placeholder: "Ex: Noir, Rouge" },
      { name: "matiere", label: "Matiere", type: "text", placeholder: "Ex: Coton, Jean" },
    ],
  },
  {
    name: "Electronique & Smartphones",
    slug: "electronique-smartphones",
    icon: "Smartphone",
    fields_config: [
      { name: "marque", label: "Marque", type: "text", placeholder: "Ex: Samsung, Apple" },
      { name: "modele", label: "Modele", type: "text", placeholder: "Ex: Galaxy S24" },
      { name: "etat", label: "Etat", type: "text", placeholder: "Ex: Neuf, Occasion" },
    ],
  },
  {
    name: "Informatique & Gaming",
    slug: "informatique-gaming",
    icon: "Laptop",
    fields_config: [
      { name: "processeur", label: "Processeur", type: "text", placeholder: "Ex: Intel i7" },
      { name: "ram", label: "Memoire RAM", type: "text", placeholder: "Ex: 16 Go" },
      { name: "stockage", label: "Stockage", type: "text", placeholder: "Ex: 512 Go SSD" },
    ],
  },
  {
    name: "Beaute & Cosmetiques",
    slug: "beaute-cosmetiques",
    icon: "Sparkles",
    fields_config: [
      { name: "marque", label: "Marque", type: "text", placeholder: "Ex: Nivea" },
      { name: "type_peau", label: "Type de peau", type: "text", placeholder: "Ex: Mixte, Seche" },
      { name: "contenance", label: "Contenance", type: "text", placeholder: "Ex: 250 ml" },
    ],
  },
  {
    name: "Maison & Deco",
    slug: "maison-deco",
    icon: "Home",
    fields_config: [
      { name: "dimensions", label: "Dimensions", type: "text", placeholder: "Ex: 200x150 cm" },
      { name: "matiere", label: "Matiere", type: "text", placeholder: "Ex: Bois, Metal" },
      { name: "couleur", label: "Couleur", type: "text", placeholder: "Ex: Blanc, Beige" },
    ],
  },
  {
    name: "Alimentation & Epicerie",
    slug: "alimentation-epicerie",
    icon: "Apple",
    fields_config: [
      { name: "poids", label: "Poids / Volume", type: "text", placeholder: "Ex: 1 kg, 1.5 L" },
      { name: "origine", label: "Origine", type: "text", placeholder: "Ex: Cameroun" },
      { name: "date_expiration", label: "Date d'expiration", type: "text", placeholder: "Ex: 12/2026" },
    ],
  },
  {
    name: "Sante & Bien-etre",
    slug: "sante-bien-etre",
    icon: "HeartPulse",
    fields_config: [
      { name: "marque", label: "Marque", type: "text", placeholder: "Ex: Vitabiotics" },
      { name: "format", label: "Format", type: "text", placeholder: "Ex: Gelules, Poudre" },
      { name: "quantite", label: "Quantite", type: "text", placeholder: "Ex: Boite de 30" },
    ],
  },
  {
    name: "Bebe & Enfant",
    slug: "bebe-enfant",
    icon: "Baby",
    fields_config: [
      { name: "age", label: "Age recommande", type: "text", placeholder: "Ex: 0-3 ans" },
      { name: "taille", label: "Taille", type: "text", placeholder: "Ex: 6 mois, 8 ans" },
      { name: "matiere", label: "Matiere", type: "text", placeholder: "Ex: Coton" },
    ],
  },
  {
    name: "Auto & Moto",
    slug: "auto-moto",
    icon: "Car",
    fields_config: [
      { name: "marque", label: "Marque", type: "text", placeholder: "Ex: Toyota" },
      { name: "compatibilite", label: "Compatibilite", type: "text", placeholder: "Ex: Corolla 2012" },
      { name: "etat", label: "Etat", type: "text", placeholder: "Ex: Neuf, Occasion" },
    ],
  },
  {
    name: "Sport & Loisirs",
    slug: "sport-loisirs",
    icon: "Dribbble",
    fields_config: [
      { name: "discipline", label: "Discipline", type: "text", placeholder: "Ex: Football, Fitness" },
      { name: "taille", label: "Taille", type: "text", placeholder: "Ex: M, 5" },
      { name: "matiere", label: "Matiere", type: "text", placeholder: "Ex: Polyester" },
    ],
  },
  {
    name: "Bijoux & Accessoires",
    slug: "bijoux-accessoires",
    icon: "Gem",
    fields_config: [
      { name: "matiere", label: "Matiere", type: "text", placeholder: "Ex: Acier inoxydable" },
      { name: "couleur", label: "Couleur", type: "text", placeholder: "Ex: Dore, Argent" },
      { name: "genre", label: "Genre", type: "text", placeholder: "Ex: Femme, Homme, Mixte" },
    ],
  },
  {
    name: "Livres & Fournitures",
    slug: "livres-fournitures",
    icon: "BookOpen",
    fields_config: [
      { name: "auteur", label: "Auteur", type: "text", placeholder: "Ex: Chinua Achebe" },
      { name: "niveau", label: "Niveau", type: "text", placeholder: "Ex: Terminale" },
      { name: "langue", label: "Langue", type: "text", placeholder: "Ex: Francais, Anglais" },
    ],
  },
  {
    name: "Autre",
    slug: "autre",
    icon: "MoreHorizontal",
    fields_config: [],
  },
];

async function main() {
  console.log("Start seeding global categories...");

  for (const category of GLOBAL_CATEGORIES) {
    await prisma.globalCategory.upsert({
      where: { slug: category.slug },
      update: {
        name: category.name,
        icon: category.icon,
        fields_config: category.fields_config,
      },
      create: category,
    });
  }

  console.log(`Seed finished: ${GLOBAL_CATEGORIES.length} categories synced.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
