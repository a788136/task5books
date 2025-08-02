const localeMap = {
  'en-US': true,
  'de-DE': true,
  'fr-FR': true,
  'ru-RU': true,
  'ja-JP': true,
};

function validateBooksParams({ region, page, perPage, likes, reviews }) {
  if (!localeMap[region]) return 'Invalid region';
  if (!Number.isFinite(+page) || page < 1) return 'Invalid page (must be integer >= 1)';
  if (!Number.isFinite(+perPage) || perPage < 1 || perPage > 100) return 'Invalid perPage (must be from 1 to 100)';
  if (isNaN(likes) || likes < 0 || likes > 10) return 'Invalid likes (must be from 0 to 10)';
  if (isNaN(reviews) || reviews < 0 || reviews > 10) return 'Invalid reviews (must be from 0 to 10)';
  return null;
}

module.exports = { validateBooksParams };
