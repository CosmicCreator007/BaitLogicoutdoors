export const places = [
  { id: 'highland', name: 'Highland, IL', lat: 38.7395, lon: -89.6712, station: '05593000' },
  { id: 'carlyle', name: 'Carlyle Lake, IL', lat: 38.644, lon: -89.347, station: '05593000' },
  { id: 'horseshoe', name: 'Horseshoe Lake, IL', lat: 38.708, lon: -90.089, station: '07010000' },
  { id: 'drost', name: 'Drost Park, IL', lat: 38.714, lon: -89.953, station: '07010000' },
  { id: 'mississippi', name: 'Mississippi River · St. Louis', lat: 38.629, lon: -90.175, station: '07010000' },
]
export type Place = { id: string; name: string; lat: number; lon: number; station?: string }
export const stations = [
  { id: '05593000', name: 'Kaskaskia River at Carlyle' },
  { id: '07010000', name: 'Mississippi River at St. Louis' },
]

export type Weather = {
  time?: string; station?: string; temperature: number | null; wind: number | null; pressure: number | null
}
type Quantity = { value: number | null }
export type WaterReading = { parameter_code: string; value: string; unit_of_measure: string; time: string; approval_status: string }

export async function getJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const result = await fetch(url, { signal })
  if (!result.ok) throw new Error('Source unavailable')
  return result.json() as Promise<T>
}

export async function getWeather(place: Place, signal: AbortSignal): Promise<Weather> {
  const point = await getJson<{ properties: { observationStations: string } }>(
    `https://api.weather.gov/points/${place.lat.toFixed(4)},${place.lon.toFixed(4)}`, signal,
  )
  const nearby = await getJson<{ features: { properties: { stationIdentifier: string } }[] }>(point.properties.observationStations, signal)
  for (const station of nearby.features.slice(0, 3)) {
    const stationId = station.properties.stationIdentifier
    try {
      const { properties: obs } = await getJson<{ properties: { timestamp: string; temperature: Quantity; windSpeed: Quantity; barometricPressure: Quantity } }>(
        `https://api.weather.gov/stations/${stationId}/observations/latest`, signal,
      )
      const temperature = obs.temperature?.value ?? null
      const wind = obs.windSpeed?.value ?? null
      const pressure = obs.barometricPressure?.value ?? null
      if ([temperature, wind, pressure].some(value => typeof value === 'number')) {
        return { time: obs.timestamp, station: stationId, temperature, wind, pressure }
      }
    } catch {
      if (signal.aborted) throw new Error('Observation request ended')
    }
  }
  throw new Error('No observations available')
}

export async function getWater(station: string, signal: AbortSignal) {
  const { features } = await getJson<{ features: { properties: WaterReading }[] }>(
    `https://api.waterdata.usgs.gov/ogcapi/v0/collections/latest-continuous/items?monitoring_location_id=USGS-${station}&f=json&limit=100`, signal,
  )
  return features.map(feature => feature.properties).filter(reading => reading.value != null && String(reading.value).trim() !== '' && Number.isFinite(Number(reading.value)))
}

export function readLocal<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback } catch { return fallback }
}
export function storeLocal(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true } catch { return false }
}
export function timestamp(value?: string) {
  if (!value || !Number.isFinite(Date.parse(value))) return 'Time unavailable'
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}
export function formatWeather(value: number | null | undefined, convert: (n: number) => string) {
  return typeof value === 'number' && Number.isFinite(value) ? convert(value) : '—'
}

export const concernTypes = [
  ['fish', 'Fish kill or distressed fish'],
  ['pollution', 'Pollution, spill, or dumping'],
  ['violation', 'Poaching or conservation violation'],
  ['habitat', 'Habitat damage'],
  ['invasive', 'Invasive species or wildlife concern'],
] as const
export type ConcernType = typeof concernTypes[number][0]
type Resource = { title: string; href: string; detail: string }
const ilEpa = { title: 'Illinois EPA pollution complaint', href: 'https://epa.illinois.gov/pollution-complaint/submit-a-complaint.html', detail: 'Pollution, illegal dumping, and suspected contamination.' }
const ilDnr = { title: 'Illinois DNR conservation reporting', href: 'https://dnr.illinois.gov/lawenforcement/target-poachers.html', detail: 'Find the reporting line for a conservation violation or wildlife concern.' }
const ilContact = { title: 'Contact Illinois DNR', href: 'https://dnr.illinois.gov/about/contact.html', detail: 'Ask for the fisheries or natural heritage office that covers the affected water.' }
const moDnr = { title: 'Missouri DNR environmental concern', href: 'https://dnr.mo.gov/reporting/environmental-concern', detail: 'Report spills, dumping, water pollution, or environmental damage.' }
const moMdc = { title: 'Missouri MDC conservation reporting', href: 'https://mdc.mo.gov/contact-engage/report-illegal-activity', detail: 'Official reporting instructions for poaching and conservation violations.' }
const moFish = { title: 'Missouri MDC fish-kill guidance', href: 'https://mdc.mo.gov/fishing/protect-missouri-fishing/fish-kills', detail: 'Official reporting instructions and contacts for distressed or dead fish.' }
const moInvasive = { title: 'Missouri MDC invasive species guidance', href: 'https://mdc.mo.gov/wildlife/invasive-animals', detail: 'Find species-specific identification and reporting information.' }

const routes: Record<'IL' | 'MO', Record<ConcernType, Resource[]>> = {
  IL: { fish: [ilContact, ilEpa], pollution: [ilEpa], violation: [ilDnr], habitat: [ilContact, ilDnr], invasive: [ilContact] },
  MO: { fish: [moFish, moDnr], pollution: [moDnr], violation: [moMdc], habitat: [moDnr, moMdc], invasive: [moInvasive] },
}
export function agencyRoutes(state: 'IL' | 'MO', concern: ConcernType) { return routes[state][concern] }
