import React, { useRef, useState } from 'react';
import { View, Platform } from 'react-native';
import CategoryCard from './CategoryCard';
import DropdownMenu from './DropdownMenu';
import { Spacing } from '../theme/theme';

// The Android host also clips shadows, so it gets this much room below the card.
const SHADOW_ROOM = Platform.OS === 'android' ? 8 : 0;

/** QuestionCard — tap to edit; long press for a native Edit / Delete menu. */
export default function QuestionCard({ question, onEdit, onDelete }) {
  const menuRef = useRef(null);
  // The native menu host sizes itself to its content, on both platforms, so the card is given the
  // row's measured width. The menu mounts only once that is known, so its first measurement is right.
  const [width, setWidth] = useState();

  // The gap sits outside the menu: its native host clips the card's own bottom margin.
  return (
    <View style={{ marginBottom: Spacing.md - SHADOW_ROOM }} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {width ? (
        <DropdownMenu
          ref={menuRef}
          longPress
          items={[
            { label: 'Edit', onPress: onEdit },
            { label: 'Delete', onPress: onDelete, danger: true },
          ]}
        >
          <View style={{ width, paddingBottom: SHADOW_ROOM }}>
            <CategoryCard
              style={{ marginBottom: 0 }}
              title={`Question: ${question.question}`}
              subtitle={`Level: ${question.level}`}
              tag={`${question.score} Marks`}
              onPress={onEdit}
              // Always set, so a long press never also counts as a tap. Android's card takes the touch,
              // so it opens the menu itself; iOS opens its context menu natively (show() does nothing there).
              onLongPress={() => Platform.OS === 'android' && menuRef.current?.show()}
            />
          </View>
        </DropdownMenu>
      ) : null}
    </View>
  );
}
