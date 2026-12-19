import React from 'react';
import { Dimensions, ScrollView } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { useColors } from '../theme/theme';

/** HistoryChart — Swift Charts has no Android version, so this keeps react-native-chart-kit. */
export default function HistoryChart({ points }) {
  const Colors = useColors();
  const screenWidth = Dimensions.get('window').width;
  const color = (opacity = 1) => `rgba(${Colors.chartLine}, ${opacity})`;

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <LineChart
        data={{
          labels: points.map((point) => point.label),
          datasets: [{ data: points.map((point) => point.percent), color, strokeWidth: 2 }],
        }}
        width={points.length === 1 ? screenWidth : screenWidth * points.length * 0.5}
        height={280}
        verticalLabelRotation={30}
        chartConfig={{
          backgroundGradientFrom: Colors.white,
          backgroundGradientFromOpacity: 0,
          backgroundGradientTo: Colors.white,
          backgroundGradientToOpacity: 0,
          color,
          labelColor: (opacity = 1) => `rgba(${Colors.chartLabel}, ${opacity})`,
          strokeWidth: 2,
          barPercentage: 0.5,
          useShadowColorFromDataset: false,
        }}
        bezier
      />
    </ScrollView>
  );
}
