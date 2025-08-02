const { Faker, en, de, fr, ru, ja } = require('@faker-js/faker');
const seedrandom = require('seedrandom');
const { generateSvgCover } = require('./generateSvgCover');
const { translateText } = require('./translate');

const localeMap = {
  'en-US': en,
  'de-DE': de,
  'fr-FR': fr,
  'ru-RU': ru,
  'ja-JP': ja,
};

const langCodeMap = {
  'en-US': 'en',
  'de-DE': 'de',
  'fr-FR': 'fr',
  'ru-RU': 'ru',
  'ja-JP': 'ja',
};

function getRandomIntFractional(rng, avg) {
  const floor = Math.floor(avg);
  const fraction = avg - floor;
  let value = floor;
  if (rng() < fraction) value += 1;
  return value;
}

// Функция: первая буква заглавная, остальное как есть
function capitalizeFirstLetter(str) {
  if (!str || typeof str !== 'string') return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

async function generateBooks({ region, seed, page, perPage, likes, reviews }) {
  const locale = localeMap[region] || en;
  const pageSeed = `${seed}_${page}`;
  const faker = new Faker({ locale });
  faker.seed(pageSeed.split('').reduce((s, c) => s + c.charCodeAt(0), 0));

  const rngLikes = seedrandom(pageSeed + '_likes');
  const rngReviews = seedrandom(pageSeed + '_reviews');

  const targetLang = langCodeMap[region] || 'en';

  const books = [];
  for (let i = 0; i < perPage; i++) {
    const bookSeed = `${pageSeed}_${i}`;
    faker.seed(bookSeed.split('').reduce((s, c) => s + c.charCodeAt(0), 0));

    let rawTitle = faker.lorem.words({ min: 2, max: 5 });
    if (Array.isArray(rawTitle)) rawTitle = rawTitle.join(' ');
    rawTitle = rawTitle.trim();

    // Переводим название книги
    let title = await translateText(rawTitle, targetLang);

    // Делаем первую букву заглавной (capitalize)
    title = capitalizeFirstLetter(title);

    const authorCount = faker.number.int({ min: 1, max: 3 });
    const authorsRaw = Array.from({ length: authorCount }, () => faker.person.fullName());
    // Переводим каждого автора
    const authors = await Promise.all(authorsRaw.map(name => translateText(name, targetLang)));

    const publisherRaw = faker.company.name();
    const publisher = await translateText(publisherRaw, targetLang);

    const isbn = faker.string.numeric(13);
    const cover = generateSvgCover({ title, authors });

    const likeCount = getRandomIntFractional(rngLikes, likes);
    const reviewCount = getRandomIntFractional(rngReviews, reviews);

    const reviewsArr = [];
    for (let r = 0; r < reviewCount; r++) {
      faker.seed((bookSeed + '_review_' + r).split('').reduce((s, c) => s + c.charCodeAt(0), 0));
      const reviewAuthorRaw = faker.person.fullName();
      const reviewTextRaw = faker.lorem.sentence({ min: 6, max: 16 });

      // Переводим текст и автора отзыва
      const reviewAuthor = await translateText(reviewAuthorRaw, targetLang);
      const reviewText = await translateText(reviewTextRaw, targetLang);

      reviewsArr.push({
        author: reviewAuthor,
        text: reviewText,
      });
    }

    books.push({
      index: (page - 1) * perPage + i + 1,
      isbn,
      title,
      authors,
      publisher,
      likes: likeCount,
      reviews: reviewsArr,
      cover,
    });
  }

  return books;
}

module.exports = { generateBooks };
