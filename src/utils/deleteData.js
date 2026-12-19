import { collection, doc, getDocs, query, where, writeBatch, deleteDoc } from 'firebase/firestore';
import { deleteQuestionImage } from './questionImage.js';

const BATCH_LIMIT = 500; // Firestore's maximum writes per batch

async function deleteAll(db, source) {
  const { docs } = await getDocs(source);
  for (let i = 0; i < docs.length; i += BATCH_LIMIT) {
    const batch = writeBatch(db);
    docs.slice(i, i + BATCH_LIMIT).forEach((snapshot) => batch.delete(snapshot.ref));
    await batch.commit();
  }
  return docs;
}

/** Deletes one question and its picture. */
export async function deleteQuestion(db, categoryId, quiz) {
  await deleteDoc(doc(db, 'categories', categoryId, 'quizzes', quiz.id));
  await deleteQuestionImage(db.app, quiz.image);
}

/**
 * Deletes a category with its questions and every player's results for it. Firestore doesn't
 * delete these with the parent, and the category must go last: the rules read its owner.
 */
export async function deleteCategory(db, categoryId) {
  await deleteAll(db, query(collection(db, 'history'), where('categoryId', '==', categoryId)));
  const quizzes = await deleteAll(db, collection(db, 'categories', categoryId, 'quizzes'));
  await Promise.all(quizzes.map((quiz) => deleteQuestionImage(db.app, quiz.data().image)));
  await deleteDoc(doc(db, 'categories', categoryId));
}

/**
 * Deletes everything stored in Firestore for an account, in both roles: one email can be a
 * quizzer and a player. Safe to run again if it stops partway.
 */
export async function deleteUserData(db, uid) {
  const categories = await getDocs(query(collection(db, 'categories'), where('creatorUid', '==', uid)));
  for (const category of categories.docs) await deleteCategory(db, category.id);

  await deleteAll(db, query(collection(db, 'history'), where('studentUid', '==', uid)));
  await deleteAll(db, query(collection(db, 'users'), where('creatorUid', '==', uid)));
  await deleteDoc(doc(db, 'players', uid));
  // Last: it is what makes this account a quizzer, which reading category results requires.
  await deleteDoc(doc(db, 'roles', uid));
}
