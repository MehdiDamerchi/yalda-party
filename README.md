# یلدا پارتی 🍉

اپلیکیشن سرگرمی فارسی برای شب یلدا — بازی‌های گروهی، فال حافظ، سنت‌ها و اتاق‌های آنلاین.

- سازنده: **مهدی دمرچی**
- گیت‌هاب: https://github.com/MehdiDamerchi

## اجرای فرانت‌اند

cd frontend && npm install && cp .env.example .env && npm run dev

## اجرای بک‌اند

cd backend && npm install && npx wrangler dev

## دیتاست حافظ

git clone https://github.com/sandoogh/hafez-fal.ir.git /tmp/hafez-src
cd frontend
python3 scripts/convert_hafez.py /tmp/hafez-src/content/ghazal src/data/hafez/ghazals.json
