import { PrismaClient, Concentration } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const fragrances = [
  { name: "Sauvage", brand: "Dior", concentration: Concentration.EDP, year: 2018, description: "Fresh and raw, with a radically fresh accord.", notesData: { top: ["Bergamot", "Pepper"], middle: ["Lavender", "Pink Pepper", "Vetiver"], base: ["Ambroxan", "Cedar", "Labdanum"] } },
  { name: "Bleu de Chanel", brand: "Chanel", concentration: Concentration.EDP, year: 2010, description: "A woody, aromatic fragrance for the man who defies convention.", notesData: { top: ["Citrus", "Mint", "Pink Pepper", "Grapefruit"], middle: ["Ginger", "Nutmeg", "Jasmine", "Iso E Super"], base: ["Incense", "Vetiver", "Cedar", "Sandalwood", "Patchouli", "Labdanum", "White Musk"] } },
  { name: "La Vie Est Belle", brand: "Lancôme", concentration: Concentration.EDP, year: 2012, description: "A sweet floral gourmand, a declaration of happiness.", notesData: { top: ["Blackcurrant", "Pear"], middle: ["Iris", "Jasmine", "Orange Blossom"], base: ["Praline", "Vanilla", "Patchouli", "Sandalwood"] } },
  { name: "Aventus", brand: "Creed", concentration: Concentration.PARFUM, year: 2010, description: "A fruity chypre celebrating strength, success and power.", notesData: { top: ["Pineapple", "Bergamot", "Black Currant", "Apple"], middle: ["Birch", "Patchouli", "Moroccan Jasmine", "Rose"], base: ["Musk", "Oak Moss", "Ambergris", "Vanilla"] } },
  { name: "Black Opium", brand: "Yves Saint Laurent", concentration: Concentration.EDP, year: 2014, description: "Addictive and rock'n'roll, a coffee and vanilla hit.", notesData: { top: ["Pink Pepper", "Orange Blossom", "Pear"], middle: ["Coffee", "Jasmine", "Bitter Almond"], base: ["Patchouli", "Vanilla", "Cedar", "Cashmere Wood"] } },
  { name: "Oud Wood", brand: "Tom Ford", concentration: Concentration.EDP, year: 2007, description: "Rare oud wood blended with sandalwood and rosewood.", notesData: { top: ["Oud", "Rosewood", "Cardamom"], middle: ["Sandalwood", "Vetiver", "Tonka Bean"], base: ["Vanilla", "Amber", "Musk"] } },
  { name: "Acqua di Gio", brand: "Giorgio Armani", concentration: Concentration.EDT, year: 1996, description: "A fresh aquatic fragrance, born from the sea.", notesData: { top: ["Lime", "Lemon", "Bergamot", "Neroli", "Green Tangerine"], middle: ["Jasmine", "Calone", "Cyclamen", "Rosemary", "Persimmon"], base: ["White Musk", "Cedar", "Oakmoss", "Patchouli"] } },
  { name: "Flowerbomb", brand: "Viktor & Rolf", concentration: Concentration.EDP, year: 2005, description: "An explosion of flowers in a floral Oriental fragrance.", notesData: { top: ["Tea", "Bergamot", "Osmanthus", "Freesia"], middle: ["Cattleya Orchid", "Rose", "Jasmine", "Freesia"], base: ["Patchouli", "Musk", "Amber", "Vanilla"] } },
];

async function main() {
  console.log("Seeding database...");

  for (const fragrance of fragrances) {
    await prisma.fragrance.upsert({
      where: { id: fragrance.name.toLowerCase().replace(/\s/g, "-") + "-" + fragrance.brand.toLowerCase().replace(/\s/g, "-") },
      update: {},
      create: {
        id: fragrance.name.toLowerCase().replace(/\s/g, "-") + "-" + fragrance.brand.toLowerCase().replace(/\s/g, "-"),
        ...fragrance,
      },
    });
  }

  const demoPassword = await bcrypt.hash("password123", 12);

  const demoUser = await prisma.user.upsert({
    where: { email: "demo@osmotekamd.com" },
    update: {},
    create: {
      email: "demo@osmotekamd.com",
      username: "demo_seller",
      passwordHash: demoPassword,
      profile: {
        create: {
          displayName: "Демо‑продавец",
          bio: "Парфюмерный энтузиаст, делюсь коллекцией.",
          city: "Chișinău",
          emailVerified: true,
          rating: 4.8,
          ratingCount: 24,
        },
      },
    },
  });

  const allFragrances = await prisma.fragrance.findMany();

  for (let i = 0; i < 3; i++) {
    const frag = allFragrances[i];
    await prisma.listing.create({
      data: {
        type: i % 2 === 0 ? "BOTTLE_REMAINDER" : "DECANT",
        status: "ACTIVE",
        volumeTotalMl: 100,
        volumeRemainingMl: i === 0 ? 85 : i === 1 ? 50 : 10,
        price: i === 0 ? 4500 : i === 1 ? 2200 : 500,
        hasBox: i % 2 === 0,
        hasCap: true,
        hasReceipt: i === 0,
        description: `Отличное состояние, ${i === 0 ? "куплено в прошлом году" : "почти не пользовался"}. Оригинал.`,
        fragranceId: frag.id,
        sellerId: demoUser.id,
      },
    });
  }

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
