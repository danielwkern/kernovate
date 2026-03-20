export const GEO_FENCE_CONFIG = {
  center: {
    lat: 40.4842,
    lon: -88.9937,
  },
  radiusMiles: 30,
  centerLabel: "107 Caroline St, Bloomington, IL 61701",
};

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
  const query = encodeURIComponent(`${address1}, ${city}, ${state} ${zip}`);
  const url = `https://nominatim.openstreetmap.org/search?q=${query}&format=json&limit=1`;

  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Kernovate/1.0 (info@kernovate.org)",
      },
    });

    if (!response.ok) {
      return { inRange: true, error: "Could not verify address location. Please try again." };
    }

    const results = await response.json();

    if (!results || results.length === 0) {
      return { inRange: false, error: "Address could not be found. Please double-check the address and try again." };
    }

    const { lat, lon } = results[0];
    const distance = haversineDistanceMiles(
      GEO_FENCE_CONFIG.center.lat,
      GEO_FENCE_CONFIG.center.lon,
      parseFloat(lat),
      parseFloat(lon)
    );

    return { inRange: distance <= GEO_FENCE_CONFIG.radiusMiles };
  } catch {
    return { inRange: true, error: "Could not verify address location. Please try again." };
  }
}

export const OUT_OF_SERVICE_AREA_MESSAGE =
  "This address is outside our service area. Please contact us at info@kernovate.org or 309-846-1070 for manual review.";
