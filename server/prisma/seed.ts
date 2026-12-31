import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const isProduction = process.env.NODE_ENV === 'production';

  // --- Admin bootstrap ---
  // In production, the initial admin password MUST come from ADMIN_INITIAL_PASSWORD.
  // The seed uses upsert(update: {}) so the password is only ever set on the first
  // run — subsequent deploys never overwrite an existing admin.
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@drinkado.com';
  const initialAdminPassword = process.env.ADMIN_INITIAL_PASSWORD
    || (isProduction ? null : 'admin123456');

  if (!initialAdminPassword) {
    console.log('Skipping admin seed — set ADMIN_INITIAL_PASSWORD to bootstrap.');
  } else {
    const adminPasswordHash = await bcrypt.hash(initialAdminPassword, 12);
    const admin = await prisma.user.upsert({
      where: { email: adminEmail },
      update: {}, // never overwrite an existing admin's password
      create: {
        email: adminEmail,
        passwordHash: adminPasswordHash,
        firstName: 'Admin',
        lastName: 'User',
        role: 'ADMIN',
      },
    });
    console.log('Admin user ensured:', admin.email);
  }

  // --- Demo customer (dev only) ---
  if (!isProduction) {
    const customerPassword = await bcrypt.hash('customer123', 12);
    const customer = await prisma.user.upsert({
      where: { email: 'demo@example.com' },
      update: {},
      create: {
        email: 'demo@example.com',
        passwordHash: customerPassword,
        firstName: 'Demo',
        lastName: 'Customer',
        role: 'CUSTOMER',
        phone: '+1234567890',
      },
    });

    await prisma.address.upsert({
      where: { id: 'demo-address-1' },
      update: {},
      create: {
        id: 'demo-address-1',
        userId: customer.id,
        label: 'Home',
        firstName: 'Demo',
        lastName: 'Customer',
        street: '123 Palm Avenue',
        city: 'Miami',
        state: 'FL',
        postalCode: '33101',
        country: 'US',
        phone: '+1234567890',
        isDefault: true,
      },
    });
  }

  // Create categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'vino-de-coyol' },
      update: {},
      create: {
        name: 'Vino de Coyol',
        nameEs: 'Vino de Coyol',
        slug: 'vino-de-coyol',
        description: 'Palm Wine (Sap)',
        descriptionEs: 'Vino de Palma (Savia)',
        sortOrder: 1,
      },
    }),
    prisma.category.upsert({
      where: { slug: 'palm-spirits' },
      update: {},
      create: {
        name: 'Palm Spirits',
        nameEs: 'Licores de Palma',
        slug: 'palm-spirits',
        description: 'Distilled palm-based spirits crafted from our Vino de Coyol.',
        descriptionEs: 'Licores destilados a base de palma elaborados de nuestro Vino de Coyol.',
        sortOrder: 2,
      },
    }),
    prisma.category.upsert({
      where: { slug: 'cocktails' },
      update: {},
      create: {
        name: 'Cocktails',
        nameEs: 'Cocteles',
        slug: 'cocktails',
        description: 'Signature ready-to-serve beachside cocktails.',
        descriptionEs: 'Cocteles de playa exclusivos listos para servir.',
        sortOrder: 3,
      },
    }),
    prisma.category.upsert({
      where: { slug: 'fruit-wine' },
      update: {},
      create: {
        name: 'Fruit Wine',
        nameEs: 'Vino de Frutas',
        slug: 'fruit-wine',
        description: 'Fruit wines crafted in Guanacaste — coming soon.',
        descriptionEs: 'Vinos de frutas elaborados en Guanacaste — proximamente.',
        sortOrder: 4,
      },
    }),
  ]);

  console.log(`Created ${categories.length} categories`);

  // Create products — real Ado Palm Winery lineup
  const products = await Promise.all([
    // Vino de Coyol
    prisma.product.upsert({
      where: { slug: 'vino-de-coyol-original' },
      update: {},
      create: {
        name: 'Vino de Coyol Original - Pack of 24',
        nameEs: 'Vino de Coyol Original - Paquete de 24',
        slug: 'vino-de-coyol-original',
        description: 'Our flagship natural palm sap wine — sweet, earthy, and probiotic, crafted from naturally fermented palm sap. A national heritage of Costa Rica, perfected since 1979. 4% ABV. Best enjoyed chilled.',
        descriptionEs: 'Nuestro vino de savia de palma insignia — dulce, terroso y probiotico, elaborado de savia de palma fermentada naturalmente. Patrimonio nacional de Costa Rica, perfeccionado desde 1979. 4% ABV. Mejor disfrutar frio.',
        priceUSD: 85,
        priceEUR: 78,
        priceGBP: 67,
        priceCRC: 42500,
        images: ['/images/products/palmwine.jpg'],
        categoryId: categories[0].id,
        sku: 'VC-ORIG-24',
        stock: 100,
        weight: 10,
        abv: 4,
        volumeMl: 355,
        nose: 'Fresh palm sap, coconut water',
        noseEs: 'Savia fresca, agua de coco',
        palate: 'Smooth, creamy, lightly sweet',
        palateEs: 'Suave, cremoso, ligeramente dulce',
        finish: 'Clean probiotic tang',
        finishEs: 'Final probiotico limpio',
        isFeatured: true,
        tags: ['flagship', 'probiotic', 'bestseller'],
      },
    }),
    prisma.product.upsert({
      where: { slug: 'vino-de-coyol-non-alcoholic' },
      update: {},
      create: {
        name: 'Vino de Coyol Non-Alcoholic - Pack of 24',
        nameEs: 'Vino de Coyol Sin Alcohol - Paquete de 24',
        slug: 'vino-de-coyol-non-alcoholic',
        description: 'All the sweet, earthy flavor of our natural palm sap wine with 0% alcohol. All-natural and probiotic — the taste of Costa Rica for everyone.',
        descriptionEs: 'Todo el sabor dulce y terroso de nuestro vino de savia de palma con 0% de alcohol. Totalmente natural y probiotico — el sabor de Costa Rica para todos.',
        priceUSD: 85,
        priceEUR: 78,
        priceGBP: 67,
        priceCRC: 42500,
        images: ['/images/products/palmwine.jpg'],
        categoryId: categories[0].id,
        sku: 'VC-NA-24',
        stock: 100,
        weight: 10,
        abv: 0,
        volumeMl: 355,
        nose: 'Palm sap, coconut water',
        noseEs: 'Savia de palma, agua de coco',
        palate: 'Sweet, creamy, tropical',
        palateEs: 'Dulce, cremoso, tropical',
        finish: 'Crisp and refreshing',
        finishEs: 'Fresco y refrescante',
        tags: ['non-alcoholic', 'probiotic'],
      },
    }),
    // Flavored Vino de Coyol
    prisma.product.upsert({
      where: { slug: 'vino-de-coyol-pineapple' },
      update: {},
      create: {
        name: 'Vino de Coyol Pineapple - Pack of 24',
        nameEs: 'Vino de Coyol Pina - Paquete de 24',
        slug: 'vino-de-coyol-pineapple',
        description: 'Natural palm sap wine infused with pure pineapple — smooth, sweet, and unmistakably tropical. 4% ABV. All-natural and probiotic.',
        descriptionEs: 'Vino de savia de palma natural infusionado con pina pura — suave, dulce e inconfundiblemente tropical. 4% ABV. Totalmente natural y probiotico.',
        priceUSD: 85,
        priceEUR: 78,
        priceGBP: 67,
        priceCRC: 42500,
        images: ['/images/products/palmwine.jpg'],
        categoryId: categories[0].id,
        sku: 'VC-PINE-24',
        stock: 100,
        weight: 10,
        abv: 4,
        volumeMl: 355,
        nose: 'Ripe pineapple, palm sap',
        noseEs: 'Pina madura, savia de palma',
        palate: 'Sweet, juicy, tropical',
        palateEs: 'Dulce, jugoso, tropical',
        finish: 'Clean tropical tang',
        finishEs: 'Toque tropical limpio',
        tags: ['pineapple', 'infusion', 'tropical'],
      },
    }),
    prisma.product.upsert({
      where: { slug: 'vino-de-coyol-mango' },
      update: {},
      create: {
        name: 'Vino de Coyol Mango - Pack of 24',
        nameEs: 'Vino de Coyol Mango - Paquete de 24',
        slug: 'vino-de-coyol-mango',
        description: 'Natural palm sap wine infused with pure mango — rich, juicy, and tropical. 4% ABV. All-natural and probiotic.',
        descriptionEs: 'Vino de savia de palma natural infusionado con mango puro — rico, jugoso y tropical. 4% ABV. Totalmente natural y probiotico.',
        priceUSD: 85,
        priceEUR: 78,
        priceGBP: 67,
        priceCRC: 42500,
        images: ['/images/products/palmwine.jpg'],
        categoryId: categories[0].id,
        sku: 'VC-MANGO-24',
        stock: 100,
        weight: 10,
        abv: 4,
        volumeMl: 355,
        nose: 'Juicy mango, palm sap',
        noseEs: 'Mango jugoso, savia dulce',
        palate: 'Rich, lush, refreshing',
        palateEs: 'Rico, suave, refrescante',
        finish: 'Lingering mango, earthy',
        finishEs: 'Mango persistente, terroso',
        tags: ['mango', 'infusion', 'tropical'],
      },
    }),
    prisma.product.upsert({
      where: { slug: 'vino-de-coyol-passion-fruit' },
      update: {},
      create: {
        name: 'Vino de Coyol Passion Fruit - Pack of 24',
        nameEs: 'Vino de Coyol Maracuya - Paquete de 24',
        slug: 'vino-de-coyol-passion-fruit',
        description: 'Natural palm sap wine infused with pure passion fruit — a bright, tropical twist on the classic. 4% ABV. All-natural and probiotic.',
        descriptionEs: 'Vino de savia de palma natural infusionado con maracuya pura — un giro tropical y vibrante del clasico. 4% ABV. Totalmente natural y probiotico.',
        priceUSD: 85,
        priceEUR: 78,
        priceGBP: 67,
        priceCRC: 42500,
        images: ['/images/products/palmwine.jpg'],
        categoryId: categories[0].id,
        sku: 'VC-PASS-24',
        stock: 100,
        weight: 10,
        abv: 4,
        volumeMl: 355,
        nose: 'Bright passion fruit',
        noseEs: 'Maracuya brillante',
        palate: 'Tangy, vibrant, refreshing',
        palateEs: 'Citrico, vibrante, fresco',
        finish: 'Zesty and clean',
        finishEs: 'Citrico y limpio',
        isFeatured: true,
        tags: ['passion fruit', 'infusion', 'tropical'],
      },
    }),
    // Palm Spirits
    prisma.product.upsert({
      where: { slug: 'el-fuego-de-coyol' },
      update: {},
      create: {
        name: 'El Fuego de Coyol Palm Gin',
        nameEs: 'Gin de Palma El Fuego de Coyol',
        slug: 'el-fuego-de-coyol',
        description: 'A smooth palm gin distilled from our Vino de Coyol — bold character with a warm finish. 35% ABV. The fire behind our signature cocktails.',
        descriptionEs: 'Un gin de palma suave destilado de nuestro Vino de Coyol — caracter audaz con un final calido. 35% ABV. El fuego detras de nuestros cocteles insignia.',
        priceUSD: 49,
        priceEUR: 45,
        priceGBP: 39,
        priceCRC: 24500,
        images: ['/images/products/gin.jpg'],
        categoryId: categories[1].id,
        sku: 'EF-GIN-375',
        stock: 80,
        weight: 2.4,
        abv: 35,
        volumeMl: 375,
        nose: 'Juniper, warm spice, citrus',
        noseEs: 'Enebro, especias, citrico',
        palate: 'Bold, smooth, earthy',
        palateEs: 'Audaz, suave, terroso',
        finish: 'Warm and lingering',
        finishEs: 'Calido y persistente',
        isFeatured: true,
        tags: ['spirit', 'gin', 'premium'],
      },
    }),
    prisma.product.upsert({
      where: { slug: 'el-fuego-de-coyol-50ml' },
      update: {},
      create: {
        name: 'El Fuego de Coyol Palm Gin - 50ml',
        nameEs: 'Gin de Palma El Fuego de Coyol - 50ml',
        slug: 'el-fuego-de-coyol-50ml',
        description: 'A smooth palm gin distilled from our Vino de Coyol — bold character with a warm finish. 35% ABV. The fire behind our signature cocktails.',
        descriptionEs: 'Un gin de palma suave destilado de nuestro Vino de Coyol — caracter audaz con un final calido. 35% ABV. El fuego detras de nuestros cocteles insignia.',
        priceUSD: 2.50,
        priceEUR: 2.30,
        priceGBP: 2.00,
        priceCRC: 1250,
        images: [],
        categoryId: categories[1].id,
        sku: 'EF-GIN-50',
        stock: 100,
        weight: 0.15,
        abv: 35,
        volumeMl: 50,
        tags: ['spirit', 'gin', 'miniature'],
      },
    }),
    // Sunset Cocktails
    prisma.product.upsert({
      where: { slug: 'pineapple-sunset-cocktail' },
      update: {},
      create: {
        name: 'Pineapple Sunset Cocktail - Pack of 24',
        nameEs: 'Coctel Pineapple Sunset - Paquete de 24',
        slug: 'pineapple-sunset-cocktail',
        description: 'Our signature ready-to-serve beachside cocktail — pineapple-infused Vino de Coyol blended with El Fuego de Coyol palm gin. 14% ABV. Pour over ice and own the sunset.',
        descriptionEs: 'Nuestro coctel de playa insignia listo para servir — Vino de Coyol infusionado con pina mezclado con gin de palma El Fuego de Coyol. 14% ABV. Servir sobre hielo y conquista el atardecer.',
        priceUSD: 85,
        priceEUR: 78,
        priceGBP: 67,
        priceCRC: 42500,
        images: ['/images/products/palmwine.jpg'],
        categoryId: categories[2].id,
        sku: 'CT-PINE-24',
        stock: 100,
        weight: 10,
        abv: 14,
        volumeMl: 355,
        nose: 'Pineapple, gin botanicals',
        noseEs: 'Pina, botanicos de gin',
        palate: 'Fruity, smooth, warm kick',
        palateEs: 'Frutal, suave, con fuego',
        finish: 'Warm sunset finish',
        finishEs: 'Final calido de atardecer',
        isFeatured: true,
        tags: ['cocktail', 'signature', 'pineapple'],
      },
    }),
    prisma.product.upsert({
      where: { slug: 'mango-sunset-cocktail' },
      update: {},
      create: {
        name: 'Mango Sunset Cocktail - Pack of 24',
        nameEs: 'Coctel Mango Sunset - Paquete de 24',
        slug: 'mango-sunset-cocktail',
        description: 'Ready-to-serve beachside cocktail — mango-infused Vino de Coyol blended with El Fuego de Coyol palm gin. 14% ABV. Pour over ice and own the sunset.',
        descriptionEs: 'Coctel de playa listo para servir — Vino de Coyol infusionado con mango mezclado con gin de palma El Fuego de Coyol. 14% ABV. Servir sobre hielo y conquista el atardecer.',
        priceUSD: 96,
        priceEUR: 88,
        priceGBP: 76,
        priceCRC: 48000,
        images: ['/images/products/palmwine.jpg'],
        categoryId: categories[2].id,
        sku: 'CT-MANGO-24',
        stock: 100,
        weight: 10,
        abv: 14,
        volumeMl: 355,
        nose: 'Mango, gin botanicals',
        noseEs: 'Mango, botanicos de gin',
        palate: 'Lush, smooth, warming',
        palateEs: 'Exuberante, suave, calido',
        finish: 'Warm sunset finish',
        finishEs: 'Final calido de atardecer',
        tags: ['cocktail', 'signature', 'mango'],
      },
    }),
    prisma.product.upsert({
      where: { slug: 'passion-fruit-sunset-cocktail' },
      update: {},
      create: {
        name: 'Passion Fruit Sunset Cocktail - Pack of 24',
        nameEs: 'Coctel Passion Fruit Sunset - Paquete de 24',
        slug: 'passion-fruit-sunset-cocktail',
        description: 'Ready-to-serve beachside cocktail — passion fruit-infused Vino de Coyol blended with El Fuego de Coyol palm gin. 14% ABV. Pour over ice and own the sunset.',
        descriptionEs: 'Coctel de playa listo para servir — Vino de Coyol infusionado con maracuya mezclado con gin de palma El Fuego de Coyol. 14% ABV. Servir sobre hielo y conquista el atardecer.',
        priceUSD: 96,
        priceEUR: 88,
        priceGBP: 76,
        priceCRC: 48000,
        images: ['/images/products/palmwine.jpg'],
        categoryId: categories[2].id,
        sku: 'CT-PASS-24',
        stock: 100,
        weight: 10,
        abv: 14,
        volumeMl: 355,
        nose: 'Passion fruit, gin botanicals',
        noseEs: 'Maracuya, botanicos de gin',
        palate: 'Tangy, smooth, warming',
        palateEs: 'Citrico, suave, calido',
        finish: 'Warm sunset finish',
        finishEs: 'Final calido de atardecer',
        tags: ['cocktail', 'signature', 'passion fruit'],
      },
    }),
    // Fruit Wines
    prisma.product.upsert({
      where: { slug: 'ado-pineapple-fruit-wine' },
      update: {},
      create: {
        name: 'Ado Pineapple Fruit Wine',
        nameEs: 'Vino de Piña Ado',
        slug: 'ado-pineapple-fruit-wine',
        description: 'Experience the vibrant taste of the tropics with Ado Pineapple Fruit Wine. A delightful balance of tropical sweetness, fruity aromas and refreshing acidity. Perfect for celebrations, elegant dining and relaxing moments. 12% ABV.',
        descriptionEs: 'Disfruta el sabor vibrante de los trópicos con el Vino de Piña Ado. Un delicioso equilibrio de dulzura tropical, aromas frutales y acidez refrescante. Perfecto para celebraciones, cenas elegantes y momentos de relax. 12% ABV.',
        priceUSD: 14.99,
        priceEUR: 13.80,
        priceGBP: 11.80,
        priceCRC: 7495,
        images: ['/images/products/pineapple-fruit-wine.jpg'],
        categoryId: categories[3].id,
        sku: 'FW-PINE-750',
        stock: 100,
        weight: 1.3,
        abv: 12,
        volumeMl: 750,
        tags: ['fruit wine', 'pineapple', 'tropical'],
      },
    }),
    prisma.product.upsert({
      where: { slug: 'ado-watermelon-fruit-wine' },
      update: {},
      create: {
        name: 'Ado Watermelon Fruit Wine',
        nameEs: 'Vino de Sandía Ado',
        slug: 'ado-watermelon-fruit-wine',
        description: 'Discover the refreshing essence of watermelon in every sip of Ado Watermelon Fruit Wine. Light, fruity and delightfully smooth, with a naturally inspired sweetness. Best enjoyed chilled, shared with friends or paired with your favorite meals. 12% ABV.',
        descriptionEs: 'Descubre la esencia refrescante de la sandía en cada sorbo del Vino de Sandía Ado. Ligero, frutal y deliciosamente suave, con una dulzura de inspiración natural. Mejor disfrutar frío, compartido con amigos o acompañando tus comidas favoritas. 12% ABV.',
        priceUSD: 14.99,
        priceEUR: 13.80,
        priceGBP: 11.80,
        priceCRC: 7495,
        images: ['/images/products/watermelon-fruit-wine.jpg'],
        categoryId: categories[3].id,
        sku: 'FW-WMEL-750',
        stock: 100,
        weight: 1.3,
        abv: 12,
        volumeMl: 750,
        tags: ['fruit wine', 'watermelon', 'tropical'],
      },
    }),
    prisma.product.upsert({
      where: { slug: 'ado-coyol-fruit-wine' },
      update: {},
      create: {
        name: 'Ado Coyol Fruit Wine',
        nameEs: 'Vino de Coyol Ado',
        slug: 'ado-coyol-fruit-wine',
        description: 'Discover the exotic taste of the tropics with Ado Coyol Fruit Wine. Inspired by the unique coyol palm fruit, offering a distinctive tropical flavor and smooth finish. An exceptional wine for adventurous palates, special occasions and unforgettable moments. 12% ABV.',
        descriptionEs: 'Descubre el sabor exótico de los trópicos con el Vino de Coyol Ado. Inspirado en el único fruto de la palma coyol, ofrece un sabor tropical distintivo y un final suave. Un vino excepcional para paladares aventureros, ocasiones especiales y momentos inolvidables. 12% ABV.',
        priceUSD: 14.99,
        priceEUR: 13.80,
        priceGBP: 11.80,
        priceCRC: 7495,
        images: ['/images/products/coyol-fruit-wine.jpg'],
        categoryId: categories[3].id,
        sku: 'FW-COY-750',
        stock: 100,
        weight: 1.3,
        abv: 12,
        volumeMl: 750,
        tags: ['fruit wine', 'coyol', 'tropical'],
      },
    }),
  ]);

  console.log(`Created ${products.length} products`);

  // Create shipping zones — replace seeded zones so redeploys don't stack duplicates
  const seededZoneNames = [
    'United States', 'Canada', 'United Kingdom',
    'European Union', 'Costa Rica', 'Mexico & Central America',
  ];
  const removedZones = await prisma.shippingZone.deleteMany({
    where: { name: { in: seededZoneNames } },
  });
  if (removedZones.count > 0) {
    console.log(`Replaced ${removedZones.count} existing seeded shipping zones`);
  }

  const zones = await Promise.all([
    prisma.shippingZone.create({
      data: {
        name: 'United States',
        countries: ['US'],
        baseCost: 9.99,
        perKgCost: 2.50,
        currency: 'USD',
        estimatedDays: '3-5 business days',
      },
    }),
    prisma.shippingZone.create({
      data: {
        name: 'Canada',
        countries: ['CA'],
        baseCost: 14.99,
        perKgCost: 3.50,
        currency: 'USD',
        estimatedDays: '5-7 business days',
      },
    }),
    prisma.shippingZone.create({
      data: {
        name: 'United Kingdom',
        countries: ['GB'],
        baseCost: 12.99,
        perKgCost: 3.00,
        currency: 'GBP',
        estimatedDays: '7-10 business days',
      },
    }),
    prisma.shippingZone.create({
      data: {
        name: 'European Union',
        countries: ['DE', 'FR', 'ES', 'IT', 'NL', 'BE', 'PT', 'AT', 'IE', 'FI', 'GR'],
        baseCost: 14.99,
        perKgCost: 3.50,
        currency: 'EUR',
        estimatedDays: '7-12 business days',
      },
    }),
    prisma.shippingZone.create({
      data: {
        name: 'Costa Rica',
        countries: ['CR'],
        baseCost: 8500,
        perKgCost: 2100,
        currency: 'CRC',
        estimatedDays: '7-10 business days',
      },
    }),
    prisma.shippingZone.create({
      data: {
        name: 'Mexico & Central America',
        countries: ['MX', 'GT', 'BZ', 'HN', 'SV', 'NI', 'PA'],
        baseCost: 19.99,
        perKgCost: 4.50,
        currency: 'USD',
        estimatedDays: '10-15 business days',
      },
    }),
  ]);

  console.log(`Created ${zones.length} shipping zones`);

  // Remove legacy demo catalog (products + categories no longer sold)
  const legacySkus = [
    'ACC-CALAB-4', 'PS-OGOG-500', 'PW-FRESH-5L', 'PS-BRANDY-700',
    'PO-RED-1L', 'PW-AGED-750', 'PO-RED-500', 'PW-FRESH-1L',
  ];
  const legacyCategorySlugs = ['palm-wine', 'palm-oil', 'palm-accessories'];
  try {
    const removedProducts = await prisma.product.deleteMany({ where: { sku: { in: legacySkus } } });
    const removedCategories = await prisma.category.deleteMany({ where: { slug: { in: legacyCategorySlugs } } });
    if (removedProducts.count || removedCategories.count) {
      console.log(`Cleaned up ${removedProducts.count} legacy products, ${removedCategories.count} legacy categories`);
    }
  } catch (err) {
    console.warn('Legacy catalog cleanup skipped:', err);
  }

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
