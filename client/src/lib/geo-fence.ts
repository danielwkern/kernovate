export const GEO_FENCE_CONFIG = {
  center: {
    lat: 40.4842,
    lon: -88.9937,
  },
  radiusMiles: 30,
  centerLabel: "107 Caroline St, Bloomington, IL 61701",
};

// ZIP codes within the service area (McLean County and nearby communities).
// This allowlist is checked first so that valid local addresses are never
// blocked by a transient geocoding API failure.
const SERVICE_AREA_ZIPS = new Set([
  // Bloomington / Normal
  "61701", "61702", "61703", "61704", "61705", "61709", "61710",
  "61720", "61721", "61722", "61725", "61726", "61727", "61728",
  "61729", "61730", "61731", "61732", "61733", "61734", "61735",
  "61736", "61737", "61738", "61739", "61740", "61741", "61742",
  "61743", "61744", "61745", "61747", "61748", "61749", "61750",
  "61751", "61752", "61753", "61754", "61755", "61756", "61758",
  "61759", "61760", "61761", "61762", "61764", "61769", "61771",
  "61772", "61773", "61774", "61775", "61776", "61777", "61778",
]);

function haversineDistanceMiles(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 3958.8;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export async function isAddressInServiceArea(
  address1: string,
  city: string,
  state: string,
  zip: string
): Promise<{ inRange: boolean; error?: string }> {
  // Fast path: if the ZIP is in our known service area, skip the API call.
  const normalizedZip = zip.trim().slice(0, 5);
  if (SERVICE_AREA_ZIPS.has(normalizedZip)) {
    return { inRange: true };
  }

  const query = encodeURIComponent(`${address1}, ${city}, ${state} ${zip}`);
  const url = `https://nominatim.openstreetmap.org/search?q=${query}&format=json&limit=1`;

  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Kernovate/1.0 (info@kernovate.org)",
      },
    });

    if (!response.ok) {
      return { inRange: false, error: OUT_OF_SERVICE_AREA_MESSAGE };
    }

    const results = await response.json();

    if (!results || results.length === 0) {
      return { inRange: false, error: OUT_OF_SERVICE_AREA_MESSAGE };
    }

    const { lat, lon } = results[0];
    const distance = haversineDistanceMiles(
      GEO_FENCE_CONFIG.center.lat,
      GEO_FENCE_CONFIG.center.lon,
      parseFloat(lat),
      parseFloat(lon)
    );

    if (distance > GEO_FENCE_CONFIG.radiusMiles) {
      return { inRange: false, error: OUT_OF_SERVICE_AREA_MESSAGE };
    }

    return { inRange: true };
  } catch {
    return { inRange: false, error: OUT_OF_SERVICE_AREA_MESSAGE };
  }
}

export const OUT_OF_SERVICE_AREA_MESSAGE =
  "This address is outside our service area. Please contact us at info@kernovate.org or 309-846-1070 for manual review.";