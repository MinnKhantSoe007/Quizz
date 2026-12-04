import React, { useEffect, useRef } from 'react';
import { Platform, Pressable } from 'react-native';
import { Host, TextInput, useNativeState } from '@expo/ui';
import { FontFamily, FontSize, useColors } from '../theme/theme';

// SwiftUI needs the PostScript name, not the expo-font alias in resource/fonts.js.
const FONT = Platform.OS === 'ios' ? 'PlayfairDisplay-Regular' : FontFamily.regular;

// Outside the component: React Compiler rejects assigning to a hook's return value inside it.
const write = (state, next) => {
  state.value = next;
};

/**
 * NativeInput — an @expo/ui TextInput driven by a plain string, like React Native's.
 * `containerStyle` draws the box around it; tapping anywhere in the box focuses the field.
 */
export default function NativeInput({ value, onChangeText, filter, containerStyle, inputRef, children, trailing, ...props }) {
  const Colors = useColors();
  const ownRef = useRef(null);
  const ref = inputRef ?? ownRef;
  const text = useNativeState(value);
  // What the field has reported that React may not have rendered yet. Writing one of these
  // back would undo newer keystrokes, so only other values (set by code) are written.
  const typed = useRef([value]);

  useEffect(() => {
    const seen = typed.current.indexOf(value);
    if (seen >= 0) {
      typed.current = typed.current.slice(seen);
    } else {
      typed.current = [value];
      write(text, value);
    }
  }, [value, text]);

  return (
    <Pressable style={containerStyle} onPress={() => ref.current?.focus()} accessible={false}>
      {children}
      <Host style={{ flex: 1 }} matchContents={{ vertical: true }}>
        <TextInput
          {...props}
          ref={ref}
          value={text}
          onChangeText={(raw) => {
            // Rejected characters are removed here: if the filtered value equals the old one,
            // React doesn't re-render and the effect above never gets to correct the field.
            const next = filter ? filter(raw) : raw;
            if (next !== raw) write(text, next);
            typed.current.push(next);
            onChangeText(next);
          }}
          placeholderTextColor={Colors.textPlaceholder}
          cursorColor={Colors.primary}
          textStyle={{ fontFamily: FONT, fontSize: FontSize.md, color: Colors.textPrimary }}
        />
      </Host>
      {trailing}
    </Pressable>
  );
}
