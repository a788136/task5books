const { Translate } = require('@google-cloud/translate').v2;

// Лучше через GOOGLE_APPLICATION_CREDENTIALS, но можно напрямую:
const translate = new Translate({ key: 'AIzaSyDbNX37o7UpEAhryEorx18K3D154Vprve8' });

async function translateText(text, target = 'ru') {
  if (!text) return '';
  try {
    const [result] = await translate.translate(text, target);
    return result;
  } catch (err) {
    console.error('Translate error:', err);
    return text; // на случай ошибки вернём оригинал
  }
}

module.exports = { translateText };
