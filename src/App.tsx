import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Binoculars, BookOpen, CalendarDays,
  ChevronDown, Compass, Crosshair, Download, Fish, Gauge, Leaf, Map as MapIcon, MapPin, Menu,
  Radio, ShieldAlert, ThermometerSun, Trash2, Upload, Waves, Wind, X,
} from 'lucide-react'
import {
  agencyRoutes, concernTypes, formatWeather, getWater, getWeather, places, readLocal,
  stations, storeLocal, timestamp, type ConcernType, type Place, type WaterReading, type Weather,
} from './field'

const wrap = 'mx-auto w-full max-w-[1328px] px-5 sm:px-8 lg:px-12'
const kicker = 'font-mono text-[14px] font-medium uppercase tracking-[.14em]'
const solid = 'inline-flex min-h-12 items-center justify-center gap-2.5 rounded-lg bg-moss px-5 py-3 text-sm font-bold text-ink transition-colors hover:bg-[#eaf4bc] motion-reduce:transition-none'
const outline = 'inline-flex min-h-12 items-center justify-center gap-2.5 rounded-lg border border-ink/25 px-5 py-3 text-sm font-bold text-ink transition-colors hover:bg-tint motion-reduce:transition-none'
const inputStyle = 'min-h-12 w-full rounded-lg border border-[#9ba99f] bg-panel px-3 py-2.5 text-base text-ink'
const cardStyle = 'rounded-2xl border border-line bg-panel p-5 sm:p-7'
const communityUrl = import.meta.env.VITE_COMMUNITY_URL || 'https://bait-logic.com/#community'

const tools = [
  { id: 'maps', title: 'Explore maps', nav: 'Maps', icon: MapIcon, color: 'bg-[#e5ede1]', detail: 'Find nearby lakes, rivers, and places to get on the water.', action: 'Open maps' },
  { id: 'water', title: 'Water intelligence', nav: 'Water data', icon: Waves, color: 'bg-[#e1edeb]', detail: 'Check weather observations and USGS station readings before you head out.', action: 'Check conditions' },
  { id: 'log', title: 'Catch journal', nav: 'Catch journal', icon: Fish, color: 'bg-[#edf0d9]', detail: 'Keep a private record of your catches and what worked.', action: 'Open journal' },
  { id: 'conservation', title: 'Report a concern', nav: 'Report a concern', icon: Leaf, color: 'bg-[#e5ede1]', detail: 'Document a concern and find the agency that can respond.', action: 'Find a reporting route' },
  { id: 'learn', title: 'Learn & explore', nav: 'Learn', icon: BookOpen, color: 'bg-[#f1eadc]', detail: 'Build skills in fishing, outdoor safety, and water stewardship.', action: 'Explore field guides' },
  { id: 'connect', title: 'Community & events', nav: 'Community', icon: CalendarDays, color: 'bg-[#ede8e0]', detail: 'Connect with local anglers or find an outdoor event near you.', action: 'Find your community' },
] as const

type ToolId = typeof tools[number]['id']
type View = 'home' | ToolId
type Load<T> = { state: 'loading' | 'ready' | 'error'; value?: T }

function currentView(): View {
  const hash = window.location.hash.slice(1)
  const alias = hash === 'community' || hash === 'events' ? 'connect' : hash === 'conditions' || hash === 'depth' ? 'water' : hash === 'safety' ? 'learn' : hash
  return tools.find(tool => tool.id === alias)?.id ?? 'home'
}

function useWeather(place: Place, refresh: number) {
  const [data, setData] = useState<Load<Weather>>({ state: 'loading' })
  useEffect(() => {
    const controller = new AbortController()
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(12000)])
    setData({ state: 'loading' })
    getWeather(place, signal).then(value => {
      if (!controller.signal.aborted) setData({ state: 'ready', value })
    }).catch(() => {
      if (!controller.signal.aborted) setData({ state: 'error' })
    })
    return () => controller.abort()
  }, [place, refresh])
  return data
}

function Brand({ dark = false }: { dark?: boolean }) {
  return <a href="#home" aria-label="BaitLogic Outdoors home" className="inline-flex min-h-12 shrink-0 items-center gap-2.5">
    <img src="/baitlogic-mark.webp" alt="" width="44" height="44" className="size-11 rounded-full object-cover" onError={event => { event.currentTarget.hidden = true }} />
    <span className="grid leading-none">
      <span className={`font-display text-[25px] font-semibold tracking-[-.045em] ${dark ? 'text-paper' : 'text-ink'}`}>BaitLogic</span>
      <span className={`mt-1 font-mono text-[14px] font-medium uppercase tracking-[.17em] ${dark ? 'text-moss' : 'text-muted'}`}>Outdoors</span>
    </span>
  </a>
}

function Header({ view, place, openLocation, openMenu }: { view: View; place: Place; openLocation: () => void; openMenu: () => void }) {
  return <header className="border-b border-line bg-paper">
    <div className={`${wrap} flex min-h-[76px] items-center justify-between gap-3 py-2.5`}>
      <Brand />
      <nav aria-label="Main navigation" className="hidden items-center gap-4 lg:flex xl:gap-7">
        {[{ id: 'home', nav: 'Home' }, ...tools.filter(tool => tool.id !== 'conservation')].map(link =>
          <a key={link.id} href={`#${link.id}`} aria-current={view === link.id ? 'page' : undefined} className={`inline-flex min-h-11 items-center whitespace-nowrap border-b-2 px-0.5 text-sm font-bold ${view === link.id ? 'border-[#527c59] text-ink' : 'border-transparent text-muted hover:text-ink'}`}>{link.nav}</a>,
        )}
      </nav>
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <button onClick={openLocation} aria-label={`Change location: ${place.name}`} className="inline-flex size-11 shrink-0 items-center justify-center gap-1.5 rounded-lg text-sm font-bold hover:bg-tint sm:w-auto sm:px-1.5">
          <MapPin size={17} /><span className="hidden max-w-32 truncate sm:inline">{place.name}</span><ChevronDown size={13} className="hidden sm:block" />
        </button>
        <a href="#conservation" className="hidden min-h-11 items-center gap-2 whitespace-nowrap rounded-lg bg-ink px-4 text-sm font-bold text-paper hover:bg-[#2d5143] md:inline-flex">Report a concern <ArrowUpRight size={15} /></a>
        <button onClick={openMenu} aria-label="Open navigation" className="grid size-11 shrink-0 place-items-center rounded-lg border border-line hover:bg-tint lg:hidden"><Menu size={21} /></button>
      </div>
    </div>
  </header>
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])
  return <dialog ref={dialog} aria-labelledby="dialog-title" onCancel={onClose} onClick={event => { if (event.target === event.currentTarget) onClose() }} className="m-auto max-h-[85dvh] w-[min(calc(100%-2rem),32rem)] rounded-2xl border border-line bg-panel p-0 text-ink shadow-xl backdrop:bg-ink/65">
    <div className="p-5 sm:p-7">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 id="dialog-title" className="font-display text-3xl">{title}</h2>
        <button onClick={onClose} aria-label="Close dialog" className="grid size-11 shrink-0 place-items-center rounded-lg border border-line hover:bg-tint"><X size={20} /></button>
      </div>
      {children}
    </div>
  </dialog>
}

function LocationPicker({ place, choose, close }: { place: Place; choose: (place: Place) => void; close: () => void }) {
  const [query, setQuery] = useState('')
  const [message, setMessage] = useState('')
  const [locating, setLocating] = useState(false)
  const active = useRef(true)
  useEffect(() => { active.current = true; return () => { active.current = false } }, [])
  const matches = places.filter(item => item.name.toLowerCase().includes(query.trim().toLowerCase()))
  function locate() {
    if (!navigator.geolocation) { setMessage('Location is not supported by this browser.'); return }
    setLocating(true)
    setMessage('Requesting your location…')
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      if (active.current) choose({ id: 'gps', name: 'Current location', lat: coords.latitude, lon: coords.longitude })
    }, () => {
      if (!active.current) return
      setLocating(false)
      setMessage('Could not access your location. Check browser permissions or choose an area below.')
    }, { timeout: 10000, maximumAge: 60000 })
  }
  return <Modal title="Choose a location" onClose={close}>
    <p className="mb-4 text-muted">Your choice is saved on this device. The selected coordinates are sent to the National Weather Service to look up observations.</p>
    <Field label="Search local areas"><input className={inputStyle} type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Try Carlyle or Highland" /></Field>
    <button onClick={locate} disabled={locating} className={`${outline} mt-3 w-full disabled:cursor-wait`}><Crosshair size={17} /> Use my location</button>
    <p role="status" className={message ? 'mt-2 text-sm text-muted' : 'sr-only'}>{message}</p>
    <div className="mt-4 grid gap-1">
      {matches.map(item => <button key={item.id} aria-pressed={place.id === item.id} onClick={() => choose(item)} className="flex min-h-11 items-center justify-between gap-2 rounded-lg px-3 text-left text-sm font-bold hover:bg-tint aria-pressed:bg-tint">{item.name}{place.id === item.id && <span className="font-normal text-muted">Selected</span>}</button>)}
      {!matches.length && <p className="py-2 text-sm text-muted">No matching local areas. Use your location or try a different search.</p>}
    </div>
  </Modal>
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="grid content-start gap-1.5 text-sm font-bold"><span>{label}</span>{children}</label>
}

function WeatherValues({ weather }: { weather: Load<Weather> }) {
  const values = [
    { label: 'Air temp', icon: ThermometerSun, value: formatWeather(weather.value?.temperature, n => `${Math.round(n * 1.8 + 32)}°F`) },
    { label: 'Wind', icon: Wind, value: formatWeather(weather.value?.wind, n => `${Math.round(n * .621371)} mph`) },
    { label: 'Pressure', icon: Gauge, value: formatWeather(weather.value?.pressure, n => `${(n / 3386.389).toFixed(2)} inHg`) },
  ]
  return <dl className="grid grid-cols-3 gap-1 divide-x divide-line py-3">
    {values.map(({ label, icon: Icon, value }, index) => <div key={label} className={`min-w-0 ${index ? 'pl-2 sm:pl-3.5' : ''}`}>
      <dt className="flex items-center gap-1.5 text-sm font-medium text-muted"><Icon size={15} className="shrink-0" />{label}</dt>
      <dd className="mt-2 text-base font-bold tracking-tight sm:text-[18px]">{value}</dd>
    </div>)}
  </dl>
}

function ObservationCard({ place, weather, openLocation }: { place: Place; weather: Load<Weather>; openLocation: () => void }) {
  return <aside aria-label="Field conditions" className="w-full max-w-[380px] rounded-2xl border border-white/70 bg-panel p-5 text-ink shadow-[0_12px_40px_#071d1960] sm:p-6">
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 font-mono text-[14px] font-semibold uppercase tracking-[.08em]"><span className="size-2 rounded-full bg-[#527c59]" /> Field conditions</div>
      <span className="rounded-full bg-tint px-2.5 py-1 font-mono text-xs font-semibold">NWS</span>
    </div>
    <button onClick={openLocation} className="flex min-h-11 max-w-full items-center gap-1.5 text-left text-sm font-bold text-muted hover:text-ink"><MapPin size={15} className="shrink-0" /><span className="truncate">{place.name}</span><ChevronDown size={14} className="shrink-0" /></button>
    <div className="border-y border-line"><WeatherValues weather={weather} /></div>
    <p role="status" className="mt-3 text-sm text-muted">{weather.state === 'ready' ? `Observed ${timestamp(weather.value?.time)}` : weather.state === 'loading' ? 'Checking the weather station…' : 'Observations unavailable right now.'}</p>
    <a href="#water" className="mt-1 inline-flex min-h-11 items-center gap-2 text-sm font-bold hover:underline">View water intelligence <ArrowUpRight size={16} /></a>
  </aside>
}

function Home({ place, weather, openLocation }: { place: Place; weather: Load<Weather>; openLocation: () => void }) {
  return <>
    <section className="relative isolate overflow-hidden bg-[#162e28] text-paper">
      <img src="/field-hero.webp" fetchPriority="high" alt="" onError={event => { event.currentTarget.hidden = true }} className="absolute inset-0 -z-20 size-full object-cover object-[66%_55%] lg:object-center" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#0c221deb_0%,#102720ad_38%,#10272018_77%),linear-gradient(0deg,#13292392,transparent_45%)]" />
      <div className={`${wrap} grid min-h-[547px] items-end gap-8 pt-14 pb-8 sm:pt-16 sm:pb-10 lg:grid-cols-[1fr_380px] lg:gap-12 lg:pt-17 lg:pb-12`}>
        <div className="lg:self-center">
          <p className={`${kicker} mb-5 flex items-center gap-3 text-moss`}><span className="h-px w-7 bg-moss" /> The angler’s field guide</p>
          <h1 className="font-display text-[clamp(4.1rem,8.4vw,7.7rem)] leading-[.88] font-medium tracking-[-.065em]">Beyond<br /><em className="font-normal text-moss">the bite.</em></h1>
          <p className="mt-6 max-w-[430px] text-[17px] leading-7 text-paper sm:text-[18px]">Better days on the water. Explore local waters, check conditions, and help protect the places you fish.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#maps" className={solid}><Compass size={18} /> Explore maps <ArrowUpRight size={16} /></a>
            <a href="#conservation" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-paper/65 bg-[#10251e]/65 px-4 py-3 text-sm font-bold hover:bg-ink">Report a concern <ArrowRight size={16} /></a>
          </div>
        </div>
        <ObservationCard place={place} weather={weather} openLocation={openLocation} />
      </div>
    </section>
    <div className="border-b border-line bg-tint">
      <div className={`${wrap} flex min-h-[62px] flex-wrap items-center justify-between gap-x-6 gap-y-2 py-2`}>
        <p className={`${kicker} flex items-center gap-2.5`}><Radio size={17} /> Public data. Local knowledge.</p>
        <a href="#water" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-muted hover:underline">Sources: National Weather Service &amp; USGS <ArrowUpRight size={15} className="shrink-0" /></a>
      </div>
    </div>
    <section id="field-kit" className={`${wrap} py-12 sm:py-16 lg:py-[68px]`}>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
        <div>
          <p className={`${kicker} mb-3 flex items-center gap-2 text-muted`}><ArrowDown size={16} /> Explore BaitLogic</p>
          <h2 className="font-display text-[clamp(3rem,5vw,4.5rem)] leading-[.95] tracking-[-.06em]">Your field kit.</h2>
        </div>
        <p className="max-w-[350px] text-base leading-6 text-muted">From planning your next cast to looking after your home water, start here.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map(({ id, title, icon: Icon, color, detail, action }, index) => <a href={`#${id}`} key={id} className="group flex min-h-[196px] flex-col rounded-xl border border-line bg-panel p-5 transition-colors hover:border-[#839982] hover:bg-white motion-reduce:transition-none sm:p-6">
          <div className="mb-5 flex items-start justify-between">
            <span className={`grid size-11 place-items-center rounded-lg ${color}`}><Icon size={22} strokeWidth={1.7} /></span>
            <span className="font-mono text-sm text-muted">{String(index + 1).padStart(2, '0')} / 06</span>
          </div>
          <h3 className="font-display text-[26px] leading-tight tracking-[-.035em]">{title}</h3>
          <p className="mt-1 mb-3 text-sm leading-5.5 text-muted">{detail}</p>
          <span className="mt-auto flex items-center gap-2 text-sm font-bold group-hover:underline">{action}<ArrowUpRight size={15} /></span>
        </a>)}
      </div>
    </section>
    <section className={`${wrap} pb-14 sm:pb-20`}>
      <div className="grid overflow-hidden rounded-2xl bg-ink text-paper md:grid-cols-2">
        <div className="relative min-h-[240px] bg-[#2b4638]"><img src="/creek-stewardship.webp" loading="lazy" alt="A volunteer picks up litter along a wooded creek" onError={event => { event.currentTarget.hidden = true }} className="absolute inset-0 size-full object-cover object-center" /></div>
        <div className="p-7 sm:p-10 lg:p-14">
          <p className={`${kicker} mb-4 text-moss`}>Conservation in the field</p>
          <h2 className="font-display text-[clamp(2.5rem,4vw,4.25rem)] leading-[.98] tracking-[-.055em]">Leave the water better.</h2>
          <p className="mt-4 max-w-[420px] leading-6 text-paper">See a fish kill, dumping, or damaged habitat? Record what you noticed and find the agency that can help.</p>
          <a href="#conservation" className={`${solid} mt-6`}>Find where to report <ArrowUpRight size={17} /></a>
        </div>
      </div>
    </section>
  </>
}

function DetailShell({ view, children }: { view: ToolId; children: ReactNode }) {
  const tool = tools.find(item => item.id === view)!
  return <>
    <section className="border-b border-line bg-tint">
      <div className={`${wrap} pt-6 pb-9 sm:pb-13`}>
        <a href="#home" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-muted hover:underline"><ArrowLeft size={17} /> Back to field guide</a>
        <p className={`${kicker} mt-5 mb-2 flex items-center gap-2 text-muted`}><tool.icon size={20} /> BaitLogic field tools</p>
        <h1 className="font-display text-[clamp(2.8rem,7vw,6rem)] leading-none tracking-[-.055em]">{tool.title}</h1>
        <p className="mt-4 max-w-2xl text-lg leading-7 text-muted">{tool.detail}</p>
      </div>
    </section>
    <section className={`${wrap} grid gap-5 py-8 sm:py-12`}>{children}</section>
  </>
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return <div className={cardStyle}><h2 className="mb-4 font-display text-3xl leading-tight tracking-[-.04em]">{title}</h2>{children}</div>
}

function ExternalCard({ title, detail, href }: { title: string; detail?: string; href: string }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className="flex min-h-14 items-start justify-between gap-3 rounded-lg border border-line p-3.5 hover:bg-tint">
    <span className="grid gap-1 text-sm font-bold">{title}{detail && <span className="font-normal text-muted">{detail}</span>}</span><ArrowUpRight size={17} className="shrink-0" />
  </a>
}

function MapsView({ place, choose, openLocation }: { place: Place; choose: (place: Place) => void; openLocation: () => void }) {
  const [query, setQuery] = useState('')
  const { lat, lon } = place
  const mapKey = `${lat},${lon}`
  const [loadedMap, setLoadedMap] = useState('')
  const showMap = loadedMap === mapKey
  const mapHref = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=13/${lat}/${lon}`
  const embed = `https://www.openstreetmap.org/export/embed.html?bbox=${lon - .06},${lat - .035},${lon + .06},${lat + .035}&layer=mapnik&marker=${lat},${lon}`
  const matches = places.slice(1).filter(item => item.name.toLowerCase().includes(query.trim().toLowerCase()))
  return <div className="grid items-start gap-5 lg:grid-cols-[1fr_2fr]">
    <Panel title="Find local waters">
      <Field label="Filter saved waters"><input className={inputStyle} type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search lakes or rivers" /></Field>
      <div className="mt-3 grid gap-2">
        {matches.map(item => <button key={item.id} onClick={() => choose(item)} aria-pressed={place.id === item.id} className="flex min-h-12 items-center justify-between gap-2 rounded-lg border border-line px-3 text-left text-sm font-bold hover:bg-tint aria-pressed:bg-tint"><span>{item.name}</span><MapPin size={16} className="shrink-0" /></button>)}
        {!matches.length && <p className="text-sm text-muted">No waters match this search.</p>}
      </div>
      <button onClick={openLocation} className={`${outline} mt-4`}><Crosshair size={16} /> Change location</button>
    </Panel>
    <Panel title={place.name}>
      {showMap ? <iframe key={place.id} src={embed} title={`OpenStreetMap: ${place.name}`} className="mb-4 h-[360px] w-full rounded-xl border border-line bg-tint" /> :
        <div className="mb-4 grid min-h-[220px] place-content-center justify-items-center gap-3 rounded-xl border border-line bg-tint p-5 text-center">
          <MapIcon size={38} strokeWidth={1.4} />
          <p className="text-sm text-muted">Loading the map shares the selected coordinates with OpenStreetMap.</p>
          <button className={solid} onClick={() => setLoadedMap(mapKey)}>Load interactive map</button>
        </div>}
      <ExternalCard title="Open map on OpenStreetMap" href={mapHref} detail="Map data © OpenStreetMap contributors." />
      <p className="mt-3 text-sm text-muted">This map does not verify public access or show navigational depth. Check local access rules before visiting.</p>
    </Panel>
  </div>
}

function WaterView({ place, weather, refresh, openLocation }: { place: Place; weather: Load<Weather>; refresh: () => void; openLocation: () => void }) {
  const [station, setStation] = useState(place.station ?? stations[0].id)
  const [water, setWater] = useState<Load<WaterReading[]>>({ state: 'loading' })
  const [request, setRequest] = useState(0)
  useEffect(() => { setStation(place.station ?? stations[0].id) }, [place])
  useEffect(() => {
    const controller = new AbortController()
    setWater({ state: 'loading' })
    getWater(station, AbortSignal.any([controller.signal, AbortSignal.timeout(10000)])).then(value => {
      if (!controller.signal.aborted) setWater({ state: 'ready', value })
    }).catch(() => {
      if (!controller.signal.aborted) setWater({ state: 'error' })
    })
    return () => controller.abort()
  }, [station, request])
  const metrics = [['Gauge height', '00065'], ['Discharge', '00060'], ['Water temperature', '00010']]
  return <div className="grid items-start gap-5 lg:grid-cols-2">
    <Panel title="Weather observations">
      <p className="mb-2 text-sm font-bold text-muted">National Weather Service · {place.name}</p>
      <WeatherValues weather={weather} />
      <p className="mt-2 text-sm text-muted" role="status">{weather.state === 'ready' ? `Station ${weather.value?.station} · Observed ${timestamp(weather.value?.time)}` : weather.state === 'loading' ? 'Checking nearby stations…' : 'No weather observations available. Use the official forecast link or try again.'}</p>
      <div className="my-4 flex flex-wrap gap-2"><button className={outline} onClick={refresh}>Refresh weather</button><button className={outline} onClick={openLocation}>Change location</button></div>
      <ExternalCard title="Official forecast and alerts" href={`https://forecast.weather.gov/MapClick.php?lat=${place.lat}&lon=${place.lon}`} />
    </Panel>
    <Panel title="USGS station readings">
      <Field label="Monitoring station"><select className={inputStyle} value={station} onChange={event => setStation(event.target.value)}>{stations.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></Field>
      <dl className="mt-3 divide-y divide-line">
        {metrics.map(([label, code]) => {
          const value = water.value?.filter(reading => reading.parameter_code === code).sort((a, b) => Date.parse(b.time) - Date.parse(a.time))[0]
          return <div key={code} className="py-3"><div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1"><dt className="text-sm font-bold">{label}</dt><dd className="font-bold">{value ? `${value.value} ${value.unit_of_measure}` : '—'}</dd></div>{value && <p className="mt-1 text-sm text-muted">{timestamp(value.time)} · {value.approval_status || 'Station observation'}</p>}</div>
        })}
      </dl>
      <p className="text-sm text-muted" role="status">{water.state === 'loading' ? 'Checking station readings…' : water.state === 'error' ? 'Station unavailable. Check USGS directly or try again.' : !water.value?.length ? 'No readings were returned for this station.' : 'Not every station measures all three readings.'}</p>
      <p className="mt-2 text-sm text-muted">Gauge height is relative to the station’s reference point. It is not the depth of the water.</p>
      <button className={`${outline} my-4`} onClick={() => setRequest(count => count + 1)}>Refresh station</button>
      <ExternalCard title="Open official USGS station" href={`https://waterdata.usgs.gov/monitoring-location/USGS-${station}/`} />
    </Panel>
  </div>
}

type Catch = { id: string; species: string; water: string; weight?: string; length?: string; bait?: string; notes?: string; createdAt: string; weather?: Weather }

function isCatch(value: unknown): value is Catch {
  if (!value || typeof value !== 'object') return false
  const row = value as Record<string, unknown>
  return typeof row.species === 'string' && !!row.species.trim() && typeof row.water === 'string' && !!row.water.trim()
}

function JournalView({ place, weather }: { place: Place; weather: Load<Weather> }) {
  const [entries, setEntries] = useState<Catch[]>(() => {
    const saved = readLocal<unknown>('bl-catches', [])
    return Array.isArray(saved) ? saved.filter(isCatch) : []
  })
  const [message, setMessage] = useState('')
  const [removed, setRemoved] = useState<{ row: Catch; index: number }>()
  const file = useRef<HTMLInputElement>(null)
  function save(next: Catch[], status: string) {
    if (!storeLocal('bl-catches', next)) { setMessage('Could not save: browser storage is blocked or full.'); return false }
    setEntries(next)
    setMessage(status)
    return true
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const value = (name: string) => String(data.get(name) ?? '').trim()
    if (!value('species') || !value('water')) { setMessage('Enter a species and a waterbody.'); return }
    const row = { id: crypto.randomUUID(), species: value('species'), water: value('water'), weight: value('weight'), length: value('length'), bait: value('bait'), notes: value('notes'), createdAt: new Date().toISOString(), weather: weather.value }
    if (save([...entries, row], 'Catch saved on this device.')) form.reset()
  }
  async function importBackup(upload?: File) {
    if (!upload) return
    try {
      if (upload.size > 20_000_000) throw new Error()
      const values: unknown = JSON.parse(await upload.text())
      if (!Array.isArray(values) || !values.every(isCatch)) throw new Error()
      const valid = values.map(row => ({
        ...row,
        id: typeof row.id === 'string' && row.id ? row.id : crypto.randomUUID(),
        createdAt: typeof row.createdAt === 'string' ? row.createdAt : '',
      }))
      const unique = new Map([...entries, ...valid].map(row => [row.id, row]))
      save(Array.from(unique.values()), `${unique.size - entries.length} new catches imported.`)
    } catch { setMessage('Could not import this file. Choose a valid BaitLogic JSON backup under 20 MB.') }
  }
  function exportBackup() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(entries, null, 2)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'baitlogic-catches.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return <>
    <p className="rounded-xl border border-line bg-tint p-4 text-sm text-muted">Your journal is private and saved in this browser. Export a backup before switching devices or clearing browser data.</p>
    <div className="grid items-start gap-5 lg:grid-cols-2">
      <Panel title="Record a catch">
        <form key={place.id} onSubmit={submit} className="grid gap-4">
          <Field label="Species"><input className={inputStyle} name="species" required maxLength={100} placeholder="e.g. Largemouth bass" /></Field>
          <Field label="Waterbody or area"><input className={inputStyle} name="water" required maxLength={160} defaultValue={place.name} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Weight (optional)"><input className={inputStyle} name="weight" maxLength={60} placeholder="e.g. 3 lb" /></Field>
            <Field label="Length (optional)"><input className={inputStyle} name="length" maxLength={60} placeholder="e.g. 17 in" /></Field>
          </div>
          <Field label="Bait or lure (optional)"><input className={inputStyle} name="bait" maxLength={160} /></Field>
          <Field label="Notes (optional)"><textarea className={inputStyle} rows={3} name="notes" maxLength={2000} /></Field>
          <button className={`${solid} justify-self-start`} type="submit">Save catch <ArrowRight size={17} /></button>
        </form>
      </Panel>
      <Panel title={`Your catches (${entries.length})`}>
        <div className="mb-4 flex flex-wrap gap-2">
          <button className={outline} onClick={exportBackup}><Download size={16} /> Export</button>
          <button className={outline} onClick={() => file.current?.click()}><Upload size={16} /> Import</button>
          <input type="file" accept=".json,application/json" hidden ref={file} onChange={event => { void importBackup(event.currentTarget.files?.[0]); event.currentTarget.value = '' }} />
          {removed && <button className={outline} onClick={() => {
            const next = [...entries]
            next.splice(removed.index, 0, removed.row)
            if (save(next, 'Catch restored.')) setRemoved(undefined)
          }}>Undo delete</button>}
        </div>
        <p role="status" className="mb-3 text-sm font-bold text-muted">{message}</p>
        {entries.length === 0 ? <p className="rounded-xl bg-tint p-4 text-sm text-muted">No catches yet. Add your first entry or import a BaitLogic backup.</p> :
          <ul className="grid gap-2">{entries.map((row, index) => ({ row, index })).reverse().map(({ row, index }) => <li key={`${row.id}-${index}`} className="flex items-start justify-between gap-2 rounded-xl border border-line p-3">
            <div className="min-w-0 wrap-anywhere"><p className="font-bold">{row.species}</p><p className="text-sm text-muted">{row.water} · {timestamp(row.createdAt)}</p>
              <p className="mt-1 text-sm">{[row.weight, row.length, row.bait, row.notes].filter(value => typeof value === 'string' && value).join(' · ')}</p>
              {row.weather?.time && <p className="mt-1 text-sm text-muted">Weather observed {timestamp(row.weather.time)} · {formatWeather(row.weather.temperature, n => `${Math.round(n * 1.8 + 32)}°F`)}</p>}
            </div>
            <button aria-label={`Delete ${row.species} catch`} onClick={() => {
              if (save(entries.filter((_, current) => current !== index), 'Catch deleted.')) setRemoved({ row, index })
            }} className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-tint"><Trash2 size={17} /></button>
          </li>)}</ul>}
      </Panel>
    </div>
  </>
}

type Draft = { state: 'IL' | 'MO'; kind: ConcernType; water: string; when: string; notes: string }
const emptyDraft: Draft = { state: 'IL', kind: 'pollution', water: '', when: '', notes: '' }
function ReportView() {
  const [draft, setDraft] = useState<Draft>(() => {
    const saved = readLocal<Partial<Draft>>('bl-redesign-concern', {})
    const current = { ...emptyDraft, ...saved }
    return (current.state === 'IL' || current.state === 'MO') && concernTypes.some(([kind]) => kind === current.kind) ? current : emptyDraft
  })
  const [message, setMessage] = useState('')
  const [manualCopy, setManualCopy] = useState('')
  const set = <K extends keyof Draft,>(key: K, value: Draft[K]) => setDraft(previous => ({ ...previous, [key]: value }))
  async function copy() {
    const text = [
      `State: ${draft.state === 'IL' ? 'Illinois' : 'Missouri'}`,
      `Concern: ${concernTypes.find(([key]) => key === draft.kind)?.[1]}`,
      `Waterbody / address: ${draft.water}`, `When observed: ${draft.when}`, `Observation: ${draft.notes}`,
    ].join('\n')
    try { await navigator.clipboard.writeText(text); setManualCopy(''); setMessage('Draft copied. Paste it into the official agency form.') }
    catch { setManualCopy(text); setMessage('Clipboard access is unavailable. Select and copy the draft below.') }
  }
  return <>
    <div className="flex items-start gap-3 rounded-xl border border-[#c3aa73] bg-[#f6eed9] p-4 text-sm"><ShieldAlert size={20} className="shrink-0" /><p><strong>Immediate danger? Call <a className="underline" href="tel:911">911</a>.</strong> For an environmental emergency: <a className="underline" href="tel:18007827860">Illinois 800‑782‑7860</a> or <a className="underline" href="tel:15736342436">Missouri 573‑634‑2436</a>.</p></div>
    <div className="grid items-start gap-5 lg:grid-cols-2">
      <Panel title="Find the right agency">
        <div className="grid gap-4">
          <Field label="State where you observed it"><select className={inputStyle} value={draft.state} onChange={event => set('state', event.target.value as Draft['state'])}><option value="IL">Illinois</option><option value="MO">Missouri</option></select></Field>
          <Field label="Type of concern"><select className={inputStyle} value={draft.kind} onChange={event => set('kind', event.target.value as ConcernType)}>{concernTypes.map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></Field>
          <div className="grid gap-2" aria-live="polite">{agencyRoutes(draft.state, draft.kind).map(resource => <ExternalCard key={resource.href} {...resource} />)}</div>
          <p className="text-sm text-muted">For locations outside Illinois or Missouri, contact the environmental or wildlife agency for that jurisdiction.</p>
        </div>
      </Panel>
      <Panel title="Make a private draft">
        <p className="mb-4 text-sm text-muted">Saving a draft does not file a report. Nothing is sent to BaitLogic or an agency.</p>
        <form className="grid gap-4" onSubmit={event => {
          event.preventDefault()
          setMessage(storeLocal('bl-redesign-concern', draft) ? 'Draft saved on this device.' : 'Browser storage is unavailable.')
        }}>
          <Field label="Waterbody or address"><input className={inputStyle} value={draft.water} onChange={event => set('water', event.target.value)} maxLength={200} /></Field>
          <Field label="When observed"><input type="datetime-local" className={inputStyle} value={draft.when} onChange={event => set('when', event.target.value)} /></Field>
          <Field label="What did you see?"><textarea className={inputStyle} rows={4} value={draft.notes} onChange={event => set('notes', event.target.value)} maxLength={2500} /></Field>
          <div className="flex flex-wrap gap-2"><button className={solid} type="submit">Save draft</button><button className={outline} type="button" onClick={copy}>Copy draft</button><button className={outline} type="button" onClick={() => {
            if (storeLocal('bl-redesign-concern', emptyDraft)) { setDraft(emptyDraft); setManualCopy(''); setMessage('Draft cleared.') }
            else setMessage('Could not clear saved data.')
          }}>Clear</button></div>
          <p role="status" className="text-sm font-bold text-muted">{message}</p>
          {manualCopy && <Field label="Draft to copy"><textarea className={inputStyle} readOnly rows={5} value={manualCopy} onFocus={event => event.currentTarget.select()} /></Field>}
        </form>
      </Panel>
    </div>
  </>
}

const guides = [
  { icon: Compass, title: 'Make a safer water plan', body: 'Check the forecast, water levels, and access rules. Wear a properly fitted life jacket and tell someone when you plan to return.' },
  { icon: Fish, title: 'Record your fishing patterns', body: 'Log your species, bait, location, and conditions. Compare a few trips on the same waterbody before drawing conclusions.' },
  { icon: Leaf, title: 'Clean, drain, dry', body: 'Remove plants and debris, drain equipment, and follow local drying and disinfection instructions before entering another waterbody.' },
  { icon: Binoculars, title: 'Observe from a safe place', body: 'Record the location, time, and affected wildlife. Do not handle dead fish or investigate a spill yourself.' },
]
function LearnView() {
  return <>
    <div className="grid gap-4 sm:grid-cols-2">{guides.map(({ title, icon: Icon, body }) => <article key={title} className={cardStyle}><Icon size={24} className="mb-3" /><h2 className="font-display text-2xl">{title}</h2><p className="mt-2 leading-6 text-muted">{body}</p></article>)}</div>
    <Panel title="Official guides and alerts"><div className="grid gap-3 sm:grid-cols-2">
      <ExternalCard title="Illinois DNR outdoors education" href="https://dnr.illinois.gov/education.html" />
      <ExternalCard title="Missouri MDC fishing and regulations" href="https://mdc.mo.gov/fishing" />
      <ExternalCard title="NWS St. Louis forecasts and alerts" href="https://www.weather.gov/lsx/" />
      <ExternalCard title="NOAA river forecasts and flood information" href="https://water.noaa.gov/" />
    </div></Panel>
  </>
}

function CommunityView() {
  const canOpen = new URL(communityUrl, window.location.href).origin !== window.location.origin || new URL(communityUrl, window.location.href).pathname !== window.location.pathname
  return <div className="grid gap-5 lg:grid-cols-2">
    <Panel title="Water-side conversations">
      <p className="mb-4 leading-6 text-muted">Talk with other anglers and share local observations through the existing BaitLogic community. Posts are public. Never share personal details or use a community post in place of reporting a hazard.</p>
      {canOpen ? <div className="grid gap-2">
        <ExternalCard title="Open the BaitLogic community" href={communityUrl} detail="Sign in on the community site to post." />
        <ExternalCard title="Open your BaitLogic profile" href={new URL('#profile', communityUrl).href} detail="Manage your existing public community page on the live site." />
      </div> : <p className="rounded-lg bg-tint p-3 text-sm text-muted">Community sign-in and posting are not connected to this version.</p>}
    </Panel>
    <Panel title="Find an outdoor event">
      <p className="mb-4 leading-6 text-muted">Check official calendars for dates, registration, cancellations, and accessibility information.</p>
      <div className="grid gap-3"><ExternalCard title="Illinois DNR calendar" href="https://dnr.illinois.gov/calendar.html" /><ExternalCard title="Missouri MDC events" href="https://mdc.mo.gov/events" /></div>
    </Panel>
  </div>
}

function Footer() {
  return <footer className="bg-ink text-paper">
    <div className={`${wrap} flex flex-wrap items-start justify-between gap-6 py-9`}>
      <div><Brand dark /><p className="mt-3 text-sm text-paper">Powered by people and purpose.</p></div>
      <nav aria-label="Footer navigation" className="flex max-w-full flex-wrap gap-x-5 gap-y-1">{['maps', 'water', 'conservation', 'learn', 'connect'].map(id => <a key={id} className="inline-flex min-h-11 items-center text-sm font-bold text-paper hover:underline" href={`#${id}`}>{tools.find(tool => tool.id === id)!.nav}</a>)}</nav>
    </div>
    <div className="border-t border-paper/25"><div className={`${wrap} flex flex-wrap justify-between gap-2 py-4 text-sm text-paper`}><p>© {new Date().getFullYear()} BaitLogic Outdoors</p><p>Conservation · Fishing · Water intelligence · Community</p></div></div>
  </footer>
}

export default function App() {
  const [view, setView] = useState<View>(currentView)
  const [place, setPlace] = useState<Place>(() => {
    const saved = readLocal<Place>('bl-redesign-location', places[0])
    return typeof saved.name === 'string' && Number.isFinite(saved.lat) && Number.isFinite(saved.lon) ? saved : places[0]
  })
  const [dialog, setDialog] = useState<'location' | 'menu'>()
  const [refresh, setRefresh] = useState(0)
  const weather = useWeather(place, refresh)
  const main = useRef<HTMLElement>(null)
  const previous = useRef(view)

  useEffect(() => {
    const navigate = () => { setView(currentView()); setDialog(undefined) }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  useEffect(() => {
    document.title = view === 'home' ? 'BaitLogic Outdoors — Beyond the bite' : `${tools.find(tool => tool.id === view)?.title} — BaitLogic Outdoors`
    if (previous.current !== view) {
      previous.current = view
      window.scrollTo(0, 0)
      main.current?.focus({ preventScroll: true })
    }
  }, [view])
  const choose = (selected: Place) => { setPlace(selected); storeLocal('bl-redesign-location', selected); setDialog(undefined) }
  const openLocation = () => setDialog('location')
  const closeDialog = () => setDialog(undefined)
  return <>
    <a href="#main" onClick={event => { event.preventDefault(); main.current?.focus() }} className="sr-only z-50 rounded-lg bg-moss p-3 font-bold text-ink focus:not-sr-only focus:absolute focus:top-2 focus:left-2">Skip to content</a>
    <Header view={view} place={place} openLocation={openLocation} openMenu={() => setDialog('menu')} />
    <main id="main" ref={main} tabIndex={-1} className="focus:outline-none">
      {view === 'home' ? <Home place={place} weather={weather} openLocation={openLocation} /> : <DetailShell view={view}>
        {view === 'maps' && <MapsView place={place} choose={choose} openLocation={openLocation} />}
        {view === 'water' && <WaterView place={place} weather={weather} refresh={() => setRefresh(count => count + 1)} openLocation={openLocation} />}
        {view === 'log' && <JournalView place={place} weather={weather} />}
        {view === 'conservation' && <ReportView />}
        {view === 'learn' && <LearnView />}
        {view === 'connect' && <CommunityView />}
      </DetailShell>}
    </main>
    <Footer />
    {dialog === 'location' && <LocationPicker place={place} choose={choose} close={closeDialog} />}
    {dialog === 'menu' && <Modal title="Explore BaitLogic" onClose={closeDialog}>
      <nav aria-label="Mobile navigation" className="grid gap-2">{[{ id: 'home', nav: 'Home' }, ...tools].map(link => <a aria-current={view === link.id ? 'page' : undefined} key={link.id} href={`#${link.id}`} onClick={closeDialog} className="flex min-h-11 items-center justify-between rounded-lg border border-line px-3 text-sm font-bold hover:bg-tint aria-[current=page]:bg-tint">{link.nav}<ArrowRight size={16} /></a>)}</nav>
    </Modal>}
  </>
}
