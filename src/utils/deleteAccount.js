import AsyncStorage from '@react-native-async-storage/async-storage';
import { deleteUser } from 'firebase/auth';
import { deleteObject, ref } from 'firebase/storage';
import { FIREBASE_FIRESTORE as firestore, FIREBASE_STORAGE as storage } from '../../firebaseConfig';
import { deleteUserData } from './deleteData';
import { forgetRole } from './session';

const RECENT_LOGIN_MS = 4 * 60 * 1000; // Firebase refuses to delete a user after about 5 minutes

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
