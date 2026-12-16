/**
 * CompareRadarChart: the radar drawing. Four spokes (revenue, growth, attainment, share), one
 * shape per compared market, each with its own colour, line style and point shape.
 *
 * Drawn with Recharts (`responsive` sizes it with CSS, so it also renders on the server). The
 * shapes plot 0 to 100 scores from `domain/compare.ts`, not raw values, because the axes have
 * different units. The figure carries a one-sentence summary for screen readers; the numbers
 * live in `CompareTable`.
 */
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart } from 'recharts'
import { RADAR_AXES } from '#/domain/compare'
import type { RadarProfile } from '#/domain/compare'
import { RADAR_AXIS_LABELS, compareSeriesStyle } from './compare-series'
import { SeriesMarker } from './series-marker'

export interface CompareRadarChartProps {
  profiles: ReadonlyArray<RadarProfile>
  /** Read to screen readers in place of the drawing. */
  summary: string
}

/** One radar row per axis: its label and each market's score, keyed by market id. */
function radarRows(profiles: ReadonlyArray<RadarProfile>) {
  return RADAR_AXES.map((axis) => {
    const row: Record<string, string | number> = { axis: RADAR_AXIS_LABELS[axis] }
    for (const profile of profiles) row[profile.marketId] = profile.scores[axis]
    return row
  })
}

/** The radar inside a `<figure>` with a screen-reader caption. */
export function CompareRadarChart({ profiles, summary }: CompareRadarChartProps) {
  return (
    <figure className="m-0">
      <figcaption className="sr-only">{summary}</figcaption>
      <RadarChart
        responsive
        data={radarRows(profiles)}
        outerRadius="80%"
        className="h-[340px] w-full"
        // The caption and the table carry the content, so the drawing is hidden and not a
        // focusable "application" (Recharts' keyboard layer would put a hidden element in the
        // tab order).
        accessibilityLayer={false}
        aria-hidden="true"
      >
        <PolarGrid stroke="var(--line)" />
        <PolarAngleAxis dataKey="axis" tick={{ fontSize: 12, fill: 'var(--ink-secondary)' }} />
        <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
        {profiles.map((profile, index) => {
          const style = compareSeriesStyle(index)
          return (
            <Radar
              key={profile.marketId}
              name={profile.name}
              dataKey={profile.marketId}
              stroke={style.colour}
              strokeWidth={2}
              strokeDasharray={style.dash}
              fill={style.colour}
              fillOpacity={0.08}
              isAnimationActive={false}
              dot={(dotProps) => (
                <SeriesMarker
                  key={`${profile.marketId}-${dotProps.index}`}
                  shape={style.shape}
                  x={Number(dotProps.cx ?? 0)}
                  y={Number(dotProps.cy ?? 0)}
                  colour={style.colour}
                />
              )}
            />
          )
        })}
      </RadarChart>
    </figure>
  )
}
