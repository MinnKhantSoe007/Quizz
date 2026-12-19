import React from 'react';
import MenuCard from './MenuCard';

/** QuestionCard — tap to edit; long press for a native Edit / Delete menu. */
export default function QuestionCard({ question, onEdit, onDelete }) {
  return (
    <MenuCard
      title={`Question: ${question.question}`}
      subtitle={`Level: ${question.level}`}
      tag={`${question.score} Marks`}
      onPress={onEdit}
      items={[
        { label: 'Edit', onPress: onEdit },
        { label: 'Delete', onPress: onDelete, danger: true },
      ]}
    />
  );
}
