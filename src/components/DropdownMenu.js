import React from 'react';
import MenuView from '@expo/ui/community/menu';

/**
 * DropdownMenu — native menu (SwiftUI on iOS, Compose on Android) that opens
 * when its child (the trigger) is tapped, or long-pressed with `longPress`.
 *
 * Props:
 *  items      {Array<{ label: string, onPress: func, danger?: bool }>}
 *  longPress  {bool}  – open on long press (iOS context menu)
 *  ref        – exposes show(), used on Android when the trigger handles touches itself
 *  children   – the trigger element
 */
export default function DropdownMenu({ items, longPress = false, ref, children }) {
  const actions = items.map(({ label, danger }) => ({
    id: label,
    title: label,
    attributes: { destructive: !!danger },
  }));

  return (
    <MenuView
      ref={ref}
      shouldOpenOnLongPress={longPress}
      actions={actions}
      onPressAction={({ nativeEvent }) => items.find((i) => i.label === nativeEvent.event)?.onPress()}
    >
      {children}
    </MenuView>
  );
}
