export async function POST(request) {
  const payload = await request.json().catch(() => null);
  const address = typeof payload?.address === 'string' ? payload.address.trim() : '';
  if (address.length < 8 || address.length > 250) {
    return Response.json({error: 'Enter a street address, city and state or ZIP code.'}, {status: 400});
  }

  const endpoint = new URL('https://geocoding.geo.census.gov/geocoder/geographies/onelineaddress');
  endpoint.search = new URLSearchParams({
    address,
    benchmark: 'Public_AR_Current',
    vintage: 'Current_Current',
    format: 'json',
  });

  try {
    const response = await fetch(endpoint, {cache: 'no-store', signal: AbortSignal.timeout(10000)});
    if (!response.ok) throw new Error('Census lookup failed');

    const {result} = await response.json();
    const districts = new Map();
    for (const match of result.addressMatches) {
      const state = match.addressComponents.state;
      for (const [layer, records] of Object.entries(match.geographies)) {
        const congress = layer.match(/^(\d+)(?:st|nd|rd|th) Congressional Districts$/)?.[1];
        if (!congress || !/^[A-Z]{2}$/.test(state)) continue;
        for (const district of records) {
          const number = district['CD' + congress];
          if (!/^\d{2}$/.test(number)) continue;
          const id = state + '-' + number;
          districts.set(id, {id, congress});
        }
      }
    }
    return Response.json({districts: [...districts.values()]}, {headers: {'Cache-Control': 'no-store'}});
  } catch {
    return Response.json({error: 'The Census address lookup is unavailable. Try again or use the U.S. House lookup.'}, {status: 502});
  }
}
