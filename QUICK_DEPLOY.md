# نشر سريع على Vercel

## الطريقة السريعة (5 دقائق)

### 1. تأكد من أن الكود جاهز
```bash
cd order-management-system
npm install
npm run build
```

### 2. النشر عبر Vercel CLI
```bash
# تثبيت Vercel CLI (مرة واحدة)
npm install -g vercel

# النشر
vercel

# اتبع التعليمات:
# - Set up and deploy? Y
# - Which scope? اختر حسابك
# - Link to existing project? N
# - Project name? order-management-system
# - Directory? ./
```

### 3. النشر عبر GitHub (أفضل)

1. **أنشئ مستودع على GitHub**

2. **ادفع الكود:**
```bash
git init
git add .
git commit -m "Ready for Vercel"
git remote add origin https://github.com/YOUR_USERNAME/order-management-system.git
git push -u origin main
```

3. **في Vercel:**
   - اذهب إلى [vercel.com/new](https://vercel.com/new)
   - Import Git Repository
   - اختر المستودع
   - اضغط Deploy

## ⚠️ ملاحظات مهمة

### البيانات ستُفقد!
Vercel serverless functions لا تحفظ الملفات بشكل دائم. البيانات في `/tmp` مؤقتة.

### الحلول:
1. **استخدم Vercel KV** (مجاني للبدء)
2. **استخدم MongoDB Atlas** (مجاني)
3. **استخدم قاعدة بيانات خارجية**

### للاختبار فقط:
- يمكنك اختبار الواجهة والوظائف
- البيانات ستُحفظ مؤقتاً فقط

## بعد النشر

ستحصل على رابط مثل:
```
https://order-management-system.vercel.app
```

## للعودة للتطوير المحلي

```bash
npm start          # Terminal 1
node server.js     # Terminal 2
```

## استكشاف الأخطاء

### Build فشل
- تحقق من `package.json` scripts
- تأكد من `vercel-build` script موجود

### API لا يعمل
- تحقق من `/api/*` routes في Vercel
- راجع Function Logs في Vercel Dashboard

### البيانات لا تُحفظ
- هذا متوقع! استخدم قاعدة بيانات خارجية

