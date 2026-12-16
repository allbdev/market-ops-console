/**
 * Builds the map's shapes once, at development time: `pnpm map:geometry`.
 *
 * Projects world-atlas country outlines with d3-geo into SVG path strings and writes them to
 * `src/dashboard/map-geometry.json`, which the map component imports. The app therefore ships
 * ready-made paths (about 50 KB) and no geography library, and every visitor's browser skips
 * the projection work. Rerun only if the market list or the projection changes.
 *
 * Two views are produced, matching the design canvas:
 *  - world:  Equal Earth, every country, Antarctica dropped.
 *  - europe: a zoomed conic projection, because the five European markets are a few pixels
 *            wide on the world map and would be hard to see, click or tap.
 * Countries that aren't markets are merged into one "land" path, drawn as a grey backdrop.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { geoArea, geoConicConformal, geoEqualEarth, geoPath } from 'd3-geo'
import { feature, merge } from 'topojson-client'

const OUTPUT = 'src/dashboard/map-geometry.json'
const ANTARCTICA = '010'

// world-atlas identifies countries by ISO 3166-1 numeric code; the dataset uses alpha-3.
const NUMERIC_BY_ISO3 = {
  USA: '840',
  CAN: '124',
  DEU: '276',
  GBR: '826',
  FRA: '250',
  ITA: '380',
  ESP: '724',
  JPN: '392',
  CHN: '156',
  IND: '356',
  AUS: '036',
  BRA: '076',
  MEX: '484',
}

const dataset = JSON.parse(readFileSync('src/data/data.json', 'utf8'))
const topology = JSON.parse(readFileSync('node_modules/world-atlas/countries-110m.json', 'utf8'))
const countries = topology.objects.countries

const marketIdByNumeric = new Map()
for (const market of dataset.markets) {
  const numeric = NUMERIC_BY_ISO3[market.iso3]
  if (!numeric)
    throw new Error(`No world-atlas code for ${market.name} (${market.iso3}); add it to NUMERIC_BY_ISO3`)
  marketIdByNumeric.set(numeric, market.id)
}
const europeIds = new Set(
  dataset.markets.filter((market) => market.regionId === 'eu').map((market) => market.id),
)

const features = feature(topology, countries).features.filter((country) => country.id !== ANTARCTICA)

/** The biggest polygon of a country, so a marker sits on the mainland, not between islands. */
function mainland(geometry) {
  if (geometry.type !== 'MultiPolygon') return geometry
  const polygons = geometry.coordinates.map((coordinates) => ({ type: 'Polygon', coordinates }))
  return polygons.sort((a, b) => geoArea(b) - geoArea(a))[0]
}

function buildView({ projection, width, height, includeMarket, digits }) {
  const path = geoPath(projection).digits(digits)
  const backdrop = countries.geometries.filter(
    (geometry) => geometry.id !== ANTARCTICA && !marketIdByNumeric.has(geometry.id),
  )
  const markets = {}
  for (const country of features) {
    const marketId = marketIdByNumeric.get(country.id)
    if (!marketId || !includeMarket(marketId)) continue
    const [x, y] = path.centroid(mainland(country.geometry))
    markets[marketId] = { d: path(country), marker: [Math.round(x), Math.round(y)] }
  }
  return { width, height, land: path(merge(topology, backdrop)), markets }
}

const WORLD_WIDTH = 640
const WORLD_HEIGHT = 300
const world = buildView({
  projection: geoEqualEarth().fitExtent(
    [
      [4, 4],
      [WORLD_WIDTH - 4, WORLD_HEIGHT - 4],
    ],
    { type: 'FeatureCollection', features },
  ),
  width: WORLD_WIDTH,
  height: WORLD_HEIGHT,
  includeMarket: () => true,
  digits: 0,
})

const EUROPE_WIDTH = 220
const EUROPE_HEIGHT = 200
// Corners of western Europe (longitude, latitude), from Portugal to Poland and Sicily to Scotland.
const europeFrame = {
  type: 'MultiPoint',
  coordinates: [
    [-10, 36],
    [-10, 58],
    [19, 58],
    [19, 36],
    [4, 59],
    [4, 35.5],
  ],
}
const europe = buildView({
  projection: geoConicConformal()
    .rotate([-5, 0])
    .parallels([40, 55])
    .fitExtent(
      [
        [6, 6],
        [EUROPE_WIDTH - 6, EUROPE_HEIGHT - 6],
      ],
      europeFrame,
    )
    .clipExtent([
      [0, 0],
      [EUROPE_WIDTH, EUROPE_HEIGHT],
    ]),
  width: EUROPE_WIDTH,
  height: EUROPE_HEIGHT,
  includeMarket: (marketId) => europeIds.has(marketId),
  digits: 1,
})

writeFileSync(OUTPUT, `${JSON.stringify({ world, europe })}\n`)
console.log(
  `Wrote ${OUTPUT}: ${Object.keys(world.markets).length} world markets, ${Object.keys(europe.markets).length} in the Europe inset`,
)
