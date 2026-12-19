import AsyncStorage from '@react-native-async-storage/async-storage';
import { deleteUser } from 'firebase/auth';
import { deleteObject, ref } from 'firebase/storage';
import { FIREBASE_FIRESTORE as firestore, FIREBASE_STORAGE as storage } from '../../firebaseConfig';
import { deleteUserData } from './deleteData';
import { forgetRole } from './session';
import { hasRole } from './roles';

const RECENT_LOGIN_MS = 4 * 60 * 1000; // Firebase refuses to delete a user after about 5 minutes

const BOTH_ROLES_LOSS =
  'your categories, their questions, all players\' results for them, and your own quiz history. This cannot be undone.';

/** Confirmation text for deleteAccount, which removes both roles when one email holds them. */
export async function deleteWarning(uid) {
  try {
    const roles = await Promise.all([hasRole(uid, 'quizzer'), hasRole(uid, 'player')]);
    if (!roles.every(Boolean)) return 'All data including your account will be deleted. This cannot be undone.';
    return `This email has both a quizzer and a player account. Both will be deleted, including ${BOTH_ROLES_LOSS}`;
  } catch {
    // Roles unknown (e.g. offline): warn about the worst case.
    return `All data will be deleted. If this email is both a quizzer and a player, both are deleted, including ${BOTH_ROLES_LOSS}`;
  }
}

/** Deletes the signed-in account and everything stored for it. */
export async function deleteAccount(user) {
  // Checked first: otherwise the data would be deleted and then the account itself refused.
  const { authTime } = await user.getIdTokenResult();
  if (Date.now() - Date.parse(authTime) > RECENT_LOGIN_MS) {
    throw new Error('For your security, sign out, log in again, then delete your account.');
  }

  await deleteUserData(firestore, user.uid);
  await deleteObject(ref(storage, `profilePictures/${user.uid}.jpg`)).catch((error) => {
    if (error.code !== 'storage/object-not-found') throw error;
  });
  await deleteUser(user);

  await AsyncStorage.multiRemove(['studentName', 'studentUid']);
  await forgetRole();
}
