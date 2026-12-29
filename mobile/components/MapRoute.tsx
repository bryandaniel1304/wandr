import { useState } from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Ellipse, Line, Polyline, Text as SvgText } from 'react-native-svg';
import { colors, type } from '@/src/theme';

type Point = { lat: number | null; lng: number | null; status?: string };

export function MapRoute({ stops }: { stops: Point[] }) {
  const [width, setWidth] = useState(0);
  const height = 214;
  const active = stops.filter((stop) => stop.lat != null && stop.lng != null && stop.status !== 'skipped');
  const projected = width > 0 ? separate(project(active, width, height)) : [];

  return (
    <View
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={{ height, borderRadius: 22, overflow: 'hidden', backgroundColor: '#EEF3F4' }}>
      {width > 0 ? (
        <Svg width={width} height={height}>
          <Ellipse cx={width * 0.22} cy={height * 0.62} rx={46} ry={28} fill="#DCEBDD" />
          <Ellipse cx={width * 0.72} cy={height * 0.28} rx={58} ry={26} fill="#E3F0E4" />
          {Array.from({ length: 7 }).map((_, index) => (
            <Line
              key={`h${index}`}
              x1={0}
              y1={(height / 7) * index}
              x2={width}
              y2={(height / 7) * index + (index % 2 === 0 ? 8 : -6)}
              stroke="#E1E7EA"
              strokeWidth={index % 3 === 0 ? 6 : 3}
            />
          ))}
          {Array.from({ length: 6 }).map((_, index) => (
            <Line
              key={`v${index}`}
              x1={(width / 6) * index}
              y1={0}
              x2={(width / 6) * index + (index % 2 ? 10 : -8)}
              y2={height}
              stroke="#E4EAEC"
              strokeWidth={index % 2 === 0 ? 5 : 2}
            />
          ))}
          {projected.length > 1 ? (
            <Polyline
              points={projected.map((point) => `${point.x},${point.y}`).join(' ')}
              fill="none"
              stroke={colors.coral}
              strokeWidth={3.5}
              strokeDasharray="0.2 9"
              strokeLinecap="round"
            />
          ) : null}
          {projected.map((point, index) => (
            <Circle key={`pin${index}`} cx={point.x} cy={point.y} r={12} fill={colors.navy} />
          ))}
          {projected.map((point, index) => (
            <SvgText
              key={`n${index}`}
              x={point.x}
              y={point.y + 4}
              fill="#fff"
              fontSize="11"
              fontWeight="700"
              textAnchor="middle">
              {String(index + 1)}
            </SvgText>
          ))}
        </Svg>
      ) : null}
      <View style={{ position: 'absolute', left: 12, bottom: 10, backgroundColor: 'rgba(255,255,255,0.88)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}>
        <Text style={{ fontFamily: type.semibold, fontSize: 11, color: colors.muted }}>Rute hari itu · Jakarta</Text>
      </View>
    </View>
  );
}

function separate(points: { x: number; y: number }[]) {
  const placed = points.map((point) => ({ ...point }));
  for (let i = 0; i < placed.length; i += 1) {
    for (let j = 0; j < i; j += 1) {
      const dx = placed[i].x - placed[j].x;
      const dy = placed[i].y - placed[j].y;
      if (Math.hypot(dx, dy) < 28) {
        placed[i].x += 18;
        placed[i].y -= 16;
      }
    }
  }
  return placed;
}

function project(stops: Point[], width: number, height: number) {
  if (stops.length === 0) return [];
  const lats = stops.map((stop) => stop.lat as number);
  const lngs = stops.map((stop) => stop.lng as number);
  let minLat = Math.min(...lats);
  let maxLat = Math.max(...lats);
  let minLng = Math.min(...lngs);
  let maxLng = Math.max(...lngs);
  const latSpan = Math.max(0.02, maxLat - minLat);
  const lngSpan = Math.max(0.02, maxLng - minLng);
  minLat -= latSpan * 0.38;
  maxLat += latSpan * 0.38;
  minLng -= lngSpan * 0.38;
  maxLng += lngSpan * 0.38;
  const pad = 30;
  return stops.map((stop) => ({
    x: pad + (((stop.lng as number) - minLng) / (maxLng - minLng)) * (width - pad * 2),
    y: pad + ((maxLat - (stop.lat as number)) / (maxLat - minLat)) * (height - pad * 2),
  }));
}
