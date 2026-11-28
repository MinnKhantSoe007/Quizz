import React, { useRef } from 'react';
import { View, Platform } from 'react-native';
import CategoryCard from './CategoryCard';
import DropdownMenu from './DropdownMenu';
import { Spacing } from '../theme/theme';

/** QuestionCard — tap to edit; long press for a native Edit / Delete menu. */
export default function QuestionCard({ question, onEdit, onDelete }) {
  const menuRef = useRef(null);

  // The gap sits outside the menu: its native host clips the card's own bottom margin.
  return (
    <View style={{ marginBottom: Spacing.md }}>
      <DropdownMenu
        ref={menuRef}
        longPress
        items={[
          { label: 'Edit', onPress: onEdit },
          { label: 'Delete', onPress: onDelete, danger: true },
        ]}
      >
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
      </DropdownMenu>
    </View>
  );
}
