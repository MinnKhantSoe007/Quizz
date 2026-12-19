import { deleteObject, getStorage, ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';

const UPLOAD_LIMIT_MS = 60_000;

/** Uploads a picked photo to the quizzer's own folder and returns its download URL. */
export async function uploadQuestionImage(app, uid, uri) {
  const blob = await (await fetch(uri)).blob();
  const file = ref(getStorage(app), `questionImages/${uid}/${Date.now()}`);
  const upload = uploadBytesResumable(file, blob, { contentType: blob.type || 'image/jpeg' });
  // Firebase's own retry limit never interrupts a request that gets no answer, so cancel it here.
  const timer = setTimeout(() => upload.cancel(), UPLOAD_LIMIT_MS);
  try {
    await upload;
  } catch (error) {
    if (error.code !== 'storage/canceled') throw error;
    throw new Error('The image upload took too long. Check your connection and try again.');
  } finally {
    clearTimeout(timer);
  }
  return getDownloadURL(file);
}

/** Best effort: a leftover file must not stop a question or category from being deleted. */
export async function deleteQuestionImage(app, url) {
  if (!url) return;
  await deleteObject(ref(getStorage(app), url)).catch((error) => console.log('Image not deleted:', error.code));
}
