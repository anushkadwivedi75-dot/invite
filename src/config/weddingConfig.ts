/**
 * CENTRALIZED WEDDING DATA CONFIGURATION
 * =====================================
 * Vaishali & Rishabh · Dreamy Mountain & Uttarakhand North Indian Wedding
 * Jim Corbett National Park · 30th – 31st January 2027
 *
 * All text, event timings, coordinates, images, and audio paths are configured here.
 * Swap custom illustrations and photos into the clearly labeled placeholder slots below.
 */

export interface EventDetail {
  id: string;
  name: string;
  subTitle: string;
  hindiTitle: string;
  date: string;
  time: string;
  venueArea: string;
  dressCode: string;
  description: string;
  themeColor: string;
  icon: string;
  vibes: string[];
}

export interface LocalSpot {
  name: string;
  category: string;
  tag: 'PAHADI SPECIAL' | 'SWEET' | 'VEG' | 'CAFE' | 'NATURE' | 'SPIRITUAL';
  description: string;
  recommendation: string;
  distance: string;
  mapLink: string;
}

export interface TravelOption {
  mode: string;
  icon: string;
  title: string;
  route: string;
  duration: string;
  description: string;
  tip: string;
  actionLabel?: string;
  actionUrl?: string;
}

export interface StoryMilestone {
  id: string;
  year: string;
  title: string;
  location: string;
  story: string;
  distanceKm: number;
  highlight: string;
  imagePlaceholder?: string;
}

export interface ScavengerItem {
  id: string;
  title: string;
  hint: string;
  locationName: string;
}

export const WEDDING_DATA = {
  // Couple Information
  couple: {
    bride: {
      firstName: "Vaishali",
      lastName: "Shukla",
      fullName: "Vaishali Shukla",
      hindiName: "वैशाली",
      hindiFullName: "वैशाली शुक्ला",
      fatherName: "Satish Shukla",
      motherName: "Ranju Shukla",
      parentsLine: "Daughter of Smt. Ranju Shukla & Shri Satish Shukla",
      hindiParentsLine: "सुपुत्री: श्रीमती रंजू शुक्ला एवं श्री सतीश शुक्ला",
      hometown: "Kanpur, Uttar Pradesh",
      hometownTagline: "From the cultural heart of Kanpur to the misty mountain peaks",
      shortBio: "Architect of laughter, chai aficionado & mountain trekker",
      avatarPlaceholder: "[PLACEHOLDER: Bride Portrait / Avatar]",
    },
    groom: {
      firstName: "Rishabh",
      lastName: "Agrawal",
      fullName: "Rishabh Agrawal",
      hindiName: "ऋषभ",
      hindiFullName: "ऋषभ अग्रवाल",
      fatherName: "Sudhir Agarwal",
      motherName: "Ruchi Agarwal",
      parentsLine: "Son of Smt. Ruchi Agarwal & Shri Sudhir Agarwal",
      hindiParentsLine: "सुपुत्र: श्रीमती रुचि अग्रवाल एवं श्री सुधीर अग्रवाल",
      hometown: "Bulandshahr, Uttar Pradesh",
      hometownTagline: "From the historic avenues of Bulandshahr to the serene Corbett valleys",
      shortBio: "Explorer of trails, playlist curator & bonfire storyteller",
      avatarPlaceholder: "[PLACEHOLDER: Groom Portrait / Avatar]",
    },
    hashtag: "#VaishaliGotRishabhed",
    friendsThemeTitle: "The One in the Mountains",
  },

  // Dates & Venue
  eventDate: {
    startDate: "2027-01-30",
    endDate: "2027-01-31",
    displayDates: "30th – 31st January 2027",
    hindiDates: "३० – ३१ जनवरी २०२७",
    daysCount: 2,
    isoTimestamp: "2027-01-30T11:00:00+05:30",
  },

  venue: {
    name: "Virasat Resort",
    resortSubname: "Jim Corbett National Park",
    address: "Kaladungi Road, Gebua Khas, Madanpur, Uttarakhand 244715",
    city: "Ramnagar / Jim Corbett",
    state: "Uttarakhand",
    pincode: "244715",
    country: "India",
    coordinates: {
      latitude: 29.3900,
      longitude: 79.1300,
    },
    googleMapsUrl: "https://maps.google.com/?q=Virasat+Resort+Jim+Corbett+Kaladungi+Road+Uttarakhand",
    embedMapQuery: "Virasat Resort, Kaladungi Road, Gebua Khas, Madanpur, Uttarakhand 244715",
    aestheticNotes: "Misty Kumaon foothills, fragrant sal forests, Himalayan pine breeze & riverstone courtyards",
  },

  // Media Placeholders (Easily swap with real URLs or local asset paths)
  mediaPlaceholders: {
    heroMountainIllustration: null as string | null, // e.g. "/images/hero-jharokha-mountain.png"
    heroMountainIllustrationLabel: "[PLACEHOLDER: Vaishali & Rishabh Hero Mountain Illustration inside Floral Jharokha]",

    couplePortraitAttire: null as string | null, // e.g. "/images/couple-pahadi-attire.png"
    couplePortraitAttireLabel: "[PLACEHOLDER: Vaishali & Rishabh in North Indian Wedding Attire]",

    mascotPetIllustration: null as string | null, // e.g. "/images/mountain-mascot-pet.png"
    mascotPetIllustrationLabel: "[PLACEHOLDER: Mountain Mascot / Family Pet (Gaddi Dog / Mountain Cat) Illustration]",

    closingSunsetMandap: null as string | null, // e.g. "/images/closing-sunset-mandap.png"
    closingSunsetMandapLabel: "[PLACEHOLDER: Closing Sunset Mandap Illustration in the Kumaon Hills]",

    backgroundMusicUrl: "/audio/kabira-encore.mp3" as string, // Kabira (Encore) wedding soundtrack
  },

  // Guest Secret Date Reveal & Gamification
  secretDateReveal: {
    correctDateGuesses: ["30", "31", "30-31", "30 jan", "31 jan", "30 january", "jan 30", "january 30", "30th jan", "30th january"],
    teaserQuestion: "Think you know our big date? Give it a wild guess first:",
    scratchPrompt: "Scratch the metallic foil below with your finger or cursor to unveil the secret date & timings!",
    revealCaption: "Just married (almost) ✨ Pahadi & Royal style",
    ceremonyTimingsSnippet: "Jan 30: Haldi & Sangeet · Jan 31: Baraat & Pheras",
  },

  // Calendar Links & ICS generation configuration
  calendarDetails: {
    title: "Vaishali Shukla & Rishabh Agrawal's Himalayan Wedding Celebration",
    description: "Join us in the misty hills of Jim Corbett for two days of laughter, pheras, bonfire sangeet, and mountain feasting! Virasat Resort, Uttarakhand.",
    location: "Virasat Resort, Kaladungi Road, Gebua Khas, Madanpur, Uttarakhand 244715",
    start: [2027, 1, 30, 11, 0], // YYYY, M, D, H, M
    end: [2027, 1, 31, 23, 59],
    reminders: [
      { trigger: "-P7D", description: "Vaishali Shukla & Rishabh Agrawal's wedding is 1 week away! Pack your warm shawls & dancing shoes." },
      { trigger: "-PT3H", description: "Celebrations begin in 3 hours at Virasat Resort, Jim Corbett!" },
    ],
  },

  // Mascot Easter Egg
  mascotEasterEgg: {
    name: "Sheru the Pahadi Mountain Hound",
    teaser: "Whatever you do, don't tap this twice 😏",
    dialogues: [
      "Bhow! You tapped twice! Rishabh promised me extra tandoori paneer tikka!",
      "Vaishali says: Don't forget your warm shawls, Corbett nights get chilly!",
      "VIP Pass unlocked: Front row access to the Sangeet dance floor! 💃🕺",
      "Pahadi Chai is brewing at 6:00 AM sharp by the pine trees! ☕",
    ],
  },

  // Multi-Event Schedule (6 Ceremonies in requested chronological order)
  itinerary: [
    {
      id: "day-1-mehendi",
      dayNumber: "Day 01",
      dayDate: "Saturday, 30th January 2027",
      name: "Mehendi",
      subTitle: "Intricate Henna, Folk Melodies & Sunlit Mountain Courtyard",
      hindiTitle: "मेहंदी उत्सव",
      date: "30 Jan 2027",
      time: "11:00 AM onwards",
      venueArea: "Sunlit Courtyard & Pine Canopy",
      dressCode: "Breezy Pastels, Floral Prints & Shades of Green",
      description: "An intimate, music-filled mountain afternoon with fragrant organic henna, live folk dholak beats, traditional bangles, and fresh Kumaoni finger snacks.",
      themeColor: "from-emerald-100 via-teal-50 to-amber-100 border-emerald-300",
      icon: "Flower2",
      vibes: ["Organic Henna", "Pahadi Dholak", "Chaat Counter", "Nimbu Shikanji"],
      watercolorGraphicUrl: null as string | null,
    },
    {
      id: "day-1-godsagai",
      dayNumber: "Day 01",
      dayDate: "Saturday, 30th January 2027",
      name: "God-Sagai + Tilak",
      subTitle: "Sacred Tilak, Family Blessings & Joyful Exchange of Gifts",
      hindiTitle: "गोद सगाई एवं तिलक",
      date: "30 Jan 2027",
      time: "03:30 PM onwards",
      venueArea: "Heritage Verandah & Courtyard Pavilion",
      dressCode: "Festive Traditional Silks, Kurta Sets & Sarees in Warm Pastels",
      description: "An auspicious ritual uniting both families in love — as the groom's parents lovingly bless Vaishali with traditional gifts and sweets, her parents honor Rishabh with the sacred tilak and heartfelt tokens of affection.",
      themeColor: "from-blush-100 via-cream-50 to-marigold-100 border-blush-300",
      icon: "Gem",
      vibes: ["Tilak & Aarti", "Ring Exchange", "Family Blessings", "Kumaoni Sweets"],
      watercolorGraphicUrl: null as string | null,
    },
    {
      id: "day-1-sangeet",
      dayNumber: "Day 01",
      dayDate: "Saturday, 30th January 2027",
      name: "Sangeet Night",
      subTitle: "Bonfire Glow, Family Dance-Offs & Starlit Beats",
      hindiTitle: "संगीत एवं अलाव संध्या",
      date: "30 Jan 2027",
      time: "07:00 PM onwards",
      venueArea: "Sal Grove Amphitheatre & Bonfire Lawn",
      dressCode: "Evening Glamour, Sequins, Shimmer & Starlit Sparkles",
      description: "Under a blanket of Himalayan stars, warm up by roaring bonfires with acoustic melodies, spirited family performances, signature winter mocktails, and midnight chaat.",
      themeColor: "from-purple-900/10 via-rose-100/30 to-amber-100/40 border-rose-300",
      icon: "Music",
      vibes: [],
      watercolorGraphicUrl: null as string | null,
    },
    {
      id: "day-2-haldi",
      dayNumber: "Day 02",
      dayDate: "Sunday, 31st January 2027",
      name: "Haldi",
      subTitle: "Sunshine Turmeric, Flower Showers & Playful Beats",
      hindiTitle: "हल्दी रस्म",
      date: "31 Jan 2027",
      time: "10:30 AM onwards",
      venueArea: "Riverstone Poolside Courtyard",
      dressCode: "Sunshine Yellows, Mustard & Crisp Whites",
      description: "A joyful morning bathed in warm mountain sunlight, blessed with wild organic turmeric, showers of golden marigold petals, and energetic dholak rhythms.",
      themeColor: "from-amber-100 via-yellow-50 to-orange-100 border-amber-300",
      icon: "Sun",
      vibes: [],
      watercolorGraphicUrl: null as string | null,
    },
    {
      id: "day-2-wedding",
      dayNumber: "Day 02",
      dayDate: "Sunday, 31st January 2027",
      name: "Wedding Ceremony",
      subTitle: "Royal Baraat Procession & Sunset Jaimala by the Sal Trees",
      hindiTitle: "शाही बारात एवं जयमाला",
      date: "31 Jan 2027",
      time: "04:30 PM onwards",
      venueArea: "Resort Grand Promenade & Water Pavilion",
      dressCode: "Regal Pastels, Traditional Safas & Chanderi Silks",
      description: "The groom's procession with colorful safas, followed by a romantic sunset jaimala framed by ancient sal trees.",
      themeColor: "from-rose-100 via-pink-50 to-amber-100 border-rose-300",
      icon: "Crown",
      vibes: [],
      watercolorGraphicUrl: null as string | null,
    },
    {
      id: "day-2-pheras",
      dayNumber: "Day 02",
      dayDate: "Sunday, 31st January 2027",
      name: "Pheras",
      subTitle: "Sacred Seven Vows under Himalayan Twilight",
      hindiTitle: "पवित्र सात फेरे",
      date: "31 Jan 2027",
      time: "07:30 PM onwards",
      venueArea: "Carved Jharokha Mandap Lawn",
      dressCode: "Traditional Indian Elegance & Royal Silks",
      description: "Seven sacred vows around the holy agni with Vedic chants and traditional Aipan sacred geometry.",
      themeColor: "from-amber-100 via-rose-100 to-red-50 border-amber-300",
      icon: "Heart",
      vibes: [],
      watercolorGraphicUrl: null as string | null,
    },
  ],

  // Uttarakhand & Jim Corbett Explorer
  explorer: {
    kumaonTaste: [
      {
        name: "Authentic Kumaoni Thali",
        category: "Traditional Pahadi Cuisine",
        tag: "PAHADI SPECIAL",
        description: "Bhatt ki Churkani (black soybean curry), Aloo ke Gutke with jumbo mountain red chillies, and Madua (finger millet) rotis with fragrant pahadi ghee.",
        recommendation: "Must pair with fresh Hemp seed (Bhaang) chutney for authentic zesty flavor!",
        distance: "Available at Resort & Ramnagar Thali hubs",
        mapLink: "https://maps.google.com/?q=Ramnagar+Uttarakhand+Kumaoni+Food",
      },
      {
        name: "Bal Mithai & Singori",
        category: "Iconic Mountain Sweets",
        tag: "SWEET",
        description: "Dark roasted fudge made from condensed khoya coated with sugar white balls (Bal Mithai), and condensed milk wrapped in aromatic Malu leaves (Singori).",
        recommendation: "Pick up from Khim Singh Mohan Singh branch near Ramnagar or Kaladhungi.",
        distance: "12 km from Resort",
        mapLink: "https://maps.google.com/?q=Bal+Mithai+Ramnagar+Uttarakhand",
      },
      {
        name: "Riverside Forest Cafes",
        category: "Scenic Sips",
        tag: "CAFE",
        description: "Rustic wooden deck cafes perched beside the murmuring Kosi River serving ginger cinnamon mountain tea, wood-fired pizzas, and hot momos.",
        recommendation: "Ideal for a slow afternoon pitstop with sal forest views.",
        distance: "8–15 km along Kosi river stretch",
        mapLink: "https://maps.google.com/?q=Kosi+River+Cafe+Ramnagar",
      },
    ],
    detours: [
      {
        name: "Jim Corbett Jungle Safari",
        category: "Wildlife Adventure",
        tag: "NATURE",
        description: "World-renowned tiger reserve with open-top 4x4 Gypsy safaris through Bijrani, Jhirna, or Dhela zones flanked by towering sal and bamboo groves.",
        recommendation: "Book Gypsy permits online via Corbett Official Portal well in advance for morning slots.",
        distance: "15–20 mins to safari gates",
        mapLink: "https://maps.google.com/?q=Corbett+Tiger+Reserve+Ramnagar",
      },
      {
        name: "Corbett Falls & Heritage Museum",
        category: "Scenic Nature & History",
        tag: "NATURE",
        description: "A serene 66-foot waterfall tucked in dense teak forests near Kaladhungi, alongside Jim Corbett's historic winter cottage.",
        recommendation: "Perfect short morning trek; bring walking sneakers.",
        distance: "18 km along Kaladungi Road",
        mapLink: "https://maps.google.com/?q=Corbett+Waterfalls+Kaladungi",
      },
      {
        name: "Nainital & Sattal Lake Day Trip",
        category: "Himalayan Hill Station",
        tag: "NATURE",
        description: "Take the winding mountain drive up to the emerald Naini lake, high-altitude zoo, and the untouched bird-watching quiet lakes of Sattal & Bhimtal.",
        recommendation: "Scenic ~1.5 to 2 hours drive from Virasat Resort; stunning photo vistas.",
        distance: "62 km uphill drive",
        mapLink: "https://maps.google.com/?q=Nainital+Uttarakhand",
      },
    ],
    temples: [
      {
        name: "Maa Garjiya Devi Temple",
        category: "Sacred Shakti Peeth",
        tag: "SPIRITUAL",
        description: "A revered temple famously perched on a colossal natural rock in the middle of the Kosi River, connected by a scenic footbridge.",
        recommendation: "Visit in early morning light. Witty Couple Note: 'We offered coconuts here so neither of us forgets the anniversary!'",
        distance: "16 km from Virasat Resort",
        mapLink: "https://maps.google.com/?q=Garjiya+Devi+Temple+Ramnagar",
      },
      {
        name: "Shri Hanuman Dham",
        category: "Architectural Sanctuary",
        tag: "SPIRITUAL",
        description: "An expansive sandstone temple complex on the banks of Kosi River reflecting timeless North Indian temple craftsmanship.",
        recommendation: "Peaceful gardens with giant brass bells and tranquil riverbank ghats.",
        distance: "11 km from Resort",
        mapLink: "https://maps.google.com/?q=Hanuman+Dham+Ramnagar",
      },
    ],
    travelHub: [
      {
        mode: "By Road",
        icon: "Car",
        title: "Scenic Highway & Foothill Drive",
        route: "Delhi NCR → Hapur Bypass → Moradabad Bypass → Kashipur → Ramnagar → Kaladungi Road",
        duration: "5 to 5.5 hours (~240 km)",
        description: "Smooth 4-lane expressway till Moradabad, transitioning into verdant rural and forested foothill stretches. Plenty of popular dhabas along the way.",
        tip: "Stop at Shiva Tourist Dhaba near Gajraula for piping hot parathas and sweet tea!",
        actionLabel: "Open Google Maps Route",
        actionUrl: "https://maps.google.com/?q=Delhi+to+Virasat+Resort+Jim+Corbett",
      },
      {
        mode: "By Train",
        icon: "Train",
        title: "Direct Trains to Ramnagar / Kathgodam",
        route: "Delhi / Old Delhi (DLI) → Ramnagar (RMR) or Kathgodam (KGM)",
        duration: "5 to 6 hours",
        description: "The Ranikhet Express (15013) and Corbett Park Link Express connect directly to Ramnagar Station. Alternatively, Shatabdi Express to Kathgodam followed by a 1-hour scenic cab.",
        tip: "Resort pickup cabs can be coordinated with our hospitality desk.",
        actionLabel: "Search IRCTC Trains",
        actionUrl: "https://www.irctc.co.in",
      },
      {
        mode: "By Air",
        icon: "Plane",
        title: "Pantnagar Airport or Delhi IGI",
        route: "Pantnagar Airport (PGH) or Indira Gandhi Intl Airport Delhi (DEL)",
        duration: "Pantnagar: ~80 km (2 hrs cab) · Delhi: ~255 km (5.5 hrs)",
        description: "Pantnagar Airport offers scheduled regional flights from Delhi and Dehradun. International and outstation guests can land at Delhi (DEL) and take our arranged group cabs.",
        tip: "Coordinate your flight timings with our travel team for shared group transfers.",
        actionLabel: "Coordinate Flight Transfer",
        actionUrl: "#rsvp",
      },
    ],
  },

  // Fun Stats Counters
  weddingStats: [
    { label: "Kilometers to Kumaon Foothills", value: 240, suffix: " km", icon: "Mountain" },
    { label: "Steaming Cups of Pahadi Chai", value: 1250, suffix: "+", icon: "Coffee" },
    { label: "Sangeet Dance Rehearsals", value: 52, suffix: " sessions", icon: "Sparkles" },
    { label: "Plates of Bal Mithai & Chaat", value: 880, suffix: " servings", icon: "Utensils" },
  ],

  // Interactive Story Journey Milestones
  journeyMilestones: [
    {
      id: "m-1",
      year: "2021",
      title: "Where the Sparks Flew",
      location: "Delhi Cafe",
      story: "A chance conversation over roasted coffee beans turned into a four-hour marathon about Himalayan treks and indie music.",
      distanceKm: 0,
      highlight: "First laughter exchanged",
    },
    {
      id: "m-2",
      year: "2023",
      title: "The Kumaon Pine Trail Hike",
      location: "Binsar, Almora",
      story: "Traversing high ridges amidst whistling deodars, Rishabh realized Vaishali was the only person who could out-walk him on mountain switchbacks.",
      distanceKm: 160,
      highlight: "Shared thermos of Adrak chai",
    },
    {
      id: "m-3",
      year: "2025",
      title: "Under a Sky of Mountain Stars",
      location: "Mussoorie Ridge",
      story: "With lantern glow and snow peaks on the horizon, he asked the question. She said yes before he could even finish the sentence.",
      distanceKm: 210,
      highlight: "The ring & tears of joy",
    },
    {
      id: "m-4",
      year: "Jan 2027",
      title: "Forever Begins at Corbett",
      location: "Virasat Resort, Uttarakhand",
      story: "Surrounded by ancient sal trees, beloved family, and dearest friends, two paths merge into one lifelong journey.",
      distanceKm: 240,
      highlight: "The Wedding Celebration",
    },
  ],

  // Hidden Scavenger Hunt (5 glowing brass diyas / pine cones across sections)
  scavengerHunt: {
    badgeTitle: "VIP Baraat & Bonfire Front-Row Pass",
    badgeRewardMessage: "Congratulations! You discovered all 5 sacred Kumaon symbols! Show this to Rishabh or Vaishali for an exclusive sweet box & front-row dance privileges!",
    items: [
      { id: "diya-hero", title: "Resort Sun Diya", locationName: "Hero Mountain Arch", hint: "Glowing in the jharokha breeze" },
      { id: "diya-story", title: "Pine Trail Pinecone", locationName: "Two Paths Section", hint: "Hidden where two journeys meet" },
      { id: "diya-schedule", title: "Sangeet Spark Diya", locationName: "The Celebration Section", hint: "Illuminating the bonfire night card" },
      { id: "diya-explorer", title: "Corbett Sal Diya", locationName: "Mountain Getaway Guide", hint: "Guarding the taste of Kumaon" },
      { id: "diya-footer", title: "Mandap Sunset Diya", locationName: "Closing End Credits", hint: "Shining bright beneath the sunset mandap" },
    ],
  },

  // Curated Guestbook Wishes (Empty initially - live user postings appear immediately)
  initialWishes: [] as Array<{
    id: string;
    name: string;
    relation: string;
    message: string;
    timestamp: string;
    isRoast: boolean;
  }>,

  // Movie-Style End Credits
  endCredits: {
    starring: "You, our favourite people in the world",
    directedBy: "Our wonderful parents & families",
    filmedOnLocation: "Virasat Resort, Jim Corbett National Park, Uttarakhand",
    weatherForecast: "Crisp mountain breeze, warm bonfire glow & zero fog",
    writtenAndProducedBy: "Vaishali Shukla & Rishabh Agrawal",
    specialThanks: "The Kumaon mountains, endless cups of tea, and everyone who traveled to be with us",
  },

  // Optional: Google Apps Script / Cloud Webhook URL for saving RSVPs (with Aadhar) into a live Google Sheet
  // when hosted online (Vercel/Netlify). Leave blank when running locally with built-in Excel sync.
  rsvpCloudWebhookUrl: "https://script.google.com/macros/s/AKfycby-u4C1YpD6rBHWacXqlXxo2ewr1SQ_5UHXsvWaMt5qHpDtqH0AS2GNFls7EKlOF61k/exec" as string,

  // Official Wedding Party WhatsApp Group (Shown right after RSVP submission)
  whatsappPartyGroup: {
    url: "https://chat.whatsapp.com/CerSXe82r0x1BEVVh2cAqb?s=cl&p=i&iam=2",
    title: "Join the Wedding Party!",
    description: "Hop into our official WhatsApp wedding crew for baraat timing alerts, Delhi-to-Corbett carpools, Sangeet dance updates & mountain weather cues!",
  },

  // =========================================================================
  // EDIT YOUR QUIRKY GIFT OPTIONS HERE
  // Add, remove, or customize items in this list to update the Gift Wishlist
  // shown inside the "I'm Coming!" RSVP card.
  // =========================================================================
  giftWishlist: [
    {
      id: "air-fryer",
      label: "Air Fryer",
      quirkyNote: "Crispy samosas & french fries with 90% less guilt and 100% midnight snacking",
    },
    {
      id: "couple-watches",
      label: "Couple Watches",
      quirkyNote: "So at least one of us actually arrives on time for dinner reservations",
    },
    {
      id: "oven",
      label: "Oven (OTG / Baking Oven)",
      quirkyNote: "Dedicated to Rishabh's Sunday garlic bread experiments & Vaishali's cake cravings",
    },
    {
      id: "shri-sam-dinner-set",
      label: "Shri & Sam Dinner Set",
      quirkyNote: "For hosting fancy newlywed dinners where we pretend we didn't order takeout",
    },
    {
      id: "vacuum-cleaner",
      label: "Vacuum Cleaner",
      quirkyNote: "Turns weekend cleaning chores into a high-tech indoor sport",
    },
    {
      id: "dyson-airwrap",
      label: "Dyson Airwrap",
      quirkyNote: "Secretly cuts 'getting ready' time in half (Rishabh will thank you silently too!)",
    },
    {
      id: "cookware-knife-set",
      label: "Cookware & Knife Set",
      quirkyNote: "Sharp blades & shiny pans for when MasterChef ambition strikes on a Tuesday",
    },
    {
      id: "nykaa-ikea-gift-card",
      label: "Nykaa / IKEA Gift Card",
      quirkyNote: "Guaranteed weekend adventure: assembling Swedish furniture or restocking skincare",
    },
    {
      id: "mini-treadmill-walking-pad",
      label: "Mini Treadmill Walking Pad",
      quirkyNote: "Getting 10,000 steps in without stepping out in Delhi traffic",
    },
    {
      id: "washing-machine",
      label: "Washing Machine (Fully Automatic)",
      quirkyNote: "Official sponsor of fresh linens, happy Sundays & zero laundry debates",
    },
    {
      id: "instax-polaroid-camera",
      label: "Instax Polaroid Camera",
      quirkyNote: "Instant fridge-magnet memories from our honeymoon & chaotic house parties",
    },
    {
      id: "duvet-bedding-quilt",
      label: "Duvet Bedding Set with Quilt",
      quirkyNote: "Ultra-cozy cocoon essentials for chilly winter mornings & marathon Sunday naps",
    },
    {
      id: "ps5-console",
      label: "PS5 Gaming Console with Controllers",
      quirkyNote: "Two controllers strictly required — peaceful co-op FIFA & Mario nights ahead",
    },
    {
      id: "indoor-balcony-swing",
      label: "Indoor Balcony Swing (with Stand)",
      quirkyNote: "First-class window seat for evening Adrak chai & golden-hour conversations",
    },
    {
      id: "chai-stash",
      label: "A Lifetime Supply of Darjeeling & Adrak Chai",
      quirkyNote: "Scientifically proven fuel behind 80% of our happiest mornings",
    },
    {
      id: "carvaan-speaker",
      label: "Bluetooth Speaker / Saregama Carvaan",
      quirkyNote: "So Rishabh finally retires his solo bathroom acoustics",
    },
    {
      id: "espresso-brew",
      label: "Fancy Coffee Maker / Pour-Over Kit",
      quirkyNote: "Strictly for preventing post-trek grumpy moods",
    },
    {
      id: "honeymoon-upgrade",
      label: "Honeymoon Flight / Mountain Spa Upgrade Fund",
      quirkyNote: "Comes with 17 blurry celebratory selfies sent directly to you",
    },
    {
      id: "brass-decor",
      label: "Aesthetic Brass Lamps & Cozy Home Decor",
      quirkyNote: "Pre-cleared by Vaishali's sacred Pinterest board",
    },
    {
      id: "shagun-envelope",
      label: "Classic Crisp Shagun (Zero Wrapping Paper)",
      quirkyNote: "Light on luggage, heavy on love & convenience 💸",
    },
    {
      id: "dance-moves-only",
      label: "No Boxed Gifts — Just Your Best Sangeet Dance Moves!",
      quirkyNote: "Mandatory baraat energy & loud hoots required at no extra cost",
    },
  ],
};

export type WeddingConfigType = typeof WEDDING_DATA;
