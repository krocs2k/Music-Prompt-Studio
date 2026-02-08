import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  // Create admin user (john@doe.com) with coins
  const adminPassword = await bcrypt.hash('johndoe123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'john@doe.com' },
    update: { coins: 100 }, // Give admin 100 coins
    create: {
      email: 'john@doe.com',
      name: 'John Doe',
      password: adminPassword,
      isAdmin: true,
      coins: 100, // Initial coins for testing
    },
  });
  console.log('Admin user created:', admin.email, '- Coins:', admin.coins);

  // Create preset templates
  const presets = [
    {
      name: 'Streaming Pop Hit',
      description: 'Optimized for streaming platforms with catchy hooks and modern production',
      category: 'Streaming Hit',
      rawIdea: 'Upbeat summer anthem with infectious hooks, tropical vibes, and sing-along chorus perfect for beach parties and road trips',
      mode: 'Hit Song (Vocal)',
      genre: 'Synth-pop',
      genreLock: false,
      commercialIntent: 'Streaming Hit',
      variationCount: 5,
      variationFocus: 'Arrangement',
      referenceStrength: 'Balanced',
      artifactSafe: true,
      stemSafe: true,
      dialogueSafe: false,
    },
    {
      name: 'Film Trailer Epic',
      description: 'Dramatic orchestral underscore for cinematic trailers',
      category: 'Film Trailer',
      rawIdea: 'Epic orchestral build with dramatic strings, powerful brass hits, and thunderous percussion for action-packed movie trailer',
      mode: 'Film/TV Cue (Underscore)',
      genre: 'Modern Classical',
      genreLock: true,
      commercialIntent: 'Film Trailer',
      variationCount: 3,
      variationFocus: 'Texture',
      referenceStrength: 'Strong',
      artifactSafe: true,
      stemSafe: true,
      dialogueSafe: true,
    },
    {
      name: 'TV Commercial Underscore',
      description: 'Clean, dialogue-safe background music for commercials',
      category: 'Sync (TV/Film)',
      rawIdea: 'Bright, optimistic instrumental with light percussion and uplifting melodies, perfect for lifestyle brand commercials',
      mode: 'Instrumental-Only',
      genre: 'EDM',
      genreLock: false,
      commercialIntent: 'Commercial/Ad',
      variationCount: 4,
      variationFocus: 'Mix',
      referenceStrength: 'Subtle',
      artifactSafe: true,
      stemSafe: true,
      dialogueSafe: true,
    },
    {
      name: 'Hip Hop Radio Single',
      description: 'Radio-ready hip hop track with commercial appeal',
      category: 'Radio',
      rawIdea: 'Hard-hitting hip hop beat with 808 bass, crispy hi-hats, confident bars about success and ambition',
      mode: 'Hit Song (Vocal)',
      genre: 'Trap',
      genreLock: true,
      commercialIntent: 'Radio',
      variationCount: 4,
      variationFocus: 'Groove',
      referenceStrength: 'Balanced',
      artifactSafe: true,
      stemSafe: true,
      dialogueSafe: false,
    },
    {
      name: 'Artist Demo Showcase',
      description: 'Versatile template for showcasing vocal range and artistry',
      category: 'Artist Demo',
      rawIdea: 'Emotional ballad with dynamic range, showcasing vocal power from intimate verses to powerful chorus climax',
      mode: 'Hit Song (Vocal)',
      genre: 'R&B',
      genreLock: false,
      commercialIntent: 'Artist Demo',
      variationCount: 3,
      variationFocus: 'Harmony',
      referenceStrength: 'Balanced',
      artifactSafe: true,
      stemSafe: true,
      dialogueSafe: false,
    },
    {
      name: 'Podcast Intro Music',
      description: 'Short, memorable intro for podcast branding',
      category: 'Background Music',
      rawIdea: 'Energetic 30-second instrumental intro with memorable hook, modern production, and clear space for voice-over',
      mode: 'Instrumental-Only',
      genre: 'Indie Pop',
      genreLock: false,
      commercialIntent: 'Podcast Intro',
      variationCount: 5,
      variationFocus: 'Arrangement',
      referenceStrength: 'Subtle',
      artifactSafe: true,
      stemSafe: true,
      dialogueSafe: true,
    },
    {
      name: 'Lo-fi Study Beats',
      description: 'Chill, instrumental background music for focus and relaxation',
      category: 'Background Music',
      rawIdea: 'Mellow lo-fi hip hop with jazzy chords, vinyl crackle, smooth bass, and laid-back drums for studying and relaxation',
      mode: 'Instrumental-Only',
      genre: 'Lofi Hip Hop',
      genreLock: true,
      commercialIntent: 'Background Music',
      variationCount: 6,
      variationFocus: 'Texture',
      referenceStrength: 'Balanced',
      artifactSafe: true,
      stemSafe: true,
      dialogueSafe: true,
    },
    {
      name: 'Rock Radio Hit',
      description: 'Stadium-ready rock anthem with mainstream appeal',
      category: 'Radio',
      rawIdea: 'Anthemic rock track with powerful guitar riffs, driving drums, singalong chorus, and arena-ready energy',
      mode: 'Hit Song (Vocal)',
      genre: 'Classic Rock',
      genreLock: true,
      commercialIntent: 'Radio',
      variationCount: 4,
      variationFocus: 'Groove',
      referenceStrength: 'Strong',
      artifactSafe: true,
      stemSafe: true,
      dialogueSafe: false,
    },
    {
      name: 'EDM Festival Banger',
      description: 'High-energy electronic track for festival main stages',
      category: 'Streaming Hit',
      rawIdea: 'Massive EDM drop with saw bass, euphoric melodies, build-up tension, and festival-crushing energy',
      mode: 'Instrumental-Only',
      genre: 'EDM',
      genreLock: true,
      commercialIntent: 'Streaming Hit',
      variationCount: 5,
      variationFocus: 'Texture',
      referenceStrength: 'Strong',
      artifactSafe: true,
      stemSafe: true,
      dialogueSafe: false,
    },
    {
      name: 'Cinematic Ambient',
      description: 'Atmospheric underscore for film and documentary',
      category: 'Sync (TV/Film)',
      rawIdea: 'Ethereal ambient soundscape with evolving textures, subtle melodies, and cinematic atmosphere for contemplative scenes',
      mode: 'Film/TV Cue (Underscore)',
      genre: 'Atmospheric',
      genreLock: false,
      commercialIntent: 'Sync (TV/Film)',
      variationCount: 3,
      variationFocus: 'Harmony',
      referenceStrength: 'Subtle',
      artifactSafe: true,
      stemSafe: true,
      dialogueSafe: true,
    },
  ];

  for (const preset of presets) {
    await prisma.preset.upsert({
      where: { name: preset.name },
      update: {},
      create: preset,
    });
    console.log('Preset created:', preset.name);
  }

  // Create subscription plans
  const plans = [
    {
      name: 'Starter',
      description: 'Perfect for hobbyists and casual creators exploring music generation',
      price: 9.99,
      monthlyCoins: 50,
      stripePriceId: process.env.STRIPE_STARTER_PRICE_ID || null,
      isActive: true,
      displayOrder: 1,
      isMostPopular: false,
    },
    {
      name: 'Pro',
      description: 'Ideal for active musicians and content creators producing regularly',
      price: 29.99,
      monthlyCoins: 200,
      stripePriceId: process.env.STRIPE_PRO_PRICE_ID || null,
      isActive: true,
      displayOrder: 2,
      isMostPopular: true,
    },
    {
      name: 'Enterprise',
      description: 'For professional studios and agencies with high-volume needs',
      price: 99.99,
      monthlyCoins: 1000,
      stripePriceId: process.env.STRIPE_ENTERPRISE_PRICE_ID || null,
      isActive: true,
      displayOrder: 3,
      isMostPopular: false,
    },
  ];

  for (const plan of plans) {
    await prisma.plan.upsert({
      where: { name: plan.name },
      update: {
        description: plan.description,
        price: plan.price,
        monthlyCoins: plan.monthlyCoins,
        isActive: plan.isActive,
        displayOrder: plan.displayOrder,
        isMostPopular: plan.isMostPopular,
      },
      create: plan,
    });
    console.log('Plan created:', plan.name);
  }

  console.log('Seed completed!');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
