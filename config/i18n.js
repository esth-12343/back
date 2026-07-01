const i18next = require('i18next');
const i18nextMiddleware = require('i18next-http-middleware');
const path = require('path');
const fs = require('fs');

const localesPath = path.join(__dirname, '..', 'locales');
const en = JSON.parse(fs.readFileSync(path.join(localesPath, 'en.json'), 'utf-8'));
const es = JSON.parse(fs.readFileSync(path.join(localesPath, 'es.json'), 'utf-8'));

i18next.use(i18nextMiddleware.LanguageDetector).init({
  fallbackLng: 'es',
  preload: ['es', 'en'],
  resources: {
    en: { translation: en },
    es: { translation: es }
  },
  detection: {
    order: ['querystring', 'header'],
    caches: false
  }
});

module.exports = i18nextMiddleware.handle(i18next);
