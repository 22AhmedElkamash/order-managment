# نشر التطبيق على Vercel

## خطوات النشر

### 1. تثبيت Vercel CLI (اختياري)
```bash
npm install -g vercel
```

### 2. النشر عبر Vercel CLI
```bash
cd order-management-system
vercel
```

### 3. النشر عبر GitHub (مُوصى به)

1. **ادفع الكود إلى GitHub:**
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin YOUR_GITHUB_REPO_URL
git push -u origin main
```

2. **في Vercel Dashboard:**
   - اذهب إلى [vercel.com](https://vercel.com)
   - اضغط "New Project"
   - اختر المستودع من GitHub
   - Vercel سيكتشف الإعدادات تلقائياً

### 4. متغيرات البيئة (اختياري)

في Vercel Dashboard → Settings → Environment Variables:
- `NODE_ENV=production`

## ملاحظات مهمة

### ⚠️ قيود Vercel Serverless:
- **الملفات المحلية**: Vercel يستخدم serverless functions، والملفات في `/tmp` مؤقتة
- **التخزين**: البيانات في JSON files قد تُفقد عند إعادة تشغيل الـ function
- **الحلول المقترحة**:
  - استخدام Vercel KV (Key-Value store)
  - استخدام قاعدة بيانات خارجية (MongoDB, PostgreSQL)
  - استخدام Vercel Blob Storage

### 🔧 للتطوير المحلي:
```bash
npm start          # React dev server
node server.js     # Backend server
```

### 🌐 للاختبار على Vercel:
- بعد النشر، ستحصل على URL مثل: `https://your-app.vercel.app`
- التطبيق سيعمل في المتصفح
- **ملاحظة**: Electron لن يعمل على Vercel (لأنه desktop app)

## البناء المحلي للاختبار

```bash
npm run build
npm run vercel-build
```

## استكشاف الأخطاء

### المشكلة: API لا يعمل
- تأكد من أن `/api/*` routes تعمل
- تحقق من Vercel Function Logs

### المشكلة: البيانات لا تُحفظ
- استخدم قاعدة بيانات خارجية
- أو استخدم Vercel KV

### المشكلة: Build فشل
- تأكد من تثبيت جميع dependencies
- تحقق من `package.json` scripts

## البدائل للنشر

1. **Vercel** - للويب فقط (لا Electron)
2. **Netlify** - مشابه لـ Vercel
3. **Render** - يدعم full-stack apps
4. **Railway** - يدعم Node.js apps
5. **Heroku** - للـ backend

## للـ Electron Desktop App

Electron يحتاج إلى بناء محلي:
```bash
npm run dist-win
```

الملف النهائي في `dist/` يمكن توزيعه مباشرة.

