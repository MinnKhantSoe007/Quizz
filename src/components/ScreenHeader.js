import React from 'react';
import { View, Text } from 'react-native';
import BackButton from './BackButton';
import { FontFamily, FontSize, Spacing, themed } from '../theme/theme';

// Space kept free on BOTH sides of the title (a header button plus a gap), so it stays centred
// whether or not there is a right-hand button.
const SIDE_WIDTH = 55;

/**
 * ScreenHeader — back button, centred title and an optional right-hand button.
 *
 * Props:
 *  title   {string}  – heading text
 *  right   {node}    – optional element pinned to the right
 *  style   {object}  – extra container overrides
 *  ...rest           – passed to BackButton (onPress, disabled, fallbackRoute)
 */
export default function ScreenHeader({ title, right, style, ...backProps }) {
  const styles = useStyles();
  return (
    <View style={[styles.header, style]}>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      <View style={[styles.side, styles.left]} pointerEvents="box-none">
        <BackButton {...backProps} style={styles.back} />
      </View>
      {right ? (
        <View style={[styles.side, styles.right]} pointerEvents="box-none">
          {right}
        </View>
      ) : null}
    </View>
  );
}

const useStyles = themed((Colors) => ({
  header: {
    justifyContent: 'center',
    minHeight: 56, // fits the glass buttons, which are positioned over the row
    marginTop: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    color: Colors.primary,
    textAlign: 'center',
    paddingHorizontal: SIDE_WIDTH,
  },
  side: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  left: { left: 0 },
  right: { right: 0 },
  back: { paddingHorizontal: 0, paddingTop: 0, padding: 0 },
}));
