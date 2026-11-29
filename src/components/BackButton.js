import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Host, Button, Icon } from '@expo/ui';
import { buttonStyle, buttonBorderShape, controlSize } from '@expo/ui/swift-ui/modifiers';
import { Spacing, useColors } from '../theme/theme';

// Liquid Glass needs iOS 26+; older iOS and Android keep the plain button.
const GLASS_MODIFIERS =
  Platform.OS === 'ios' && parseInt(Platform.Version, 10) >= 26
    ? [buttonStyle('glass'), buttonBorderShape('circle'), controlSize('large')]
    : undefined;

/**
 * BackButton — shared back navigation control for all screens (native button:
 * SwiftUI on iOS, Jetpack Compose on Android).
 *
 * Props:
 *  onPress        {func}    – custom press handler (defaults to navigation.goBack())
 *  disabled       {bool}    – disables press & dims appearance
 *  fallbackRoute  {string}  – screen name when goBack is unavailable
 *  style          {object}  – extra container overrides
 *  iconSize       {number}  – chevron icon size (default: 22 on glass, otherwise 28)
 */
export default function BackButton({
  onPress,
  disabled = false,
  fallbackRoute,
  style,
  iconSize = GLASS_MODIFIERS ? 22 : 28,
}) {
  const Colors = useColors();
  const navigation = useNavigation();

  const handlePress = () => {
    if (onPress) {
      onPress();
      return;
    }

    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }

    if (fallbackRoute) {
      navigation.navigate(fallbackRoute);
    }
  };

  return (
    <View style={[styles.button, disabled && styles.disabled, style]}>
      <Host matchContents>
        <Button
          variant="text"
          modifiers={GLASS_MODIFIERS}
          onPress={handlePress}
          disabled={disabled}
        >
          <Icon
            name={{ ios: 'chevron.left', android: require('../../assets/icons/chevron_left.xml') }}
            size={iconSize}
            color={disabled ? Colors.textPlaceholder : Colors.textPrimary}
          />
        </Button>
      </Host>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    alignSelf: 'flex-start',
    padding: Spacing.xs,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  disabled: {
    opacity: 0.5,
  },
});
