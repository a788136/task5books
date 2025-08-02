const { Translate } = require('@google-cloud/translate').v2;

// Лучше всего использовать dotenv:
require('dotenv').config();

const apiKey = process.env.GOOGLE_TRANSLATE_API_KEY;
const translate = new Translate({ key: apiKey });

async function translateText(text, target = 'ru') {
  if (!text) return '';
  try {
    const [result] = await translate.translate(text, target);
    return result;
  } catch (err) {
    console.error('Translate error:', err);
    return text;
  }
}

module.exports = { translateText };
