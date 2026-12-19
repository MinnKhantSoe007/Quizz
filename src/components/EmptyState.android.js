import React from 'react';
import { Animated, Text } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useColors } from '../theme/theme';
import { useEmptyStyles } from './emptyStyles';
import { useEntrance } from '../animations';

const ICONS = {
  category: 'grid-outline',
  question: 'help-circle-outline',
  level: 'time-outline',
  player: 'people-outline',
  history: 'bar-chart-outline',
  search: 'search-outline',
};

/** EmptyState — Compose has no empty-screen component, so this is a plain view. iOS uses EmptyState.ios.js. */
export default function EmptyState({ icon, title, description }) {
  const Colors = useColors();
  const emptyStyles = useEmptyStyles();
  const entrance = useEntrance(1);

  return (
    <Animated.View style={[emptyStyles.container, entrance.slideUp(0, 16)]}>
      <Ionicons name={ICONS[icon]} size={56} color={Colors.textPlaceholder} />
      <Text style={emptyStyles.title}>{title}</Text>
      {description ? <Text style={emptyStyles.description}>{description}</Text> : null}
    </Animated.View>
  );
}
