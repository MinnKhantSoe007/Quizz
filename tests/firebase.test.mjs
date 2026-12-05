// History privacy rules and account deletion, against the local emulator (needs JDK 21+):
//   firebase emulators:exec --only firestore --project demo-quizz "node tests/firebase.test.mjs"
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { initializeApp } from 'firebase/app';
import {
  getFirestore, connectFirestoreEmulator, collection, doc, getDoc, getDocs, setDoc, addDoc,
  updateDoc, query, where, serverTimestamp,
} from 'firebase/firestore';

// The app's sources are ES modules in a package that isn't marked as one, so Node loads copies.
const dir = mkdtempSync(join(tmpdir(), 'quizz-test-'));
symlinkSync(resolve('node_modules'), join(dir, 'node_modules'));
const load = (path, name) => {
  writeFileSync(join(dir, name), readFileSync(path));
  return import(pathToFileURL(join(dir, name)));
};
await load('src/utils/questionImage.js', 'questionImage.js');
const { deleteUserData } = await load('src/utils/deleteData.js', 'deleteData.mjs');

const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST ?? '127.0.0.1:8080').split(':');
let apps = 0;
const connect = (token) => {
  const db = getFirestore(initializeApp({ projectId: 'demo-quizz' }, `app${apps++}`));
  connectFirestoreEmulator(db, host, Number(port), token ? { mockUserToken: token } : undefined);
  return db;
};
const as = (uid) => connect({ sub: uid });
const admin = connect('owner'); // bypasses the rules
const anonymous = connect();

const denied = (promise, label) =>
  assert.rejects(promise, (error) => error.code === 'permission-denied', label);

await setDoc(doc(admin, 'config/quizzer'), { code: 'secret' });
for (const uid of ['teacher', 'otherTeacher']) {
  await setDoc(doc(admin, 'roles', uid), { quizzer: true, secureCode: 'secret' });
  await setDoc(doc(admin, 'users', uid), { creatorUid: uid, name: uid });
}
await setDoc(doc(admin, 'categories/math'), { title: 'Math', creatorUid: 'teacher' });
await setDoc(doc(admin, 'categories/art'), { title: 'Art', creatorUid: 'otherTeacher' });
await setDoc(doc(admin, 'categories/math/quizzes/q1'), { question: '1+1' });
for (const uid of ['amy', 'ben']) {
  await setDoc(doc(admin, 'roles', uid), { player: true });
  await setDoc(doc(admin, 'players', uid), { name: uid });
}

const result = (uid, categoryId, extra) => ({
  studentName: uid, studentUid: uid, categoryId, categoryName: categoryId,
  difficultyLevel: 'easy', percent: 80, createdAt: serverTimestamp(), ...extra,
});
const save = (db, data) => addDoc(collection(db, 'history'), data);
const results = (db, ...filters) => getDocs(query(collection(db, 'history'), ...filters));
const of = (uid) => where('studentUid', '==', uid);
const inCategory = (id) => where('categoryId', '==', id);

// Saving
const saved = await save(as('amy'), result('amy', 'math'));
await save(as('amy'), result('amy', 'art'));
await save(as('ben'), result('ben', 'math'));
await denied(save(anonymous, result('amy', 'math')), 'signed out cannot save');
await denied(save(as('ben'), result('amy', 'math')), 'cannot save for someone else');
await denied(save(as('amy'), result('amy', 'math', { percent: 101 })), 'percent over 100');
await denied(save(as('amy'), result('amy', 'math', { createdAt: new Date(0) })), 'backdated result');
await denied(save(as('amy'), result('amy', 'nope')), 'unknown category');
await denied(updateDoc(doc(as('amy'), 'history', saved.id), { percent: 100 }), 'results are not editable');

// Reading
assert.equal((await results(as('amy'), of('amy'), inCategory('math'))).size, 1);
assert.equal((await results(as('teacher'), of('amy'), inCategory('math'))).size, 1);
assert.equal((await results(as('teacher'), inCategory('math'))).size, 2);
await denied(results(anonymous), 'signed out cannot read');
await denied(results(as('amy')), 'cannot read everything');
await denied(results(as('ben'), of('amy'), inCategory('math')), "cannot read another player's");
await denied(results(as('teacher'), of('amy'), inCategory('art')), "not another quizzer's category");
await denied(getDocs(collection(as('teacher'), 'players')), 'quizzers cannot list players');
await denied(getDoc(doc(as('teacher'), 'players/amy')), "quizzers cannot read a player's record");
await denied(getDocs(collection(anonymous, 'players')), 'signed out cannot list players');
await denied(getDocs(collection(as('amy'), 'players')), 'players cannot list players');
assert.ok((await getDoc(doc(as('amy'), 'players/amy'))).exists());

// A player deleting their account removes only their own data.
await deleteUserData(as('amy'), 'amy');
assert.equal((await results(admin, of('amy'))).size, 0);
assert.equal((await results(admin, of('ben'))).size, 1);
assert.equal((await getDoc(doc(admin, 'players/amy'))).exists(), false);
assert.equal((await getDoc(doc(admin, 'roles/amy'))).exists(), false);

// A quizzer deleting their account removes their categories, questions and the results for them,
// including more than one batch's worth.
for (let i = 0; i < 520; i++) await setDoc(doc(admin, 'categories/math/quizzes', `bulk${i}`), { i });
await deleteUserData(as('teacher'), 'teacher');
assert.equal((await getDocs(collection(admin, 'categories/math/quizzes'))).size, 0);
assert.equal((await results(admin, inCategory('math'))).size, 0);
assert.equal((await getDoc(doc(admin, 'categories/math'))).exists(), false);
assert.equal((await getDoc(doc(admin, 'users/teacher'))).exists(), false);
assert.equal((await getDoc(doc(admin, 'roles/teacher'))).exists(), false);
assert.ok((await getDoc(doc(admin, 'categories/art'))).exists());

console.log('All Firebase tests passed.');
process.exit(0);
