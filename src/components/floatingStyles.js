import { StyleSheet } from 'react-native';
import { Spacing } from '../theme/theme';

export const floatingStyles = StyleSheet.create({
  base: { position: 'absolute', bottom: Spacing.xl },
  left: { left: Spacing.lg },
  right: { right: Spacing.lg },
  center: { alignSelf: 'center' },
});
