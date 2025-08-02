const express = require('express');
const cors = require('cors');
const booksRouter = require('./routes/books');


const app = express();
const PORT = process.env.PORT || 3000;


// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/books', booksRouter);

// Старт сервера
app.listen(PORT, () => {
  console.log(`Server started on http://localhost:${PORT}`);
});
