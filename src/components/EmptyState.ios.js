import React from 'react';
import { Platform, Text } from 'react-native';
import { Host, ContentUnavailableView } from '@expo/ui/swift-ui';
import { emptyStyles } from './emptyStyles';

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

/** EmptyState — native "nothing here" screen. Android uses EmptyState.android.js. */
export default function EmptyState({ icon, title, description }) {
  if (!HAS_NATIVE) return <Text style={[emptyStyles.container, emptyStyles.title]}>{title}</Text>;

  return (
    <Host style={emptyStyles.host} ignoreSafeArea="all">
      <ContentUnavailableView title={title} description={description} systemImage={SYMBOLS[icon]} />
    </Host>
  );
}
