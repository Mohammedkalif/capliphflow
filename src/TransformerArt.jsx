import { memo } from 'react'

// Paint in the same order as the data flows, from the bottom plate up.
const layers = [
  ['embeddings', 'Embeddings'],
  ['attention', 'Self-attention'],
  ['layers', 'Feed-forward'],
  ['heads', 'Output head'],
]
const range = (n) => Array.from({ length: n }, (_, i) => i)
const top =
  'M-194 -5 L-10 -93 Q0 -98 10 -93 L194 -5 Q204 0 194 5 L10 93 Q0 98 -10 93 L-194 5 Q-204 0 -194 -5Z'
const rim = 'M-199 0 Q-199 2 -194 5 L-10 93 Q0 98 10 93 L194 5 Q199 2 199 0'
const side = rim + 'V22 Q199 24 194 27 L10 115 Q0 120 -10 115 L-194 27 Q-199 24 -199 22Z'

function Materials() {
  return (
    <defs>
      <linearGradient id="graphite" x1="0" y1="0" x2=".85" y2="1">
        <stop stopColor="#6d737e" />
        <stop offset=".24" stopColor="#33373e" />
        <stop offset=".59" stopColor="#202329" />
        <stop offset="1" stopColor="#444950" />
      </linearGradient>
      <linearGradient id="facet">
        {[
          '#797f88',
          '#23262b',
          '#131517',
          '#303237',
          '#464950',
          '#22252a',
          '#151618',
          '#121416',
          '#353941',
          '#63666c',
        ].map((color, i) => (
          <stop
            key={i}
            offset={[0, 0.025, 0.3, 0.477, 0.497, 0.52, 0.65, 0.84, 0.98, 1][i]}
            stopColor={color}
          />
        ))}
      </linearGradient>
      <linearGradient id="amber" x1=".15" y1="0" x2=".7" y2="1">
        <stop stopColor="#ff4908" />
        <stop offset=".55" stopColor="#ff6a19" />
        <stop offset="1" stopColor="#ffad59" />
      </linearGradient>
      <linearGradient id="fire">
        {[
          '#ffb070',
          '#f44709',
          '#cb2c03',
          '#fb470a',
          '#ff9041',
          '#ff6112',
          '#ed3802',
          '#ff6a1c',
          '#ffc18a',
        ].map((color, i) => (
          <stop
            key={i}
            offset={[0, 0.025, 0.24, 0.45, 0.5, 0.535, 0.75, 0.98, 1][i]}
            stopColor={color}
          />
        ))}
      </linearGradient>
      <linearGradient id="bevel" x2=".9" y2=".75">
        <stop stopColor="#f0f5ff" />
        <stop offset=".28" stopColor="#777d88" />
        <stop offset=".5" stopColor="#484c54" />
        <stop offset=".77" stopColor="#c9cbd0" />
        <stop offset="1" stopColor="#6d7078" />
      </linearGradient>
      <radialGradient id="spill" cx=".5" cy=".3" r=".67">
        <stop stopColor="#ff4000" stopOpacity=".84" />
        <stop offset=".6" stopColor="#fa4c11" stopOpacity=".4" />
        <stop offset="1" stopColor="#ff4b08" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="spark">
        <stop stopColor="#ff580b" stopOpacity=".85" />
        <stop offset="1" stopColor="#ff580b" stopOpacity="0" />
      </radialGradient>
      <pattern id="matrix" width="22" height="22" patternUnits="userSpaceOnUse" x="1" y="1">
        <rect
          x=".7"
          y=".7"
          width="20.6"
          height="20.6"
          rx="1.8"
          fill="#11141a"
          fillOpacity=".36"
          stroke="#b4bac4"
          strokeOpacity=".52"
          strokeWidth=".55"
        />
        <path d="M1.5 19 V2 H20" fill="none" stroke="#06090f" strokeWidth=".85" />
        <circle cx="11" cy="11" r="1.1" fill="#bdc3cb" />
      </pattern>
      <pattern id="pixels" width="5.5" height="5.5" patternUnits="userSpaceOnUse">
        <circle cx="2.75" cy="2.75" r=".7" fill="white" opacity=".44" />
      </pattern>
      <pattern id="tiles" width="12" height="12" patternUnits="userSpaceOnUse" x="4" y="4">
        <rect
          x="1"
          y="1"
          width="10"
          height="10"
          rx="1"
          fill="#ff710f"
          fillOpacity=".38"
          stroke="#ffe1bb"
          strokeWidth=".65"
        />
        <circle cx="6" cy="6" r="1" fill="#ffe8c0" />
      </pattern>
      <pattern id="vents" width="3.3" height="1" patternUnits="userSpaceOnUse">
        <rect width=".8" height="1" fill="#03050a" opacity=".5" />
      </pattern>
      <filter id="blur">
        <feGaussianBlur stdDeviation="4" />
      </filter>
      <filter id="bloom" x="-.5" y="-.5" width="2" height="2">
        <feGaussianBlur stdDeviation="17" />
      </filter>
      <Plate />
      <Plate hot />
    </defs>
  )
}

// Each plate is drawn back to front. The tracks terminate at the next plate.
function Connections({ level }) {
  return (
    <g>
      {[-1, 1].map((dir) => (
        <g key={dir} transform={`scale(${dir} 1)`}>
          {range(16).map((i) => {
            const x = 10 + i * 11.7
            const y = 89 - x * 0.478
            const glow = level === 3 || (i + level) % 4 === 0
            return (
              <g key={i} transform={`translate(${x} ${y})`}>
                <path
                  d="M0 0v-67"
                  stroke={glow ? '#ff6c27' : '#a0a7b3'}
                  strokeDasharray={i % 4 === 0 ? '0' : '2 4'}
                  opacity={glow ? '.48' : '.28'}
                />
                <circle r="2" fill={glow ? '#ffaf78' : '#d5d8df'} opacity=".8" />
                {i % 3 === 1 && (
                  <g
                    className="signal"
                    style={{ animationDelay: `-${i * 0.32 + level * 0.9 + dir * 0.23}s` }}
                  >
                    <circle r="8" fill="url(#spark)" />
                    <circle r="1.6" fill="#ffac71" />
                  </g>
                )}
              </g>
            )
          })}
        </g>
      ))}
    </g>
  )
}

function Plate({ hot = false }) {
  const edge = hot ? '#ffd099' : 'url(#bevel)'
  return (
    <g id={hot ? 'amber-plate' : 'graphite-plate'}>
      {hot && (
        <path d={top} fill="#ff4b00" opacity=".76" filter="url(#bloom)" transform="scale(1.08 1.32)" />
      )}
      <path d={side} fill={hot ? 'url(#fire)' : 'url(#facet)'} stroke={edge} strokeWidth="1.2" />
      <path d={side} fill="url(#vents)" opacity={hot ? '.34' : '.86'} />
      {[3, 17, 20].map((n) => (
        <path
          key={n}
          d={rim}
          transform={`translate(0 ${n})`}
          fill="none"
          stroke={hot ? '#ffc196' : '#a9aeb8'}
          strokeOpacity={n === 20 ? '.63' : '.3'}
          strokeWidth=".8"
        />
      ))}
      {[-1, 1].map((dir) => (
        <g key={dir} transform={`matrix(${dir} -.478 0 1 0 95)`}>
          {range(5).map((i) => (
            <rect
              key={i}
              x={15 + i * 5}
              y="8"
              width="2.2"
              height="6"
              rx=".5"
              fill={hot ? '#fff4cf' : i < 2 ? '#ff7537' : '#777d87'}
            />
          ))}
          <path
            d="M137 9H181M137 12H181"
            stroke={hot ? '#ffc491' : '#969aa4'}
            strokeWidth="1.2"
            strokeDasharray="2 2"
          />
        </g>
      ))}
      <path d={top} fill={hot ? 'url(#amber)' : 'url(#graphite)'} stroke={edge} strokeWidth="1.5" />
      <path d={top} transform="scale(.957)" fill="none" stroke={edge} strokeWidth=".85" />
      <g transform="matrix(1 .478 -1 .478 0 -95.6)">
        <rect
          x="12"
          y="12"
          width="176"
          height="176"
          rx="4"
          fill={hot ? 'url(#tiles)' : 'url(#matrix)'}
        />
        <rect x="12" y="12" width="176" height="176" fill="url(#pixels)" opacity=".46" />
        {range(8).flatMap((y) =>
          range(8).map((x) => {
            const seed = (13 * x + 7 * y + x * y + (hot ? 12 : 0)) % 17
            return (
              seed < 6 && (
                <rect
                  key={y * 8 + x}
                  x={13 + x * 22}
                  y={13 + y * 22}
                  width="20"
                  height="20"
                  rx="1.5"
                  fill={hot ? '#ffe3a6' : '#b9c0cc'}
                  opacity={seed * 0.038}
                />
              )
            )
          }),
        )}
        {[
          [8, 8],
          [192, 8],
          [8, 192],
          [192, 192],
        ].map(([x, y]) => (
          <circle key={x + ',' + y} cx={x} cy={y} r="1.8" fill={hot ? '#fff5b9' : '#f0f4ff'} />
        ))}
      </g>
      {hot && (
        <>
          <path d={rim} fill="none" stroke="#ffb76f" strokeWidth="7" filter="url(#blur)" />
          <path d={rim} fill="none" stroke="#fff6ce" strokeWidth="2.2" />
        </>
      )}
    </g>
  )
}

function Layer({ index, id, name }) {
  const level = layers.length - 1 - index
  return (
    <a
      className="layer"
      href={'#docs/' + id}
      aria-label={name + ' documentation'}
      style={{ '--delay': `${index * 85}ms` }}
    >
      <g transform={`translate(258 ${120 + level * 105})`}>
        <use href="#graphite-plate" />
        <g className="lit">
          {index > 0 && <path d={top} fill="url(#spill)" opacity=".65" transform="translate(0 105)" />}
          <use href="#amber-plate" />
        </g>
        {level !== 0 && <Connections level={level} />}
        <g className="callout" transform="translate(158 30)">
          <path d="M0 0H43L64 -21H84" fill="none" stroke="currentColor" opacity=".72" />
          <circle className="marker" r="11" fill="none" stroke="currentColor" strokeWidth="2" />
          <circle r="6" fill="#141518" stroke="currentColor" strokeWidth=".8" />
          <circle r="2.7" fill="currentColor" />
          <text x="95" y="-16" fill="currentColor" fontSize="14.5">
            {name}
          </text>
        </g>
        {/* Keep the light spill and moving signals out of the link's hit area. */}
        <g className="layer-target" fill="transparent">
          <path d={top} />
          <path d={side} />
          <rect x="150" y="-24" width="226" height="68" />
        </g>
      </g>
    </a>
  )
}

export default memo(function TransformerArt() {
  return (
    <div className="illustration">
      <svg
        viewBox="0 0 640 580"
        role="group"
        aria-label="Transformer layers, from input to output"
      >
        <Materials />
        <g className="guides" fill="none" stroke="currentColor">
          {[-1, 1].map((d) => (
            <g key={d} transform={`translate(258 0) scale(${d} 1)`}>
              <path
                d="M-274 -10 308 268M-274 305 325 592M-374 351 305 676M0 0V578 M199 48V490"
                strokeDasharray="5 6"
                opacity=".44"
              />
              <path d="M-248 77 250 315M-290 281 294 560M-160 455 70 565" opacity=".2" />
              {[
                [199, 85],
                [199, 480],
                [226, 204],
                [132, 542],
                [-30, 106],
              ].map(([x, y]) => (
                <path key={x + ',' + y} d={`M${x - 4} ${y}h8m-4 -4v8`} strokeWidth="1.3" opacity=".9" />
              ))}
            </g>
          ))}
        </g>
        <g className="assembly">
          {layers.map(([id, name], index) => (
            <Layer key={id} id={id} name={name} index={index} />
          ))}
        </g>
      </svg>
    </div>
  )
})
