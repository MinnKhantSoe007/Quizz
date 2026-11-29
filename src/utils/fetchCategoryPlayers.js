import { collection, getDocs, query, where } from 'firebase/firestore';
import { historyTime } from './format';

/**
 * One { id (= auth uid), name } per player in these results, sorted by name. The name is the one
 * saved with their latest result. Older app versions also saved guests' results; those are skipped.
 */
export function playersFromHistory(entries) {
  const players = new Map();
  [...entries]
    .sort((a, b) => historyTime(a) - historyTime(b))
    .forEach(({ studentUid: id, studentName }) => {
      if (id && id !== 'guest') players.set(id, { id, name: studentName || 'Player' });
    });
  return [...players.values()].sort((a, b) => a.name.localeCompare(b.name));
}

/** Players with at least one result in the category. Only the category's quizzer may ask. */
export async function fetchCategoryPlayers(firestore, categoryId) {
  const snapshot = await getDocs(query(collection(firestore, 'history'), where('categoryId', '==', categoryId)));
  return playersFromHistory(snapshot.docs.map((d) => d.data()));
}
