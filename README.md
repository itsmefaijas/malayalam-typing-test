# Malayalam Typing Test

A typing speed test that works properly for Malayalam (മലയാളം) and Arabic as well as English. Letters are compared as people see them (grapheme clusters), so conjuncts like ക്ക and Arabic joined letters are scored correctly.

**Live demo:** https://itsmefaijas.github.io/malayalam-typing-test/

## Features

- Malayalam, English and Arabic practice texts (original sentences), right-to-left for Arabic
- 30 s, 1 min, 2 min, or "until done" modes; timer starts with your first letter
- Live colouring of correct and wrong letters
- WPM (5 letters = 1 word), real words per minute, accuracy including fixed mistakes
- History chart and best score per language, stored in your browser
- Paste is blocked so results stay honest
- Numbers and symbols practice (prices, phone numbers, invoice lines)
- Practise your own text: paste any passage
- Strict mode: fix each mistake before you can go on
- The letters you missed most, and a one-tap drill made of words that use them
- Steadiness score (how even your speed was), a "new best" note and a daily streak
- Copy or share your result on WhatsApp

## Use the scoring

```js
const Typing = require('./typing.js');
Typing.score('hello world', 'hello world', 6000); // { wpm: 22, accuracy: 100, ... }
```

## Run locally

Open `index.html`. Tests: `node --test`.

## License

MIT © Faijas · AutoTechServe
