import { collection, doc, getDoc, getDocs, query, where, writeBatch } from 'firebase/firestore';
import { FIREBASE_FIRESTORE as firestore } from '../../firebaseConfig';

/**
 * Copies a profile change into the records other users read: 'users' (category creator names)
 * and 'players' (the player's own record). An account can have either or both.
 */
export async function syncProfile(uid, profile) {
  const [quizzers, player] = await Promise.all([
    getDocs(query(collection(firestore, 'users'), where('creatorUid', '==', uid))),
    getDoc(doc(firestore, 'players', uid)),
  ]);

  const batch = writeBatch(firestore);
  quizzers.forEach((record) => batch.update(record.ref, profile));
  if (player.exists()) batch.update(player.ref, profile);
  await batch.commit();
}
