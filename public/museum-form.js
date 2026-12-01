const MAX_UPLOAD = 2 * 1024 * 1024;
const MAX_ORIGINAL = 20 * 1024 * 1024;
const acceptedImages = ['image/jpeg','image/png','image/webp'];

export async function museumFormData(form) {
  const payload = new FormData(form);
  const file = payload.get('image');
  if (!(file instanceof File) || !file.size) return payload;
  if (file.size <= MAX_UPLOAD && acceptedImages.includes(file.type)) return payload;
  if (file.size > MAX_ORIGINAL) throw new Error('Ảnh gốc cần nhỏ hơn 20 MB. Hãy chọn một ảnh khác.');

  const url = URL.createObjectURL(file);
  try {
    const source = new Image();
    source.src = url;
    await source.decode();
    const scale = Math.min(1,1280 / Math.max(source.naturalWidth,source.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1,Math.round(source.naturalWidth*scale));
    canvas.height = Math.max(1,Math.round(source.naturalHeight*scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error();
    context.fillStyle = '#fff';
    context.fillRect(0,0,canvas.width,canvas.height);
    context.drawImage(source,0,0,canvas.width,canvas.height);
    const compressed = await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.82));
    if (!compressed || compressed.size > MAX_UPLOAD) throw new Error();
    payload.set('image',compressed,'anh-bai-chia-se.jpg');
    return payload;
  } catch {
    throw new Error('Không xử lý được ảnh này. Hãy chọn ảnh JPG, PNG hoặc WebP nhỏ hơn 2 MB.');
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function museumResponse(response) {
  const data = await response.json().catch(()=>null);
  if (response.ok && data) return data;
  if (response.status === 413) throw new Error('Ảnh gửi lên quá lớn. Hãy chọn một ảnh nhỏ hơn.');
  if (response.status === 401) throw new Error('Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.');
  throw new Error(typeof data?.error === 'string' ? data.error : 'Chưa xử lý được yêu cầu. Hãy thử lại.');
}
