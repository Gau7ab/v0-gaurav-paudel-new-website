// Real Nepal SRTM/Copernicus Digital Elevation Model (DEM) loader & GPS coordinate helpers.
// Data generated from AWS Open Elevation Tiles (Terrarium) + Esri World Imagery via scripts/fetch-nepal-dem.py.

export type NepalRegionId = "annapurna" | "langtang"

export interface DemRegionMeta {
  id: NepalRegionId
  name: string
  minLat: number
  maxLat: number
  minLng: number
  maxLng: number
  minMeters: number
  maxMeters: number
  gridSize: number
  demUrl: string
  satelliteUrl: string
}

export const NEPAL_REGIONS: Record<NepalRegionId, DemRegionMeta> = {
  annapurna: {
    id: "annapurna",
    name: "Annapurna Massif, Nepal",
    minLat: 28.34,
    maxLat: 28.74,
    minLng: 83.62,
    maxLng: 84.04,
    minMeters: 306.0,
    maxMeters: 7904.3,
    gridSize: 192,
    demUrl: "/data/nepal-annapurna.dem.bin",
    satelliteUrl: "/data/nepal-annapurna-sat.jpg",
  },
  langtang: {
    id: "langtang",
    name: "Langtang & Gosainkunda, Nepal",
    minLat: 27.98,
    maxLat: 28.26,
    minLng: 85.26,
    maxLng: 85.56,
    minMeters: 897.5,
    maxMeters: 7178.7,
    gridSize: 160,
    demUrl: "/data/nepal-langtang.dem.bin",
    satelliteUrl: "/data/nepal-langtang-sat.jpg",
  },
}

export interface PeakAnchor {
  id: string
  name: string
  altitude: string
  altitudeMeters: number
  region: string
  demRegion: NepalRegionId
  lat: number
  lng: number
}

// Authentic GPS coordinates in Nepal for Gaurav's 7 treks
export const HIMALAYAN_PEAK_ANCHORS: PeakAnchor[] = [
  {
    id: "abc",
    name: "Annapurna Base Camp",
    altitude: "4,130m",
    altitudeMeters: 4130,
    region: "Annapurna Sanctuary",
    demRegion: "annapurna",
    lat: 28.5304,
    lng: 83.8780,
  },
  {
    id: "annapurna-north",
    name: "Annapurna North Basecamp",
    altitude: "4,190m",
    altitudeMeters: 4190,
    region: "Myagdi, Annapurna",
    demRegion: "annapurna",
    lat: 28.6410,
    lng: 83.8165,
  },
  {
    id: "mardi",
    name: "Mardi Himal",
    altitude: "4,500m",
    altitudeMeters: 4500,
    region: "Kaski, Annapurna",
    demRegion: "annapurna",
    lat: 28.4685,
    lng: 83.9316,
  },
  {
    id: "gosainkunda",
    name: "Gosainkunda",
    altitude: "4,380m",
    altitudeMeters: 4380,
    region: "Rasuwa, Langtang",
    demRegion: "langtang",
    lat: 28.0822,
    lng: 85.4148,
  },
  {
    id: "poon-hill",
    name: "Poon Hill",
    altitude: "3,210m",
    altitudeMeters: 3210,
    region: "Ghorepani, Myagdi",
    demRegion: "annapurna",
    lat: 28.4002,
    lng: 83.6889,
  },
  {
    id: "tilicho",
    name: "Tilicho Lake",
    altitude: "4,919m",
    altitudeMeters: 4919,
    region: "Manang, Annapurna",
    demRegion: "annapurna",
    lat: 28.6836,
    lng: 83.8548,
  },
  {
    id: "khumai",
    name: "Khumai Danda",
    altitude: "3,245m",
    altitudeMeters: 3245,
    region: "Kaski, Machhapuchhre",
    demRegion: "annapurna",
    lat: 28.4045,
    lng: 83.9720,
  },
]

export interface LoadedDem {
  meta: DemRegionMeta
  values: Uint16Array
}

const demCache = new Map<NepalRegionId, Promise<LoadedDem>>()

export function loadNepalDem(regionId: NepalRegionId): Promise<LoadedDem> {
  const existing = demCache.get(regionId)
  if (existing) return existing

  const meta = NEPAL_REGIONS[regionId]
  const promise = fetch(meta.demUrl)
    .then((res) => {
      if (!res.ok) throw new Error(`Failed to fetch DEM: ${meta.demUrl}`)
      return res.arrayBuffer()
    })
    .then((buf) => ({
      meta,
      values: new Uint16Array(buf),
    }))

  demCache.set(regionId, promise)
  return promise
}

/**
 * Maps real GPS (lat, lng) into normalized plane coordinates (u, v) in [0, 1]
 * where u=0 is west, u=1 is east, v=0 is north (-z), v=1 is south (+z).
 */
export function latLngToUV(lat: number, lng: number, meta: DemRegionMeta): { u: number; v: number } {
  const u = (lng - meta.minLng) / (meta.maxLng - meta.minLng)
  const v = (meta.maxLat - lat) / (meta.maxLat - meta.minLat)
  return {
    u: Math.min(1, Math.max(0, u)),
    v: Math.min(1, Math.max(0, v)),
  }
}

/**
 * Bilinearly samples real elevation in meters above sea level at UV in [0, 1].
 */
export function sampleDemMeters(dem: LoadedDem, u: number, v: number): number {
  const g = dem.meta.gridSize
  const fx = Math.min(g - 1, Math.max(0, u * (g - 1)))
  const fy = Math.min(g - 1, Math.max(0, v * (g - 1)))
  const x0 = Math.floor(fx)
  const y0 = Math.floor(fy)
  const x1 = Math.min(g - 1, x0 + 1)
  const y1 = Math.min(g - 1, y0 + 1)
  const tx = fx - x0
  const ty = fy - y0

  const v00 = dem.values[y0 * g + x0]
  const v10 = dem.values[y0 * g + x1]
  const v01 = dem.values[y1 * g + x0]
  const v11 = dem.values[y1 * g + x1]

  const norm =
    ((v00 * (1 - tx) + v10 * tx) * (1 - ty) + (v01 * (1 - tx) + v11 * tx) * ty) / 65535
  return dem.meta.minMeters + norm * (dem.meta.maxMeters - dem.meta.minMeters)
}

/**
 * Converts real meters into realistic 3D world Y height for a terrain plane of `planeSize` units.
 */
export function metersToWorldY(
  meters: number,
  meta: DemRegionMeta,
  planeSize: number,
  verticalExaggeration = 1.65,
): number {
  // Real geographic span in meters (~44 km for Annapurna, ~31 km for Langtang)
  const spanMeters = (meta.maxLat - meta.minLat) * 111320
  const normalizedMeters = Math.max(0, meters - meta.minMeters)
  return (normalizedMeters / spanMeters) * planeSize * verticalExaggeration
}

export function matchPeakAnchor(trekName: string, index: number): PeakAnchor {
  const lower = (trekName || "").toLowerCase()
  if (lower.includes("north")) return HIMALAYAN_PEAK_ANCHORS[1]
  if (lower.includes("base camp") || lower.includes("abc")) return HIMALAYAN_PEAK_ANCHORS[0]
  if (lower.includes("mardi")) return HIMALAYAN_PEAK_ANCHORS[2]
  if (lower.includes("gosain")) return HIMALAYAN_PEAK_ANCHORS[3]
  if (lower.includes("poon")) return HIMALAYAN_PEAK_ANCHORS[4]
  if (lower.includes("tilicho")) return HIMALAYAN_PEAK_ANCHORS[5]
  if (lower.includes("khumai")) return HIMALAYAN_PEAK_ANCHORS[6]
  return HIMALAYAN_PEAK_ANCHORS[index % HIMALAYAN_PEAK_ANCHORS.length]
}

export function formatCoords(lat: number, lng: number): string {
  return `${lat.toFixed(2)}°N ${lng.toFixed(2)}°E`
}
