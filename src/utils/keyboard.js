import { Keyboard } from 'react-native';

/**
 * Spread on a screen's root view: a tap that no child handles removes focus from the text field.
 * A ScrollView only does this while the on-screen keyboard is up, and never for taps outside it.
 */
export const dismissKeyboardOnTap = {
  onStartShouldSetResponder: () => true,
  onResponderRelease: () => Keyboard.dismiss(),
};
