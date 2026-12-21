import { firebaseApp, db } from './rsvp.js';
import {
  getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut
} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {
  collection, getDocs, limit, orderBy, query, startAfter
} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore-lite.js';

const auth = getAuth(firebaseApp);
const status = document.getElementById('giftAdminStatus');
const list = document.getElementById('giftList');
const signIn = document.getElementById('giftSignIn');
const signOutButton = document.getElementById('giftSignOut');
const refresh = document.getElementById('giftRefresh');
const next = document.getElementById('giftNext');
const currency = new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB' });
let cursor = null;
let requestVersion = 0;

async function loadGifts(after) {
  const user = auth.currentUser;
  if (!user) return;
  const version = ++requestVersion;
  refresh.disabled = true;
  next.disabled = true;
  status.textContent = 'กำลังโหลดรายการ…';

  try {
    const page = query(collection(db, 'weddingGifts'), orderBy('submittedAt', 'desc'),
      ...(after ? [startAfter(after)] : []), limit(10));
    const result = await getDocs(page);
    if (version !== requestVersion) return;
    if (!after) list.replaceChildren();
    for (const gift of result.docs) {
      const data = gift.data();
      const card = document.createElement('article');
      card.className = 'rsvp-form';
      const heading = document.createElement('h2');
      heading.textContent = data.wellWisherName ?? data.senderName;
      card.append(heading);
      const message = document.createElement('p');
      message.className = 'gift-admin-wish';
      message.textContent = data.wish ?? currency.format(data.amountSatang / 100);
      card.append(message);
      if (data.slip) {
        const slip = document.createElement('img');
        slip.alt = 'สลิปการโอน';
        slip.loading = 'lazy';
        slip.src = 'data:image/jpeg;base64,' + data.slip.toBase64();
        card.append(slip);
      }
      list.append(card);
    }
    cursor = result.docs.at(-1) ?? null;
    next.hidden = result.size < 10;
    status.textContent = list.childElementCount ? 'คำอวยพรและสลิปที่ได้รับ' : 'ยังไม่มีคำอวยพรหรือสลิป';
  } catch (error) {
    if (version !== requestVersion) return;
    list.replaceChildren();
    next.hidden = true;
    status.textContent = error.code === 'permission-denied'
      ? 'บัญชีนี้ยังไม่ได้รับสิทธิ์ดูคำอวยพรและสลิป'
      : 'โหลดรายการไม่สำเร็จ กรุณาลองใหม่';
  } finally {
    if (version === requestVersion) {
      refresh.disabled = false;
      next.disabled = false;
    }
  }
}

onAuthStateChanged(auth, user => {
  requestVersion++;
  cursor = null;
  list.replaceChildren();
  next.hidden = true;
  signIn.hidden = Boolean(user);
  signIn.disabled = false;
  signOutButton.hidden = !user;
  refresh.hidden = !user;
  if (user) loadGifts();
  else status.textContent = 'ลงชื่อเข้าใช้เพื่อดูคำอวยพรและสลิป';
});

signIn.addEventListener('click', async () => {
  signIn.disabled = true;
  try {
    await signInWithPopup(auth, new GoogleAuthProvider());
  } catch {
    status.textContent = 'ลงชื่อเข้าใช้ไม่สำเร็จ กรุณาลองใหม่';
    signIn.disabled = false;
  }
});
signOutButton.addEventListener('click', async () => {
  try {
    await signOut(auth);
  } catch {
    status.textContent = 'ออกจากระบบไม่สำเร็จ กรุณาลองใหม่';
  }
});
refresh.addEventListener('click', () => loadGifts());
next.addEventListener('click', () => loadGifts(cursor));
