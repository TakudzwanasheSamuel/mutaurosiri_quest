const LONGEST_SIDE = 640;

/** Shrinks a photo so it loads quickly on mobile data. */
export async function preparePicture(file: File): Promise<{ data: string; type: string }> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error('Use a JPG, PNG or WebP picture.');
  const img = await createImageBitmap(file);
  const scale = Math.min(1, LONGEST_SIDE / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
  // Browsers that cannot write WebP quietly return PNG, so read back what we were given.
  let url = canvas.toDataURL('image/webp', 0.82);
  if (!url.startsWith('data:image/webp')) url = canvas.toDataURL('image/jpeg', 0.82);
  const [head, data] = url.split(',');
  return { data, type: head.slice(5, head.indexOf(';')) };
}
