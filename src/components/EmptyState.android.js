import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/theme';
import { emptyStyles } from './emptyStyles';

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
  return (
    <View style={emptyStyles.container}>
      <Ionicons name={ICONS[icon]} size={56} color={Colors.textPlaceholder} />
      <Text style={emptyStyles.title}>{title}</Text>
      {description ? <Text style={emptyStyles.description}>{description}</Text> : null}
    </View>
  );
}
