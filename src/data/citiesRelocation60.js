(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.SorenCities = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var CITIES = [
    // North America (22)
    {
      id: 'new-york',
      name: 'New York, NY',
      shortName: 'New York',
      country: 'USA',
      region: 'North America',
      lat: 40.7128,
      lng: -74.006,
      tz: -5,
      dstRegion: 'US',
      elements: { Wood: 16, Fire: 24, Earth: 18, Metal: 26, Water: 16 },
      profile: 'High-tempo finance, media, and institutional density (Metal/Fire focus).'
    },
    {
      id: 'los-angeles',
      name: 'Los Angeles, CA',
      shortName: 'Los Angeles',
      country: 'USA',
      region: 'North America',
      lat: 34.0522,
      lng: -118.2437,
      tz: -8,
      dstRegion: 'US',
      elements: { Wood: 18, Fire: 30, Earth: 22, Metal: 14, Water: 16 },
      profile: 'Sun-warmed coastal basin favoring creative visibility and spread-out commutes (Fire/Earth).'
    },
    {
      id: 'chicago',
      name: 'Chicago, IL',
      shortName: 'Chicago',
      country: 'USA',
      region: 'North America',
      lat: 41.8781,
      lng: -87.6298,
      tz: -6,
      dstRegion: 'US',
      elements: { Wood: 16, Fire: 12, Earth: 20, Metal: 24, Water: 28 },
      profile: 'Lakefront cold winters, structured transit grid, logistics & industrial anchor (Water/Metal).'
    },
    {
      id: 'austin',
      name: 'Austin, TX',
      shortName: 'Austin',
      country: 'USA',
      region: 'North America',
      lat: 30.2672,
      lng: -97.7431,
      tz: -6,
      dstRegion: 'US',
      elements: { Wood: 16, Fire: 34, Earth: 24, Metal: 16, Water: 10 },
      profile: 'Long humid-to-dry summers, tech growth energy, car-dependent sprawl (Fire/Earth).'
    },
    {
      id: 'san-francisco',
      name: 'San Francisco, CA',
      shortName: 'San Francisco',
      country: 'USA',
      region: 'North America',
      lat: 37.7749,
      lng: -122.4194,
      tz: -8,
      dstRegion: 'US',
      elements: { Wood: 18, Fire: 16, Earth: 14, Metal: 24, Water: 28 },
      profile: 'Cool bay fog, precision engineering & venture networks (Water/Metal).'
    },
    {
      id: 'seattle',
      name: 'Seattle, WA',
      shortName: 'Seattle',
      country: 'USA',
      region: 'North America',
      lat: 47.6062,
      lng: -122.3321,
      tz: -8,
      dstRegion: 'US',
      elements: { Wood: 28, Fire: 10, Earth: 14, Metal: 16, Water: 32 },
      profile: 'Evergreen overcast Pacific Northwest cloud & software engineering corridor (Water/Wood).'
    },
    {
      id: 'boston',
      name: 'Boston, MA',
      shortName: 'Boston',
      country: 'USA',
      region: 'North America',
      lat: 42.3601,
      lng: -71.0589,
      tz: -5,
      dstRegion: 'US',
      elements: { Wood: 22, Fire: 12, Earth: 16, Metal: 24, Water: 26 },
      profile: 'Academic heritage, biotech research, brisk Atlantic seasons (Water/Metal/Wood).'
    },
    {
      id: 'washington-dc',
      name: 'Washington, D.C.',
      shortName: 'Washington D.C.',
      country: 'USA',
      region: 'North America',
      lat: 38.9072,
      lng: -77.0369,
      tz: -5,
      dstRegion: 'US',
      elements: { Wood: 18, Fire: 16, Earth: 24, Metal: 24, Water: 18 },
      profile: 'Policy institutions, regulatory law, structured civic grid (Metal/Earth).'
    },
    {
      id: 'miami',
      name: 'Miami, FL',
      shortName: 'Miami',
      country: 'USA',
      region: 'North America',
      lat: 25.7617,
      lng: -80.1918,
      tz: -5,
      dstRegion: 'US',
      elements: { Wood: 18, Fire: 32, Earth: 12, Metal: 12, Water: 26 },
      profile: 'Subtropical heat, cross-border trade, vivid social energy (Fire/Water).'
    },
    {
      id: 'atlanta',
      name: 'Atlanta, GA',
      shortName: 'Atlanta',
      country: 'USA',
      region: 'North America',
      lat: 33.749,
      lng: -84.388,
      tz: -5,
      dstRegion: 'US',
      elements: { Wood: 24, Fire: 26, Earth: 22, Metal: 14, Water: 14 },
      profile: 'Tree-canopy sprawl, corporate operations hub, warm southeastern climate (Fire/Wood/Earth).'
    },
    {
      id: 'denver',
      name: 'Denver, CO',
      shortName: 'Denver',
      country: 'USA',
      region: 'North America',
      lat: 39.7392,
      lng: -104.9903,
      tz: -7,
      dstRegion: 'US',
      elements: { Wood: 16, Fire: 20, Earth: 28, Metal: 24, Water: 12 },
      profile: 'High-altitude dry air, mountain mineral frontier, outdoor balance (Earth/Metal).'
    },
    {
      id: 'dallas',
      name: 'Dallas, TX',
      shortName: 'Dallas',
      country: 'USA',
      region: 'North America',
      lat: 32.7767,
      lng: -96.797,
      tz: -6,
      dstRegion: 'US',
      elements: { Wood: 12, Fire: 28, Earth: 28, Metal: 20, Water: 12 },
      profile: 'Corporate headquarters belt, broad plains heat, commercial finance (Earth/Fire).'
    },
    {
      id: 'houston',
      name: 'Houston, TX',
      shortName: 'Houston',
      country: 'USA',
      region: 'North America',
      lat: 29.7604,
      lng: -95.3698,
      tz: -6,
      dstRegion: 'US',
      elements: { Wood: 14, Fire: 28, Earth: 20, Metal: 18, Water: 20 },
      profile: 'Gulf humidity, energy/medical complex, expansive highways (Fire/Water/Earth).'
    },
    {
      id: 'phoenix',
      name: 'Phoenix, AZ',
      shortName: 'Phoenix',
      country: 'USA',
      region: 'North America',
      lat: 33.4484,
      lng: -112.074,
      tz: -7,
      dstRegion: 'NONE',
      elements: { Wood: 8, Fire: 38, Earth: 30, Metal: 16, Water: 8 },
      profile: 'Intense desert sun and dry mineral plains (Strong Fire/Earth; low Water).'
    },
    {
      id: 'san-diego',
      name: 'San Diego, CA',
      shortName: 'San Diego',
      country: 'USA',
      region: 'North America',
      lat: 32.7157,
      lng: -117.1611,
      tz: -8,
      dstRegion: 'US',
      elements: { Wood: 18, Fire: 22, Earth: 18, Metal: 16, Water: 26 },
      profile: 'Mild coastal marine layer, biotech & defense craft (Water/Fire).'
    },
    {
      id: 'minneapolis',
      name: 'Minneapolis, MN',
      shortName: 'Minneapolis',
      country: 'USA',
      region: 'North America',
      lat: 44.9778,
      lng: -93.265,
      tz: -6,
      dstRegion: 'US',
      elements: { Wood: 18, Fire: 10, Earth: 18, Metal: 22, Water: 32 },
      profile: 'Northern lake winters, civic steadiness, medical & retail HQs (Water/Metal).'
    },
    {
      id: 'philadelphia',
      name: 'Philadelphia, PA',
      shortName: 'Philadelphia',
      country: 'USA',
      region: 'North America',
      lat: 39.9526,
      lng: -75.1652,
      tz: -5,
      dstRegion: 'US',
      elements: { Wood: 20, Fire: 16, Earth: 22, Metal: 22, Water: 20 },
      profile: 'Historic brick corridor, healthcare & academia, balanced Northeast seasons.'
    },
    {
      id: 'portland',
      name: 'Portland, OR',
      shortName: 'Portland',
      country: 'USA',
      region: 'North America',
      lat: 45.5152,
      lng: -122.6784,
      tz: -8,
      dstRegion: 'US',
      elements: { Wood: 32, Fire: 12, Earth: 16, Metal: 14, Water: 26 },
      profile: 'Rain-nourished forests, independent craft culture (Wood/Water).'
    },
    {
      id: 'toronto',
      name: 'Toronto, ON',
      shortName: 'Toronto',
      country: 'Canada',
      region: 'North America',
      lat: 43.6532,
      lng: -79.3832,
      tz: -5,
      dstRegion: 'US',
      elements: { Wood: 16, Fire: 12, Earth: 18, Metal: 26, Water: 28 },
      profile: 'Cold Lake Ontario winters, diverse commercial finance & tech hub (Water/Metal).'
    },
    {
      id: 'vancouver',
      name: 'Vancouver, BC',
      shortName: 'Vancouver',
      country: 'Canada',
      region: 'North America',
      lat: 49.2827,
      lng: -123.1207,
      tz: -8,
      dstRegion: 'US',
      elements: { Wood: 30, Fire: 10, Earth: 14, Metal: 16, Water: 30 },
      profile: 'Mountain-meets-Pacific rainfall, trans-Pacific trade gate (Water/Wood).'
    },
    {
      id: 'montreal',
      name: 'Montreal, QC',
      shortName: 'Montreal',
      country: 'Canada',
      region: 'North America',
      lat: 45.5017,
      lng: -73.5673,
      tz: -5,
      dstRegion: 'US',
      elements: { Wood: 20, Fire: 14, Earth: 14, Metal: 22, Water: 30 },
      profile: 'Snowy river island, design/AI research labs, bilingual European cadence (Water/Metal).'
    },
    {
      id: 'mexico-city',
      name: 'Mexico City',
      shortName: 'Mexico City',
      country: 'Mexico',
      region: 'North America',
      lat: 19.4326,
      lng: -99.1332,
      tz: -6,
      dstRegion: 'NONE',
      elements: { Wood: 20, Fire: 24, Earth: 28, Metal: 16, Water: 12 },
      profile: 'High-valley spring climate, dense cultural trade & highland earth (Earth/Fire).'
    },

    // Europe (16)
    {
      id: 'london',
      name: 'London, UK',
      shortName: 'London',
      country: 'UK',
      region: 'Europe',
      lat: 51.5072,
      lng: -0.1276,
      tz: 0,
      dstRegion: 'EU',
      elements: { Wood: 16, Fire: 12, Earth: 16, Metal: 28, Water: 28 },
      profile: 'Thames mist, global law/finance precision, overcast tempo (Metal/Water).'
    },
    {
      id: 'paris',
      name: 'Paris, France',
      shortName: 'Paris',
      country: 'France',
      region: 'Europe',
      lat: 48.8566,
      lng: 2.3522,
      tz: 1,
      dstRegion: 'EU',
      elements: { Wood: 22, Fire: 20, Earth: 18, Metal: 22, Water: 18 },
      profile: 'Cultural curation, luxury craft, temperate river basin (Balanced Wood/Metal/Fire).'
    },
    {
      id: 'berlin',
      name: 'Berlin, Germany',
      shortName: 'Berlin',
      country: 'Germany',
      region: 'Europe',
      lat: 52.52,
      lng: 13.405,
      tz: 1,
      dstRegion: 'EU',
      elements: { Wood: 24, Fire: 14, Earth: 18, Metal: 22, Water: 22 },
      profile: 'Flat northern plains, startup/creative autonomy, cool gray winters (Wood/Water/Metal).'
    },
    {
      id: 'munich',
      name: 'Munich, Germany',
      shortName: 'Munich',
      country: 'Germany',
      region: 'Europe',
      lat: 48.1351,
      lng: 11.582,
      tz: 1,
      dstRegion: 'EU',
      elements: { Wood: 18, Fire: 12, Earth: 22, Metal: 28, Water: 20 },
      profile: 'Alpine precision engineering, structured wealth & order (Metal/Earth).'
    },
    {
      id: 'amsterdam',
      name: 'Amsterdam, Netherlands',
      shortName: 'Amsterdam',
      country: 'Netherlands',
      region: 'Europe',
      lat: 52.3676,
      lng: 4.9041,
      tz: 1,
      dstRegion: 'EU',
      elements: { Wood: 20, Fire: 12, Earth: 14, Metal: 22, Water: 32 },
      profile: 'Canal trade network, bicycle-scale calm, North Sea moisture (Water/Metal).'
    },
    {
      id: 'zurich',
      name: 'Zurich, Switzerland',
      shortName: 'Zurich',
      country: 'Switzerland',
      region: 'Europe',
      lat: 47.3769,
      lng: 8.5417,
      tz: 1,
      dstRegion: 'EU',
      elements: { Wood: 14, Fire: 10, Earth: 22, Metal: 30, Water: 24 },
      profile: 'Alpine lake precision, private banking & deep predictability (Metal/Water).'
    },
    {
      id: 'dublin',
      name: 'Dublin, Ireland',
      shortName: 'Dublin',
      country: 'Ireland',
      region: 'Europe',
      lat: 53.3498,
      lng: -6.2603,
      tz: 0,
      dstRegion: 'EU',
      elements: { Wood: 24, Fire: 10, Earth: 14, Metal: 20, Water: 32 },
      profile: 'Atlantic rain, European tech HQs, literary community pace (Water/Wood).'
    },
    {
      id: 'madrid',
      name: 'Madrid, Spain',
      shortName: 'Madrid',
      country: 'Spain',
      region: 'Europe',
      lat: 40.4168,
      lng: -3.7038,
      tz: 1,
      dstRegion: 'EU',
      elements: { Wood: 14, Fire: 30, Earth: 28, Metal: 18, Water: 10 },
      profile: 'High dry Iberian plateau, late-evening social pulse (Fire/Earth).'
    },
    {
      id: 'barcelona',
      name: 'Barcelona, Spain',
      shortName: 'Barcelona',
      country: 'Spain',
      region: 'Europe',
      lat: 41.3874,
      lng: 2.1686,
      tz: 1,
      dstRegion: 'EU',
      elements: { Wood: 20, Fire: 26, Earth: 18, Metal: 16, Water: 20 },
      profile: 'Mediterranean coast, architecture/design trade, warm openness (Fire/Water/Wood).'
    },
    {
      id: 'lisbon',
      name: 'Lisbon, Portugal',
      shortName: 'Lisbon',
      country: 'Portugal',
      region: 'Europe',
      lat: 38.7223,
      lng: -9.1393,
      tz: 0,
      dstRegion: 'EU',
      elements: { Wood: 18, Fire: 24, Earth: 18, Metal: 16, Water: 24 },
      profile: 'Atlantic sunlight, coastal hills, remote-work harbor (Water/Fire).'
    },
    {
      id: 'milan',
      name: 'Milan, Italy',
      shortName: 'Milan',
      country: 'Italy',
      region: 'Europe',
      lat: 45.4642,
      lng: 9.19,
      tz: 1,
      dstRegion: 'EU',
      elements: { Wood: 18, Fire: 20, Earth: 20, Metal: 26, Water: 16 },
      profile: 'Industrial design, structured commerce, northern plain (Metal/Earth/Fire).'
    },
    {
      id: 'stockholm',
      name: 'Stockholm, Sweden',
      shortName: 'Stockholm',
      country: 'Sweden',
      region: 'Europe',
      lat: 59.3293,
      lng: 18.0686,
      tz: 1,
      dstRegion: 'EU',
      elements: { Wood: 22, Fire: 8, Earth: 14, Metal: 22, Water: 34 },
      profile: 'Archipelago winters, clean minimalist tech systems (Water/Metal/Wood).'
    },
    {
      id: 'copenhagen',
      name: 'Copenhagen, Denmark',
      shortName: 'Copenhagen',
      country: 'Denmark',
      region: 'Europe',
      lat: 55.6761,
      lng: 12.5683,
      tz: 1,
      dstRegion: 'EU',
      elements: { Wood: 22, Fire: 10, Earth: 16, Metal: 20, Water: 32 },
      profile: 'Windy coastal harbor, civic balance & sustainable design (Water/Wood).'
    },
    {
      id: 'vienna',
      name: 'Vienna, Austria',
      shortName: 'Vienna',
      country: 'Austria',
      region: 'Europe',
      lat: 48.2082,
      lng: 16.3738,
      tz: 1,
      dstRegion: 'EU',
      elements: { Wood: 20, Fire: 14, Earth: 22, Metal: 24, Water: 20 },
      profile: 'Danube classical order, unhurried institutions, Central Europe hub.'
    },
    {
      id: 'prague',
      name: 'Prague, Czechia',
      shortName: 'Prague',
      country: 'Czechia',
      region: 'Europe',
      lat: 50.0755,
      lng: 14.4378,
      tz: 1,
      dstRegion: 'EU',
      elements: { Wood: 18, Fire: 14, Earth: 24, Metal: 24, Water: 20 },
      profile: 'Stone craftsmanship, Central European engineering & steady pacing (Earth/Metal).'
    },
    {
      id: 'warsaw',
      name: 'Warsaw, Poland',
      shortName: 'Warsaw',
      country: 'Poland',
      region: 'Europe',
      lat: 52.2297,
      lng: 21.0122,
      tz: 1,
      dstRegion: 'EU',
      elements: { Wood: 20, Fire: 14, Earth: 22, Metal: 24, Water: 20 },
      profile: 'Rebuilt Eastern-Central commerce & engineering growth hub (Metal/Earth).'
    },

    // Asia (14)
    {
      id: 'seoul',
      name: 'Seoul, South Korea',
      shortName: 'Seoul',
      country: 'South Korea',
      region: 'Asia',
      lat: 37.5665,
      lng: 126.978,
      tz: 9,
      dstRegion: 'NONE',
      elements: { Wood: 18, Fire: 22, Earth: 18, Metal: 24, Water: 18 },
      profile: 'Han River granite hills, fast product execution, intense competitive pace (Metal/Fire).'
    },
    {
      id: 'busan',
      name: 'Busan, South Korea',
      shortName: 'Busan',
      country: 'South Korea',
      region: 'Asia',
      lat: 35.1796,
      lng: 129.0756,
      tz: 9,
      dstRegion: 'NONE',
      elements: { Wood: 18, Fire: 18, Earth: 16, Metal: 18, Water: 30 },
      profile: 'Maritime port city, milder coastal winds, logistics & hospitality (Water).'
    },
    {
      id: 'tokyo',
      name: 'Tokyo, Japan',
      shortName: 'Tokyo',
      country: 'Japan',
      region: 'Asia',
      lat: 35.6762,
      lng: 139.6503,
      tz: 9,
      dstRegion: 'NONE',
      elements: { Wood: 18, Fire: 18, Earth: 16, Metal: 26, Water: 22 },
      profile: 'Pacific bay precision, rail clockwork, disciplined craft & design (Metal/Water).'
    },
    {
      id: 'osaka',
      name: 'Osaka, Japan',
      shortName: 'Osaka',
      country: 'Japan',
      region: 'Asia',
      lat: 34.6937,
      lng: 135.5023,
      tz: 9,
      dstRegion: 'NONE',
      elements: { Wood: 18, Fire: 22, Earth: 20, Metal: 18, Water: 22 },
      profile: 'Merchant vitality, warm street hospitality, pragmatic trade (Fire/Water/Earth).'
    },
    {
      id: 'beijing',
      name: 'Beijing, China',
      shortName: 'Beijing',
      country: 'China',
      region: 'Asia',
      lat: 39.9042,
      lng: 116.4074,
      tz: 8,
      dstRegion: 'NONE',
      elements: { Wood: 14, Fire: 18, Earth: 28, Metal: 26, Water: 14 },
      profile: 'Northern dry continental plain, institutional policy & research centers (Earth/Metal).'
    },
    {
      id: 'shanghai',
      name: 'Shanghai, China',
      shortName: 'Shanghai',
      country: 'China',
      region: 'Asia',
      lat: 31.2304,
      lng: 121.4737,
      tz: 8,
      dstRegion: 'NONE',
      elements: { Wood: 18, Fire: 20, Earth: 16, Metal: 22, Water: 24 },
      profile: 'Yangtze delta commerce, humid coastal trade & global finance (Water/Metal).'
    },
    {
      id: 'urumqi',
      name: 'Urumqi, China',
      shortName: 'Urumqi',
      country: 'China',
      region: 'Asia',
      lat: 43.8256,
      lng: 87.6168,
      tz: 8,
      dstRegion: 'NONE',
      elements: { Wood: 10, Fire: 14, Earth: 34, Metal: 28, Water: 14 },
      profile: 'High continental basin far west of Beijing meridian (-130m solar shift; Earth/Metal).'
    },
    {
      id: 'hong-kong',
      name: 'Hong Kong',
      shortName: 'Hong Kong',
      country: 'China',
      region: 'Asia',
      lat: 22.3193,
      lng: 114.1694,
      tz: 8,
      dstRegion: 'NONE',
      elements: { Wood: 14, Fire: 24, Earth: 14, Metal: 24, Water: 24 },
      profile: 'Vertical harbor density, rapid capital liquidity (Water/Metal/Fire).'
    },
    {
      id: 'taipei',
      name: 'Taipei, Taiwan',
      shortName: 'Taipei',
      country: 'Taiwan',
      region: 'Asia',
      lat: 25.033,
      lng: 121.5654,
      tz: 8,
      dstRegion: 'NONE',
      elements: { Wood: 22, Fire: 20, Earth: 16, Metal: 18, Water: 24 },
      profile: 'Subtropical basin, semiconductor precision & approachable daily cadence (Water/Wood).'
    },
    {
      id: 'singapore',
      name: 'Singapore',
      shortName: 'Singapore',
      country: 'Singapore',
      region: 'Asia',
      lat: 1.3521,
      lng: 103.8198,
      tz: 8,
      dstRegion: 'NONE',
      elements: { Wood: 20, Fire: 26, Earth: 14, Metal: 18, Water: 22 },
      profile: 'Equatorial maritime hub, structured rule of law & tropical warmth (Fire/Water).'
    },
    {
      id: 'bangkok',
      name: 'Bangkok, Thailand',
      shortName: 'Bangkok',
      country: 'Thailand',
      region: 'Asia',
      lat: 13.7563,
      lng: 100.5018,
      tz: 7,
      dstRegion: 'NONE',
      elements: { Wood: 20, Fire: 30, Earth: 16, Metal: 12, Water: 22 },
      profile: 'River delta heat, entrepreneurial adaptability, creative hospitality (Fire/Water).'
    },
    {
      id: 'kuala-lumpur',
      name: 'Kuala Lumpur, Malaysia',
      shortName: 'Kuala Lumpur',
      country: 'Malaysia',
      region: 'Asia',
      lat: 3.139,
      lng: 101.6869,
      tz: 8,
      dstRegion: 'NONE',
      elements: { Wood: 22, Fire: 26, Earth: 18, Metal: 14, Water: 20 },
      profile: 'Equatorial valley, multilingual business gateway, steady cost margin (Fire/Wood).'
    },
    {
      id: 'mumbai',
      name: 'Mumbai, India',
      shortName: 'Mumbai',
      country: 'India',
      region: 'Asia',
      lat: 19.076,
      lng: 72.8777,
      tz: 5.5,
      dstRegion: 'NONE',
      elements: { Wood: 14, Fire: 28, Earth: 18, Metal: 18, Water: 22 },
      profile: 'Arabian Sea peninsula, dense commercial & media acceleration (Fire/Water).'
    },
    {
      id: 'bengaluru',
      name: 'Bengaluru, India',
      shortName: 'Bengaluru',
      country: 'India',
      region: 'Asia',
      lat: 12.9716,
      lng: 77.5946,
      tz: 5.5,
      dstRegion: 'NONE',
      elements: { Wood: 24, Fire: 22, Earth: 22, Metal: 18, Water: 14 },
      profile: 'Breezy Deccan plateau, global software engineering hub (Wood/Fire/Earth).'
    },

    // Middle East, Oceania & Latin America (8)
    {
      id: 'dubai',
      name: 'Dubai, UAE',
      shortName: 'Dubai',
      country: 'UAE',
      region: 'Middle East, Oceania & Latin America',
      lat: 25.2048,
      lng: 55.2708,
      tz: 4,
      dstRegion: 'NONE',
      elements: { Wood: 8, Fire: 34, Earth: 26, Metal: 22, Water: 10 },
      profile: 'Desert skyline, tax-free capital transit, high solar intensity (Fire/Earth/Metal).'
    },
    {
      id: 'tel-aviv',
      name: 'Tel Aviv, Israel',
      shortName: 'Tel Aviv',
      country: 'Israel',
      region: 'Middle East, Oceania & Latin America',
      lat: 32.0853,
      lng: 34.7818,
      tz: 2,
      dstRegion: 'NONE',
      elements: { Wood: 16, Fire: 28, Earth: 18, Metal: 20, Water: 18 },
      profile: 'Mediterranean coast, deep-tech R&D urgency (Fire/Metal).'
    },
    {
      id: 'sydney',
      name: 'Sydney, Australia',
      shortName: 'Sydney',
      country: 'Australia',
      region: 'Middle East, Oceania & Latin America',
      lat: -33.8688,
      lng: 151.2093,
      tz: 10,
      dstRegion: 'AU',
      elements: { Wood: 20, Fire: 22, Earth: 16, Metal: 18, Water: 24 },
      profile: 'Pacific harbor clarity, balanced outdoor-and-finance rhythm (Water/Fire/Wood).'
    },
    {
      id: 'melbourne',
      name: 'Melbourne, Australia',
      shortName: 'Melbourne',
      country: 'Australia',
      region: 'Middle East, Oceania & Latin America',
      lat: -37.8136,
      lng: 144.9631,
      tz: 10,
      dstRegion: 'AU',
      elements: { Wood: 24, Fire: 16, Earth: 18, Metal: 20, Water: 22 },
      profile: 'Arts, education & café culture, four-seasons-in-a-day bay air (Wood/Water).'
    },
    {
      id: 'auckland',
      name: 'Auckland, New Zealand',
      shortName: 'Auckland',
      country: 'New Zealand',
      region: 'Middle East, Oceania & Latin America',
      lat: -36.8485,
      lng: 174.7633,
      tz: 12,
      dstRegion: 'AU',
      elements: { Wood: 28, Fire: 14, Earth: 14, Metal: 14, Water: 30 },
      profile: 'Volcanic isthmus between two oceans, quiet green pace (Water/Wood).'
    },
    {
      id: 'sao-paulo',
      name: 'São Paulo, Brazil',
      shortName: 'São Paulo',
      country: 'Brazil',
      region: 'Middle East, Oceania & Latin America',
      lat: -23.5505,
      lng: -46.6333,
      tz: -3,
      dstRegion: 'NONE',
      elements: { Wood: 20, Fire: 26, Earth: 22, Metal: 18, Water: 14 },
      profile: 'Vast South American financial & creative metropolis (Fire/Earth/Wood).'
    },
    {
      id: 'buenos-aires',
      name: 'Buenos Aires, Argentina',
      shortName: 'Buenos Aires',
      country: 'Argentina',
      region: 'Middle East, Oceania & Latin America',
      lat: -34.6037,
      lng: -58.3816,
      tz: -3,
      dstRegion: 'NONE',
      elements: { Wood: 22, Fire: 18, Earth: 20, Metal: 18, Water: 22 },
      profile: 'Rio de la Plata literary atmosphere, temperate southern port (Wood/Water).'
    },
    {
      id: 'johannesburg',
      name: 'Johannesburg, South Africa',
      shortName: 'Johannesburg',
      country: 'South Africa',
      region: 'Middle East, Oceania & Latin America',
      lat: -26.2041,
      lng: 28.0473,
      tz: 2,
      dstRegion: 'NONE',
      elements: { Wood: 16, Fire: 24, Earth: 28, Metal: 24, Water: 8 },
      profile: 'Highveld plateau sunshine, mineral & enterprise crossroads (Earth/Metal/Fire).'
    }
  ];

  var REGIONS = [
    'North America',
    'Europe',
    'Asia',
    'Middle East, Oceania & Latin America'
  ];

  function getCityById(id) {
    if (!id) return null;
    for (var i = 0; i < CITIES.length; i++) {
      if (CITIES[i].id === id) return CITIES[i];
    }
    return null;
  }

  function getCitiesByRegion() {
    var grouped = {};
    REGIONS.forEach(function (r) { grouped[r] = []; });
    CITIES.forEach(function (c) {
      if (!grouped[c.region]) grouped[c.region] = [];
      grouped[c.region].push(c);
    });
    return grouped;
  }

  function escAttr(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function renderCityOptionsHtml(selectedId) {
    var grouped = getCitiesByRegion();
    var html = '';
    REGIONS.forEach(function (region) {
      var list = grouped[region] || [];
      html += '<optgroup label="' + escAttr(region) + '">';
      list.forEach(function (city) {
        var sel = city.id === selectedId ? ' selected' : '';
        html += '<option value="' + escAttr(city.id) + '"' + sel + '>' +
          escAttr(city.name + ' (UTC' + (city.tz >= 0 ? '+' : '') + city.tz + ')') +
          '</option>';
      });
      html += '</optgroup>';
    });
    return html;
  }

  return {
    CITIES: CITIES,
    REGIONS: REGIONS,
    getCityById: getCityById,
    getCitiesByRegion: getCitiesByRegion,
    renderCityOptionsHtml: renderCityOptionsHtml
  };
});
