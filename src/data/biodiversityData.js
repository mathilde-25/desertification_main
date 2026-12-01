// Biodiversity & Dryland Ecosystem Species Telemetry
export const DRYLAND_SPECIES = [
  {
    id: "addax",
    commonName: "Addax (White Antelope)",
    scientificName: "Addax nasomaculatus",
    status: "Critically Endangered",
    iucnCode: "CR",
    color: "#EF4444",
    estimatedWildPop: 95,
    baselinePop: 2500,
    region: "Sahara & Sahel Desert",
    threat: "Extreme drought, oil exploration tracks, loss of desert pasture grasses",
    description: "The ultimate desert-adapted ungulate, capable of surviving without ever drinking surface water. With fewer than 100 individuals remaining in the wild, it is on the verge of biological extinction due to hyper-arid desertification."
  },
  {
    id: "saharan-cheetah",
    commonName: "Northwest African Cheetah",
    scientificName: "Acinonyx jubatus hecki",
    status: "Critically Endangered",
    iucnCode: "CR",
    color: "#EF4444",
    estimatedWildPop: 210,
    baselinePop: 2000,
    region: "Central-Western Sahara & Sahel",
    threat: "Catastrophic collapse of prey base (gazelles & hares) due to degraded forage",
    description: "Ghost of the arid wastes. Highly adapted to hyper-aridity, nocturnal hunting, and extreme heat. Severe dryland soil degradation has decimated the shrubs that support its primary prey."
  },
  {
    id: "grevys-zebra",
    commonName: "Grévy's Zebra",
    scientificName: "Equus grevyi",
    status: "Endangered",
    iucnCode: "EN",
    color: "#F97316",
    estimatedWildPop: 2250,
    baselinePop: 15000,
    region: "Horn of Africa (Kenya & Ethiopia)",
    threat: "Pasture loss to severe overgrazing, dried riverbeds, and competition with pastoral herds",
    description: "The largest wild equid. Dependent on dry grassland floodplains that have turned into dustbowls as seasonal precipitation fails across the Horn of Africa."
  },
  {
    id: "houbara-bustard",
    commonName: "North African Houbara",
    scientificName: "Chlamydotis undulata",
    status: "Vulnerable",
    iucnCode: "VU",
    color: "#EAB308",
    estimatedWildPop: 18500,
    baselinePop: 60000,
    region: "North Africa to Middle East Steppes",
    threat: "Destruction of steppe shrub vegetation by motorized vehicles and persistent drought",
    description: "A flagship bird of the arid steppe. Steppe soils compacted by machinery lose seedbanks and cannot recover under 40°C+ heatwaves."
  },
  {
    id: "iberian-lynx",
    commonName: "Iberian Lynx",
    scientificName: "Lynx pardinus",
    status: "Vulnerable (Recovering)",
    iucnCode: "VU",
    color: "#22C55E",
    estimatedWildPop: 1660,
    baselinePop: 100,
    region: "Mediterranean Scrubland (Spain & Portugal)",
    threat: "Soil desertification threatening rabbit warrens and Mediterranean cork oak savannahs",
    description: "A testament to conservation hope. Formerly the world's most endangered feline; extensive scrubland and watershed rehabilitation in Andalusia has fueled a historic recovery."
  }
];

export const LIVE_INDICATOR_STATIONS = [
  {
    name: "Agadez Aridity Observatory",
    country: "Niger",
    lat: 16.97,
    lng: 7.99,
    normalMoisture: "14%",
    currentMoisture: "3.2%",
    tempAnomaly: "+2.8°C"
  },
  {
    name: "Muynak Aralkum Desert Station",
    country: "Uzbekistan",
    lat: 43.76,
    lng: 59.03,
    normalMoisture: "22%",
    currentMoisture: "4.1%",
    tempAnomaly: "+3.4°C"
  },
  {
    name: "Tabernas Arid Lab",
    country: "Almería, Spain",
    lat: 37.05,
    lng: -2.39,
    normalMoisture: "28%",
    currentMoisture: "9.6%",
    tempAnomaly: "+2.2°C"
  },
  {
    name: "San Pedro de Atacama Sentinel",
    country: "Chile",
    lat: -22.91,
    lng: -68.20,
    normalMoisture: "8%",
    currentMoisture: "1.1%",
    tempAnomaly: "+1.9°C"
  }
];
