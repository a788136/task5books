const express = require('express');
const router = express.Router();
const { generateBooks } = require('../utils/generateBooks');
const { createObjectCsvStringifier } = require('csv-writer');
const { validateBooksParams } = require('../utils/validateBooksParams');

// Логирование всех запросов к /api/books/*
router.use((req, res, next) => {
  console.log(`${new Date().toISOString()} [${req.method}] ${req.originalUrl}`);
  next();
});

// Общая функция для обработки ошибок
function sendError(res, code, message) {
  res.status(code).json({
    success: false,
    error: {
      code,
      message,
    }
  });
}

// GET /api/books
router.get('/', async (req, res) => {
  try {
    const {
      region = 'en-US',
      seed = '42',
      page = 1,
      perPage = 20,
      likes = 3.7,
      reviews = 2.2,
    } = req.query;

    const params = {
      region,
      page: Number(page),
      perPage: Number(perPage),
      likes: Number(likes),
      reviews: Number(reviews),
    };

    const err = validateBooksParams(params);
    if (err) return sendError(res, 400, err);

    // !!! Теперь асинхронно !!!
    const books = await generateBooks({
      ...params,
      seed,
    });

    res.json({ success: true, books });
  } catch (e) {
    console.error('Error in /api/books:', e);
    sendError(res, 500, 'Server error while generating books');
  }
});

// GET /api/books/csv
router.get('/csv', async (req, res) => {
  try {
    const {
      region = 'en-US',
      seed = '42',
      page = 1,
      perPage = 20,
      likes = 3.7,
      reviews = 2.2,
    } = req.query;

    const params = {
      region,
      page: Number(page),
      perPage: Number(perPage),
      likes: Number(likes),
      reviews: Number(reviews),
    };

    const err = validateBooksParams(params);
    if (err) return sendError(res, 400, err);

    // !!! Теперь асинхронно !!!
    const books = await generateBooks({
      ...params,
      seed,
    });

    const csvStringifier = createObjectCsvStringifier({
      header: [
        { id: 'index', title: 'Index' },
        { id: 'isbn', title: 'ISBN' },
        { id: 'title', title: 'Title' },
        { id: 'authors', title: 'Authors' },
        { id: 'publisher', title: 'Publisher' },
        { id: 'likes', title: 'Likes' },
        { id: 'reviews', title: 'Reviews' }
      ]
    });

    const csvRecords = books.map(book => ({
      ...book,
      authors: Array.isArray(book.authors) ? book.authors.join('; ') : book.authors,
      reviews: Array.isArray(book.reviews)
        ? book.reviews.map(r => `${r.author}: ${r.text}`).join(' | ')
        : book.reviews
    }));

    const csvString = csvStringifier.getHeaderString() + csvStringifier.stringifyRecords(csvRecords);

    res.setHeader('Content-Disposition', 'attachment; filename="books.csv"');
    res.setHeader('Content-Type', 'text/csv');
    res.status(200).send(csvString);
  } catch (e) {
    console.error('Error in /api/books/csv:', e);
    sendError(res, 500, 'Server error while exporting CSV');
  }
});

module.exports = router;
