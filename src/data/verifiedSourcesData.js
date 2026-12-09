/**
 * Verified statistics, causes, and UN / UNCCD actions strictly sourced from:
 * 1. https://www.unccd.int/land-and-life/desertification/overview
 * 2. https://data.unccd.int/land-degradation
 * 3. https://www.weforum.org/stories/climate-action-and-waste-reduction/what-is-desertification-land-degradation
 */

export const SOURCES = {
  weforum: {
    label: 'World Economic Forum',
    shortLabel: 'WEF',
    url: 'https://www.weforum.org/stories/climate-action-and-waste-reduction/what-is-desertification-land-degradation'
  },
  unccdOverview: {
    label: 'UNCCD Desertification Overview',
    shortLabel: 'UNCCD Overview',
    url: 'https://www.unccd.int/land-and-life/desertification/overview'
  },
  unccdData: {
    label: 'UNCCD Data Dashboard (SDG 15.3.1)',
    shortLabel: 'UNCCD Data Dashboard',
    url: 'https://data.unccd.int/land-degradation'
  }
};

export const HERO_STATS = [
  {
    id: 'land-degraded',
    prefix: 'Up to ',
    value: 40,
    decimals: 0,
    suffix: '%',
    title: "Of Earth's Land Degraded",
    explanation:
      'Up to 40% of the Earth’s land is now degraded, turning once-productive dryland ecosystems into increasingly arid, desert-like terrain.',
    source: SOURCES.weforum,
    accent: 'terracotta'
  },
  {
    id: 'people-impacted',
    prefix: '',
    value: 3.2,
    decimals: 1,
    suffix: ' Billion',
    title: 'People Negatively Impacted',
    explanation:
      '3.2 billion people worldwide are negatively impacted by desertification, which aggravates poverty, food insecurity, water scarcity, and forced migration.',
    source: SOURCES.unccdOverview,
    accent: 'dark-brown'
  },
  {
    id: 'annual-loss',
    prefix: '',
    value: 100,
    decimals: 0,
    suffix: 'M ha / yr',
    title: 'Healthy Land Lost Every Year',
    explanation:
      'Between 2015 and 2019, at least 100 million hectares (about 1 million km²) of healthy, productive land were degraded every year—twice the size of Greenland, or four football fields every second.',
    source: SOURCES.unccdData,
    secondarySource: SOURCES.weforum,
    accent: 'sage'
  },
  {
    id: 'economic-cost',
    prefix: '$',
    value: 878,
    decimals: 0,
    suffix: ' Billion',
    title: 'Annual Global Economic Cost',
    explanation:
      'The combined effects of land degradation, desertification, and drought cost the global economy an estimated $878 billion annually, with UNCCD noting 10% of GDP lost per year due to desertification.',
    source: SOURCES.weforum,
    secondarySource: SOURCES.unccdOverview,
    accent: 'terracotta'
  },
  {
    id: 'permanently-drier',
    prefix: '',
    value: 75,
    decimals: 0,
    suffix: '%',
    title: 'Land Became Permanently Drier',
    explanation:
      'Three-quarters of Earth’s land became permanently drier in the past three decades, and droughts are expected to affect three-quarters of people by 2050.',
    source: SOURCES.weforum,
    accent: 'sand'
  },
  {
    id: 'directly-exposed',
    prefix: '',
    value: 1.3,
    decimals: 1,
    suffix: ' Billion',
    title: 'Directly Exposed to Degradation',
    explanation:
      '1.3 billion people are estimated to be directly exposed to land degradation globally, while around 500 million live in areas that have experienced desertification since the 1980s.',
    source: SOURCES.unccdData,
    secondarySource: SOURCES.unccdOverview,
    accent: 'sage'
  }
];

export const UNCCD_WORLD_SUMMARY = {
  reportedDegradedHa: {
    value: 1.56,
    unit: 'billion ha'
  },
  reportedDegradedPercent: '15.39%',
  estimatesNote: 'Based on 167 estimates (120 country-generated and 47 UNCCD-generated) across 131 Parties in 2022 national reports.',
  source: SOURCES.unccdData
};

export const UNCCD_REGIONAL_DATA = [
  {
    region: 'Eastern Asia & South-eastern Asia',
    y2015: 22.5,
    y2019: 24.39,
    note: 'Highest proportion of degraded land globally in both 2015 and 2019.'
  },
  {
    region: 'Latin America & the Caribbean',
    y2015: 15.14,
    y2019: 19.64,
    note: 'Showed a higher proportion of degraded land in 2019 than the global average.'
  },
  {
    region: 'Sub-Saharan Africa',
    y2015: 7.14,
    y2019: 14.5,
    note: 'Experienced land degradation at rates faster than the global average—more than doubling from 2015 to 2019.'
  },
  {
    region: 'Central Asia & Southern Asia',
    y2015: 10.26,
    y2019: 14.04,
    note: 'Rose by 3.78 percentage points between the 2015 baseline and 2019.'
  },
  {
    region: 'Northern America & Europe',
    y2015: 10.29,
    y2019: 12.83,
    note: 'Reported degraded land increased from 10.29% in 2015 to 12.83% in 2019.'
  },
  {
    region: 'Oceania',
    y2015: 8.04,
    y2019: 8.63,
    note: 'Includes Australia, Papua New Guinea, and New Zealand.'
  },
  {
    region: 'Western Asia & Northern Africa',
    y2015: 3.78,
    y2019: 7.19,
    note: 'Reported proportion nearly doubled from 3.78% in 2015 to 7.19% in 2019.'
  }
];

export const CAUSES_CARDS = [
  {
    id: 'deforestation',
    number: '01',
    title: 'Deforestation',
    subtitle: 'Clearing forests & dryland cover',
    image: `${import.meta.env.BASE_URL}images/deforestation.jpg`,
    imageAlt: 'Cleared dryland woodland with weathered tree stumps and eroded terracotta soil',
    summary:
      'Clearing forests and tree cover strips vulnerable drylands of the root systems and canopy that protect productive soil and retain moisture.',
    effects: [
      'Leaves bare topsoil exposed to wind and water erosion',
      'Disrupts vegetation cover and local biodiversity',
      'Accelerates the shift of productive land toward arid, desert-like terrain'
    ],
    source: SOURCES.weforum
  },
  {
    id: 'overgrazing',
    number: '02',
    title: 'Overgrazing',
    subtitle: 'Intense livestock pressure on drylands',
    image: `${import.meta.env.BASE_URL}images/overgrazing.jpg`,
    imageAlt: 'Livestock grazing across sparse, trampled semi-arid sandy terrain',
    summary:
      'Allowing livestock to graze heavily strips protective vegetation faster than fragile dryland pastures can recover.',
    effects: [
      'Degrades plant cover and reduces biological productivity',
      'Compacts exposed soil, hindering water retention',
      'Weakens ecosystem resilience against recurring drought'
    ],
    source: SOURCES.weforum
  },
  {
    id: 'unsustainable-agriculture',
    number: '03',
    title: 'Unsustainable agriculture',
    subtitle: 'Intensive farming & excessive irrigation',
    image: `${import.meta.env.BASE_URL}images/unsustainable-agriculture.jpg`,
    imageAlt: 'Salt-crusted, furrowed arid farmland with depleted irrigation channels',
    summary:
      'Expanding intensive farming and excessive irrigation erode precious soil and drain aquifers—seen at the Aral Sea, which shrank to a tenth of its 1960s size into a salt desert.',
    effects: [
      'Erodes topsoil and depletes aquifers in arid areas',
      'Leaves salt-crusted land as water levels drop',
      'Destroys livelihoods and local food security'
    ],
    source: SOURCES.unccdOverview,
    secondarySource: SOURCES.weforum
  },
  {
    id: 'climate-change',
    number: '04',
    title: 'Climate change',
    subtitle: 'Rising heat & prolonged droughts',
    image: `${import.meta.env.BASE_URL}images/climate-change.jpg`,
    imageAlt: 'Deeply cracked sun-baked clay riverbed stretching into arid plains',
    summary:
      'A warming global climate intensifies aridity and severe droughts, compounding human land pressures across existing drylands where over 2 billion people live.',
    effects: [
      'Contributed to three-quarters of Earth’s land becoming permanently drier over 30 years',
      'Puts three-quarters of people at risk from droughts by 2050',
      'Deepens water scarcity, biodiversity loss, and displacement'
    ],
    source: SOURCES.weforum,
    secondarySource: SOURCES.unccdOverview
  }
];

export const UN_SECTION_CONTENT = {
  eyebrow: 'GLOBAL GOVERNANCE & RESTORATION',
  heading: 'UNITED NATIONS AGAINST DESERTIFICATION',
  lead:
    'Through the United Nations Convention to Combat Desertification (UNCCD) and the 2030 Agenda for Sustainable Development, the UN is coordinating science, policy, and global action to avoid, reduce, and reverse land degradation.',
  image: `${import.meta.env.BASE_URL}images/un-restoration.jpg`,
  imageAlt: 'Curved earthen water-harvesting bunds with young acacia trees and sage-green restoration across sandy terracotta soil',
  unLogo: `${import.meta.env.BASE_URL}images/un-logo.png`,
  unLogoAlt: 'Official United Nations emblem',
  pillars: [
    {
      tag: 'UNCCD MANDATE',
      title: 'Achieving Land Degradation Neutrality',
      body: 'The UNCCD’s core goal is a future that avoids, reduces, and reverses desertification—paving the way for a land-degradation-neutral world under the UN’s 2030 Agenda for Sustainable Development.',
      source: SOURCES.unccdOverview
    },
    {
      tag: 'GLOBAL MONITORING',
      title: 'Tracking SDG Indicator 15.3.1',
      body: 'Working alongside scientists and governments, the UNCCD monitors land changes worldwide through national reporting from 131 Parties and 167 estimates on the UNCCD Data Dashboard to measure progress in halting and reversing degradation.',
      source: SOURCES.unccdData
    },
    {
      tag: 'POLICY & INCENTIVES',
      title: 'Three Integrated Strategies',
      body: 'UNCCD advises governments on policies and consumer-producer incentives centered on three pillars: improving already degraded land, ongoing rehabilitation and conservation, and managing sustainable land and water resources.',
      source: SOURCES.unccdOverview
    }
  ],
  initiatives: [
    {
      badge: 'UNCCD COP17 • AUGUST 2026',
      title: '“Restoring Land, Restoring Hope” in Mongolia',
      description:
        'UNCCD COP17 convenes nations in Mongolia—where 77% of land is already degraded—to forge global solutions to the combined impacts of land degradation, desertification, and drought.',
      image: `${import.meta.env.BASE_URL}images/un-restoring-hope.jpg`,
      imageAlt: 'Wild horses grazing across arid steppe hills in Mongolia',
      source: SOURCES.weforum
    },
    {
      badge: 'WEF & UNCCD PARTNERSHIP',
      title: 'Land Degradation Neutrality Strategic Intelligence Map',
      description:
        'A joint World Economic Forum and UNCCD tool guiding businesses to evaluate ecosystem risks, align supply chains with restoration goals, and accelerate biodiversity protection.',
      image: `${import.meta.env.BASE_URL}images/un-land-degradation.jpg`,
      imageAlt: 'Aerial view of rows of newly planted trees restoring dryland terrain',
      source: SOURCES.weforum
    },
    {
      badge: 'REGIONAL RESTORATION IN ACTION',
      title: 'The Great Green Wall & Aral Sea Regreening',
      description:
        'Initiatives highlighted in UNCCD and WEF reporting include the African Union’s Great Green Wall across 22 countries—aiming to restore 100 million hectares, store 250+ million tonnes of carbon, and create 10 million jobs by 2030—and Uzbekistan’s planting of trees across 1 million hectares along the Aral desert.',
      image: `${import.meta.env.BASE_URL}images/un-great-green-wall.jpg`,
      imageAlt: 'Volunteers planting saplings along dryland furrows in regreening effort',
      source: SOURCES.weforum
    }
  ]
};
