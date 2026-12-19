import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

// Fixed colors and font on purpose: the picture looks the same in light and dark mode.
const INK = '#121214';
const WHITE = '#FFFFFF';
const MUTED = '#A5A5AD';
const BAR = '#4A4A52';
const LIME = '#C8FF4D';
const CORAL = '#FF7A59';

export const CARD_WIDTH = 360;
export const CARD_HEIGHT = 640;

const Line = ({ style, ...props }) => (
  <Text allowFontScaling={false} numberOfLines={1} style={[styles.text, style]} {...props} />
);

/** The picture a player shares. `stats` comes from shareStats(). */
export default function ShareCard({ playerName, categoryName, levelName, stats }) {
  const accent = stats.isLow ? CORAL : LIME;

  return (
    <View style={styles.card}>
      <Svg width={CARD_WIDTH} height={110} viewBox="0 0 208 64" preserveAspectRatio="none" style={styles.wave}>
        <Path d="M0 0H208V30C176 58 150 18 112 34S52 62 0 40Z" fill={accent} />
      </Svg>
      <Line style={styles.brand}>QuizLab</Line>

      <View style={styles.title}>
        <Line style={styles.category} numberOfLines={2}>{categoryName}</Line>
        <Line style={styles.muted}>{levelName} level</Line>
      </View>

      <Line style={[styles.muted, styles.bestLabel]}>Best score</Line>
      <Line style={[styles.score, { color: accent }]}>
        {stats.best}
        <Text style={styles.percent}>%</Text>
      </Line>
      <Line style={styles.headline}>{stats.headline}</Line>

      <View style={styles.bars}>
        {stats.bars.map((percent, index) => (
          <View key={index} style={styles.column}>
            <Line style={[styles.barValue, index === stats.highlight && { color: accent }]}>{percent}</Line>
            <View
              style={[
                styles.bar,
                // 0.8 points per percent. A sliver stays visible for 0%.
                { height: Math.max(4, percent * 0.8), backgroundColor: index === stats.highlight ? accent : BAR },
              ]}
            />
          </View>
        ))}
      </View>
      <Line style={styles.muted}>
        {stats.attempts === 1
          ? ' '
          : `${stats.attempts > stats.bars.length ? `Last ${stats.bars.length} shown, average` : 'Average'} ${stats.average}%`}
      </Line>

      <View style={styles.footer}>
        <Line style={styles.player}>{playerName}</Line>
        <Line style={styles.muted}>{stats.attempts === 1 ? '1 attempt' : `${stats.attempts} attempts`}</Line>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { width: CARD_WIDTH, height: CARD_HEIGHT, backgroundColor: INK, paddingHorizontal: 30 },
  wave: { position: 'absolute', top: 0, left: 0 },
  text: { color: WHITE, fontWeight: '700' },
  brand: { color: INK, fontSize: 24, marginTop: 24 },
  title: { marginTop: 52, height: 100, justifyContent: 'flex-end' },
  category: { fontSize: 30 },
  muted: { color: MUTED, fontSize: 18, fontWeight: '400', marginTop: 6 },
  bestLabel: { marginTop: 14 },
  score: { fontSize: 130, letterSpacing: -5 },
  percent: { fontSize: 58 },
  headline: { fontSize: 28 },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 4, height: 96, marginTop: 16, marginBottom: 4 },
  // Few attempts keep slim bars instead of stretching across the card.
  column: { flex: 1, maxWidth: 32 },
  barValue: { color: MUTED, fontSize: 10, textAlign: 'center', marginBottom: 2 },
  bar: { borderRadius: 6 },
  footer: {
    position: 'absolute', left: 30, right: 30, bottom: 28,
    flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16,
  },
  player: { flexShrink: 1, fontSize: 24 },
});
