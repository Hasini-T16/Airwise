// Pure logic: AQI categories, health impact, personalised plan. No DOM, no network.
(function (root) {
  const BANDS = [
    { max: 50, label: 'Good', level: 0 }, { max: 100, label: 'Satisfactory', level: 1 },
    { max: 200, label: 'Moderate', level: 2 }, { max: 300, label: 'Poor', level: 3 },
    { max: 400, label: 'Very poor', level: 4 }, { max: Infinity, label: 'Severe', level: 5 }
  ];
  const band = (aqi) => BANDS.find((b) => aqi <= b.max);
  // Berkeley Earth rule of thumb: 22 ug/m3 PM2.5 over 24h ~ 1 cigarette.
  const cigarettes = (pm25) => Math.round((pm25 / 22) * 10) / 10;
  // Approximate India-AQI -> PM2.5 (ug/m3) for when only AQI is known.
  const pmFromAqi = (aqi) => aqi <= 50 ? aqi * 0.6 : aqi <= 100 ? 30 + (aqi - 50) * 0.6
    : aqi <= 200 ? 60 + (aqi - 100) * 0.3 : aqi <= 300 ? 90 + (aqi - 200) * 0.6
    : aqi <= 400 ? 150 + (aqi - 300) * 1.0 : 250 + (aqi - 400) * 0.6;

  function buildPlan(p) {
    const aqi = Math.max(0, Math.min(999, Number(p.aqi) || 0));
    const b = band(aqi), pm = p.pm25 != null ? p.pm25 : pmFromAqi(aqi);
    const vulnerable = p.children || p.elderly || p.asthma;
    const plan = [];
    const add = (area, action, impact, level) => plan.push({ area, action, impact, level });

    if (b.level >= 3) add('Outdoor time', vulnerable
      ? 'Keep children, elders and anyone with asthma indoors; skip outdoor play and morning walks.'
      : 'Move exercise indoors; limit outdoor time to essential trips under an hour.',
      `Breathing ${Math.round(pm)} ug/m3 PM2.5 outdoors is roughly ${cigarettes(pm)} cigarettes a day of exposure.`, 'high');
    else if (b.level === 2) add('Outdoor time', 'Shorten outdoor exercise and prefer late afternoon, when mixing is better.',
      'Lower exertion means less air inhaled, so a smaller dose reaches the lungs.', 'mid');
    else add('Outdoor time', 'Air is acceptable; ventilate your home and enjoy outdoor activity.', 'No extra protection needed today.', 'low');

    if (b.level >= 2) {
      add('Mask', 'Wear a fitted N95/FFP2 outdoors. Cloth and surgical masks filter little PM2.5.',
        'A well-sealed N95 removes about 95% of fine particles.', b.level >= 3 ? 'high' : 'mid');
      add('Ventilation', p.purifier
        ? 'Keep windows shut and run your purifier on auto. Air the room briefly at midday if the AQI dips.'
        : 'Keep windows shut during morning and evening peaks. Seal door gaps with draught strips.',
        'Winter inversion traps smoke near the ground at dawn and dusk.', 'mid');
      if (!p.purifier) add('Indoor air', 'Run a HEPA purifier sized for the room, or build a box-fan filter with a MERV 13 filter.',
        'Can cut indoor PM2.5 by 50 to 80% in a closed room.', 'mid');
      add('Indoor air', 'Skip incense, candles and sprays. Damp-mop instead of sweeping; add a few low-light plants for comfort, but rely on filters for cleaning.',
        'Sweeping and burning indoors re-suspend and add fine particles.', 'low');
    }
    const modes = {
      car: ['Commute', 'Carpool or switch one trip a week to metro or bus. Use recirculate mode in traffic.',
        'One fewer solo car trip a week avoids roughly 2 to 4 kg CO2.'],
      bike: ['Commute', b.level >= 3 ? 'Avoid cycling or walking in peak traffic today; if you must, wear an N95 and use side lanes.' : 'Choose low-traffic lanes; they can have far lower exposure than main roads.',
        'Heavy breathing while exercising near traffic raises the inhaled dose.'],
      transit: ['Commute', 'Public transport is a good choice: it cuts your per-trip emissions by about two thirds versus a car.',
        'Wear an N95 at crowded stops in poor air.']
    };
    const m = modes[p.commute]; if (m) add(m[0], m[1], m[2], p.commute === 'bike' && b.level >= 3 ? 'high' : 'low');

    const fuels = {
      wood: ['Cooking', 'Move to LPG or induction if you can; until then cook with a chimney or an open window and a lid on pots.',
        'Solid-fuel cooking is a major source of household PM2.5.'],
      lpg: ['Cooking', 'Use the exhaust fan while cooking and for 10 minutes after.', 'Removes cooking particles and NO2 at the source.'],
      induction: ['Cooking', 'Great choice. Induction adds no combustion fumes indoors.', 'Keeps kitchen PM2.5 close to background.']
    };
    const f = fuels[p.cooking]; if (f) add(f[0], f[1], f[2], p.cooking === 'wood' ? 'high' : 'low');

    add('Community', 'Never burn leaves, plastic or garbage. Use electric heaters or layers instead of open fires.',
      'One heap of burning waste can raise local PM2.5 for a whole street.', 'low');
    if (p.children) add('Children', 'Wash hands and face after coming in; keep school bags out of bedrooms; ask the school to move PE indoors.',
      'Children breathe faster per kilo, so the same air does more damage.', b.level >= 3 ? 'high' : 'mid');
    if (p.asthma) add('Health', 'Keep reliever inhalers handy and follow your doctor\'s action plan. Seek care for wheeze or breathlessness.',
      'Smog days are the commonest trigger for flare-ups.', 'high');
    const order = { high: 0, mid: 1, low: 2 };
    plan.sort((x, y) => order[x.level] - order[y.level]);
    return { aqi, band: b.label, level: b.level, pm25: Math.round(pm), cigarettes: cigarettes(pm), plan };
  }
  const api = { band, cigarettes, pmFromAqi, buildPlan };
  if (typeof module !== 'undefined') module.exports = api; else root.Advice = api;
})(typeof window !== 'undefined' ? window : globalThis);
