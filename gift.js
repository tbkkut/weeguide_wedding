const form = document.getElementById('giftSlipForm');

async function prepareSlip(file) {
  if (!file || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 15_000_000) {
    throw new Error('กรุณาเลือกรูป JPG, PNG หรือ WebP ขนาดไม่เกิน 15 MB');
  }

  const image = await createImageBitmap(file).catch(() => {
    throw new Error('เปิดรูปสลิปไม่ได้ กรุณาเลือกไฟล์อื่น');
  });
  const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext('2d', { alpha: false });
  try {
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
  } finally {
    image.close();
  }
  for (const quality of [.88, .76, .64]) {
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', quality));
    if (blob && blob.size <= 600_000) return new Uint8Array(await blob.arrayBuffer());
  }
  throw new Error('รูปสลิปมีขนาดใหญ่เกินไป กรุณาเลือกภาพที่มีขนาดเล็กลง');
}

form?.addEventListener('submit', async event => {
  event.preventDefault();
  const button = form.querySelector('button[type="submit"]');
  if (button.disabled) return;
  const data = new FormData(form);
  const wellWisherName = String(data.get('wellWisherName')).trim();
  const wish = String(data.get('wish')).trim();
  const slipFile = data.get('slip');
  const errorMessage = form.querySelector('[role="alert"]');

  if (!wellWisherName || wellWisherName.length > 120 || !wish || wish.length > 1000) {
    errorMessage.textContent = 'กรุณากรอกชื่อผู้ร่วมอวยพรและคำอวยพร';
    errorMessage.hidden = false;
    return;
  }

  errorMessage.hidden = true;
  button.disabled = true;
  button.textContent = 'กำลังส่งคำอวยพร…';
  try {
    const slip = slipFile?.name ? await prepareSlip(slipFile) : null;
    const [{ db }, { addDoc, Bytes, collection, serverTimestamp }] = await Promise.all([
      import('./rsvp.js'),
      import('https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore-lite.js')
    ]);
    await addDoc(collection(db, 'weddingGifts'), {
      wellWisherName, wish, submittedAt: serverTimestamp(),
      ...(slip ? { slip: Bytes.fromUint8Array(slip) } : {})
    });
    form.reset();
    button.textContent = 'ส่งคำอวยพรแล้ว';
    form.querySelector('[role="status"]').hidden = false;
  } catch (error) {
    errorMessage.textContent = error instanceof Error && !error.code && /[ก-๙]/.test(error.message)
      ? error.message
      : 'ส่งคำอวยพรไม่สำเร็จ กรุณาลองใหม่อีกครั้ง';
    errorMessage.hidden = false;
    button.textContent = 'ส่งคำอวยพร';
    button.disabled = false;
  }
});
