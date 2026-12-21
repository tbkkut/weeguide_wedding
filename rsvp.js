import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {
  addDoc, collection, getFirestore, serverTimestamp
} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore-lite.js';

const firebaseConfig = {
  apiKey: 'AIzaSyBMJ2QhpcLIkhHkNF5khayE8s9y6zKAK9E',
  authDomain: 'weeguideweddingday.firebaseapp.com',
  projectId: 'weeguideweddingday',
  storageBucket: 'weeguideweddingday.firebasestorage.app',
  messagingSenderId: '170772886424',
  appId: '1:170772886424:web:4b8f8c60c1d54cae50b1ed'
};

export const firebaseApp = initializeApp(firebaseConfig);
export const db = getFirestore(firebaseApp);
const responses = collection(db, 'rsvps');

export function saveRsvp(response) {
  return addDoc(responses, { ...response, submittedAt: serverTimestamp() });
}
