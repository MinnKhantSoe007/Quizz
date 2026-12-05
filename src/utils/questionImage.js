import { deleteObject, getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';

/** Uploads a picked photo to the quizzer's own folder and returns its download URL. */
export async function uploadQuestionImage(app, uid, uri) {
  const blob = await (await fetch(uri)).blob();
  const file = ref(getStorage(app), `questionImages/${uid}/${Date.now()}`);
  await uploadBytes(file, blob, { contentType: blob.type || 'image/jpeg' });
  return getDownloadURL(file);
}

/** Best effort: a leftover file must not stop a question or category from being deleted. */
export async function deleteQuestionImage(app, url) {
  if (!url) return;
  await deleteObject(ref(getStorage(app), url)).catch((error) => console.log('Image not deleted:', error.code));
}
