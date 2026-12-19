import React from 'react';
import { Animated, Platform, Text } from 'react-native';
import { Host, ContentUnavailableView } from '@expo/ui/swift-ui';
import { useEmptyStyles } from './emptyStyles';
import { useEntrance } from '../animations';

const SYMBOLS = {
  category: 'square.grid.2x2',
  question: 'questionmark.circle',
  level: 'clock',
  player: 'person.2',
  history: 'chart.bar',
  search: 'magnifyingglass',
};
// ContentUnavailableView needs iOS 17.
const HAS_NATIVE = parseInt(Platform.Version, 10) >= 17;

/** EmptyState — native "nothing here" screen that eases in. Android uses EmptyState.android.js. */
export default function EmptyState({ icon, title, description }) {
  const emptyStyles = useEmptyStyles();
  const entrance = useEntrance(1);

  return (
    <Animated.View style={entrance.slideUp(0, 16)}>
      {HAS_NATIVE ? (
        <Host style={emptyStyles.host} ignoreSafeArea="all">
          <ContentUnavailableView title={title} description={description} systemImage={SYMBOLS[icon]} />
        </Host>
      ) : (
        <Text style={[emptyStyles.container, emptyStyles.title]}>{title}</Text>
      )}
    </Animated.View>
  );
}
