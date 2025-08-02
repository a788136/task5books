const { Faker, en, de, fr, ru, ja } = require('@faker-js/faker');
const seedrandom = require('seedrandom');
const { generateSvgCover } = require('./generateSvgCover');

const localeMap = {
  'en-US': en,
  'de-DE': de,
  'fr-FR': fr,
  'ru-RU': ru,
  'ja-JP': ja,
};

function getRandomIntFractional(rng, avg) {
  const floor = Math.floor(avg);
  const fraction = avg - floor;
  let value = floor;
  if (rng() < fraction) value += 1;
  return value;
}

function generateBooks({ region, seed, page, perPage, likes, reviews }) {
  const locale = localeMap[region] || en;
  const pageSeed = `${seed}_${page}`;
  const faker = new Faker({ locale });
  faker.seed(pageSeed.split('').reduce((s, c) => s + c.charCodeAt(0), 0));

  const rngLikes = seedrandom(pageSeed + '_likes');
  const rngReviews = seedrandom(pageSeed + '_reviews');

  const books = [];
  for (let i = 0; i < perPage; i++) {
    const bookSeed = `${pageSeed}_${i}`;
    faker.seed(bookSeed.split('').reduce((s, c) => s + c.charCodeAt(0), 0));

    const title = faker.lorem.words({ min: 2, max: 5 });
    const authorCount = faker.number.int({ min: 1, max: 3 });
    const authors = Array.from({ length: authorCount }, () => faker.person.fullName());
    const publisher = faker.company.name();
    const isbn = faker.string.numeric(13);

    const cover = generateSvgCover({ title, authors });

    const likeCount = getRandomIntFractional(rngLikes, likes);
    const reviewCount = getRandomIntFractional(rngReviews, reviews);

    const reviewsArr = [];
    for (let r = 0; r < reviewCount; r++) {
      faker.seed((bookSeed + '_review_' + r).split('').reduce((s, c) => s + c.charCodeAt(0), 0));
      reviewsArr.push({
        author: faker.person.fullName(),
        text: faker.lorem.sentence({ min: 6, max: 16 }),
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
