import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Host, Chart } from '@expo/ui/swift-ui';
import { padding } from '@expo/ui/swift-ui/modifiers';
import { useColors } from '../theme/theme';

const HEIGHT = 280;
const POINT_WIDTH = 90; // room for one date label

/**
 * HistoryChart — scores over time with Swift Charts. Android uses HistoryChart.android.js.
 * points: [{ label, percent }], oldest first.
 */
export default function HistoryChart({ points }) {
  const Colors = useColors();
  const [cardWidth, setCardWidth] = useState(0);

  // Swift Charts puts equal labels at the same x, so repeats on one day are numbered.
  const seen = {};
  const data = points.map(({ label, percent }) => {
    seen[label] = (seen[label] ?? 0) + 1;
    return { x: seen[label] > 1 ? `${label} (${seen[label]})` : label, y: percent };
  });

  return (
    <View onLayout={({ nativeEvent }) => setCardWidth(nativeEvent.layout.width)}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <Host style={{ width: Math.max(cardWidth, data.length * POINT_WIDTH), height: HEIGHT }}>
          <Chart
            type="line"
            // The y axis ends at 100, so its label and point need room above the plot.
            modifiers={[padding({ top: 12 })]}
            data={data}
            lineStyle={{ color: Colors.primary, width: 2, pointStyle: 'circle', pointSize: 60 }}
            // Rules at 0 and 100 keep the percentage axis the same for every set of scores.
            referenceLines={[{ x: 'min', y: 0 }, { x: 'max', y: 100 }]}
            ruleStyle={{ color: Colors.border, lineWidth: 1 }}
          />
        </Host>
      </ScrollView>
    </View>
  );
}
