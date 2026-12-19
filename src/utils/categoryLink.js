// The link inside a category's QR code. The scheme is registered in app.json and the native projects.
const PREFIX = 'quizlab://category/';

export const categoryLink = (categoryId) => PREFIX + categoryId;

// The category ID, or null for any other link. Anyone can open a link, so only plain IDs get through.
export const parseCategoryLink = (url) => {
  if (!url?.startsWith(PREFIX)) return null;
  const id = url.slice(PREFIX.length);
  return /^[A-Za-z0-9_-]+$/.test(id) ? id : null;
};
