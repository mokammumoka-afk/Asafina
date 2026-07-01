# 🚢 مطعم السفينة — دليل النشر الكامل

تطبيق متكامل (Full-Stack) لإدارة مطعم السفينة في طرابلس، مع تطبيق عميل، لوحة تحكم احترافية، تسجيل دخول عبر **Supabase + Google OAuth**، ودفع إلكتروني حقيقي عبر بوابة **DPAY** الليبية.

---

## 🗂️ هيكل المشروع

```
alsafina/
├── client/          → React.js + TypeScript (تطبيق المستخدم + لوحة التحكم)
├── server/          → Node.js + Express + Socket.io (الـ Backend)
├── shared/          → TypeScript Types المشتركة
├── supabase/        → سكريبت إعداد Supabase Auth
└── package.json     → Monorepo root
```

---

## ⚙️ التقنيات المستخدمة

| الطبقة | التقنية |
|--------|---------|
| Frontend | React 18 + TypeScript + React Router v6 |
| Auth | **Supabase Auth** (Google OAuth فقط) |
| Database | MongoDB (بيانات التطبيق: مستخدمون، منيو، طلبات) |
| Backend | Node.js + Express + TypeScript |
| Real-time | Socket.io |
| الدفع الإلكتروني | **DPAY** (بوابة الدفع الليبية الموحدة) |
| Deployment | Vercel (Frontend) + Render (Backend) |

> **ملاحظة مهمة**: Supabase تُستخدم **فقط لخدمة تسجيل الدخول عبر Google** (إصدار وإدارة JWT Tokens). جميع بيانات التطبيق (الطلبات، المنيو، المستخدمون، النقاط) تبقى في MongoDB كما هو مخطط أصلاً. الخادم (Backend) يتحقق من صحة الـ Token الصادر من Supabase ثم يربط المستخدم بسجله في MongoDB تلقائياً.

---

## ⚙️ الإعداد المحلي (Local Setup)

### الخطوة 1: استنساخ المشروع
```bash
git clone https://github.com/your-username/alsafina.git
cd alsafina
```

### الخطوة 2: إعداد Supabase (تسجيل الدخول فقط)

1. اذهب إلى [supabase.com](https://supabase.com) وأنشئ مشروعاً جديداً
2. من **Authentication → Providers → Google**:
   - فعّل **Enable Sign in with Google**
   - أنشئ OAuth Client من [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
     - Application type: **Web application**
     - Authorized redirect URI: `https://<PROJECT_REF>.supabase.co/auth/v1/callback`
   - انسخ **Client ID** و **Client Secret** إلى إعدادات Google في Supabase
3. من **Authentication → URL Configuration**:
   - Site URL: `http://localhost:3000` (للتطوير) أو رابط Vercel بعد النشر
   - Redirect URLs: أضف `http://localhost:3000/auth/callback` و رابط الإنتاج المماثل
4. من **Project Settings → API**، احتفظ بـ:
   - `Project URL`
   - `anon public key` (للـ Frontend)
   - `service_role key` (للـ Backend فقط — **سري جداً، لا تشاركه**)

📄 راجع `supabase/setup.sql` لمزيد من التفاصيل والخطوات الاختيارية.

### الخطوة 3: إعداد MongoDB
1. اذهب إلى [MongoDB Atlas](https://www.mongodb.com/atlas)
2. أنشئ cluster مجاني (M0)
3. أنشئ database user مع كلمة مرور
4. اسمح بالوصول من أي IP: `0.0.0.0/0`
5. احتفظ بـ Connection String

### الخطوة 4: إعداد DPAY (بوابة الدفع)

1. تواصل مع فريق **DPAY** (DITS) لإنشاء حساب تاجر (Merchant Account)
2. من لوحة تحكم DPAY:
   - **API Tokens** → أنشئ Token جديداً، احتفظ به فوراً (لن يظهر مرة أخرى)
   - **Pay Methods** → فعّل البوابات التي تريدها (Edfali, Sadad, MasrefyPay, YousrPay, SaharaPay, MobiCash, Moamalat) وأدخل بيانات كل بنك (userId, pin, providerId)
   - **Webhooks** → أضف نقطة استقبال (Endpoint):
     - URL: `https://your-backend-url.onrender.com/api/payment/webhook`
     - فعّل حدث `payment.paid` على الأقل (يُفضّل أيضاً `payment.failed`, `payment.expired`)
     - احتفظ بـ **Signing Secret** الخاص بهذا الـ Endpoint
3. **لخدمات OnePay عبر المصارف (Masarat)**: تأكد من تزويد Masarat بعنوان IP السيرفر الخاص بك للسماح (Whitelisting): `102.213.182.117` (هذا هو IP الموثّق لدى DPAY — تحقق من توثيقهم في حال تغيّر)

### الخطوة 5: إعداد متغيرات البيئة

**Backend** — انسخ `server/.env.example` إلى `server/.env`:
```env
PORT=5000
NODE_ENV=development

MONGODB_URI=mongodb+srv://USER:PASS@cluster.mongodb.net/alsafina
JWT_SECRET=your-random-secret-here

SUPABASE_URL=https://xxxxxxxxxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

DPAY_API_TOKEN=your-dpay-api-token
DPAY_BASE_URL=https://dpay.ly/api
DPAY_WEBHOOK_SECRET=your-dpay-webhook-signing-secret

CLIENT_URL=http://localhost:3000
```

**Frontend** — انسخ `client/.env.example` إلى `client/.env`:
```env
REACT_APP_SUPABASE_URL=https://xxxxxxxxxxx.supabase.co
REACT_APP_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
REACT_APP_API_URL=http://localhost:5000
```

### الخطوة 6: تثبيت الـ Dependencies
```bash
cd server && npm install
cd ../client && npm install
```

### الخطوة 7: تعبئة قاعدة البيانات بالبيانات الأولية
```bash
cd server
npm run seed
```

### الخطوة 8: تشغيل التطبيق محلياً
```bash
# Terminal 1 — Backend
cd server && npm run dev

# Terminal 2 — Frontend
cd client && npm start
```

التطبيق يعمل الآن على:
- **تطبيق العميل**: http://localhost:3000
- **لوحة التحكم**: http://localhost:3000/admin
- **API**: http://localhost:5000

> ⚠️ **ملاحظة عن الدفع محلياً**: بوابة DPAY ترفض الـ Webhooks الموجهة لـ `localhost`. لاختبار تدفّق الدفع كاملاً محلياً، استخدم نفقاً (tunnel) مثل **ngrok** أو **Cloudflare Tunnel** ووجّه الـ Webhook في لوحة DPAY إلى الرابط المؤقت، أو استخدم وضع **Sandbox** الموثّق أدناه.

---

## 🌐 النشر على الإنتاج (Vercel + Render)

### نشر الـ Backend على Render

1. اذهب إلى [render.com](https://render.com) → **New** → **Web Service**
2. اربط بـ GitHub repository، واضبط:
   - **Root Directory**: `server`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
3. أضف **Environment Variables** (كل متغيرات `server/.env` أعلاه)، واجعل `CLIENT_URL` يشير لرابط Vercel النهائي
4. اضغط **Deploy** واحتفظ بالرابط، مثل: `https://alsafina-api.onrender.com`
5. **مهم**: حدّث رابط الـ Webhook في لوحة DPAY إلى:
   `https://alsafina-api.onrender.com/api/payment/webhook`

### نشر الـ Frontend على Vercel

1. اذهب إلى [vercel.com](https://vercel.com) → **Add New** → **Project**
2. اختر GitHub repository، واضبط:
   - **Root Directory**: `client`
   - **Framework Preset**: Create React App
3. أضف **Environment Variables**:
   - `REACT_APP_API_URL` = رابط Render
   - `REACT_APP_SUPABASE_URL`
   - `REACT_APP_SUPABASE_ANON_KEY`
4. اضغط **Deploy**

### تحديث إعدادات Supabase بعد النشر
1. **Authentication → URL Configuration**:
   - Site URL → رابط Vercel النهائي
   - Redirect URLs → أضف `https://your-app.vercel.app/auth/callback`
2. **Google Cloud Console** → أضف رابط الإنتاج في Authorized JavaScript origins/redirect URIs إذا لزم

---

## 👤 إنشاء أول Super Admin

بعد تسجيل الدخول لأول مرة بحساب Google، عدّل دور المستخدم مباشرة في MongoDB:

```javascript
// في MongoDB Compass أو Atlas Shell
db.users.updateOne(
  { email: "your-email@gmail.com" },
  { $set: { role: "super_admin" } }
)
```

---

## 💳 تدفّق الدفع الإلكتروني (DPAY)

```
العميل يضيف للسلة → يحدد نوع الطلب (توصيل/داخلي/استلام)
        ↓
POST /api/orders  → إنشاء طلب بحالة "pending_payment" / "unpaid"
        ↓
صفحة الدفع /payment/:orderId → العميل يختار طريقة الدفع:
  • أدفالي / سداد (محافظ)     → إدخال رقم الهاتف (+سنة الميلاد لسداد) → OTP
  • مصرف الجمهورية/التجاري/الصحراء → إدخال رقم البطاقة → OTP
  • موبي كاش                  → إدخال رقم البطاقة → OTP
  • معاملات (Visa/MasterCard) → تحويل لصفحة LightBox المُستضافة لدى DPAY
        ↓
POST /api/payment/session  → فتح جلسة دفع لدى DPAY
        ↓
POST /api/payment/verify   → التحقق من OTP وتأكيد الدفع (لكل الطرق عدا معاملات)
        ↓ (أو عبر Webhook لمعاملات)
POST /api/payment/webhook  → DPAY يرسل تأكيداً موقّعاً (HMAC) عند نجاح/فشل الدفع
        ↓
تحديث حالة الطلب → "paid" + إضافة نقاط الولاء + إشعار فوري للوحة التحكم عبر Socket.io
```

### طرق الدفع المدعومة

| البوابة | النوع | الحقول المطلوبة | OTP |
|---------|------|-------------------|-----|
| Edfali | محفظة | رقم الهاتف | 4 أرقام |
| Sadad (المدار) | محفظة | رقم الهاتف + سنة الميلاد | 6 أرقام |
| MasrefyPay (الجمهورية) | بطاقة بنكية | رقم البطاقة (7 أو 9 أرقام) | 6 أرقام |
| YousrPay (التجاري الوطني) | بطاقة بنكية | رقم البطاقة (7 أو 9 أرقام) | 6 أرقام |
| SaharaPay (الصحراء) | بطاقة بنكية | رقم البطاقة (7 أو 9 أرقام) | 6 أرقام |
| MobiCash | بطاقة | رقم البطاقة | 6 أرقام |
| Moamalat | Visa/MasterCard | — (LightBox مُستضاف) | داخل الواجهة المُستضافة |

> أرقام البطاقات: 7 أرقام لنفس البنك، أو 9 أرقام (بادئة بنكية مكوّنة من رقمين + 7 أرقام) للدفع عبر **OnePay** بين البنوك.

### بيانات اختبار Sandbox (من توثيق DPAY)

| البوابة | بطاقة/رقم الاختبار | OTP |
|---------|---------------------|-----|
| MasrefyPay (نفس البنك) | 1234567 | 111111 |
| MasrefyPay (OnePay) | 111234567 | 111111 |
| YousrPay (نفس البنك) | 1234567 | 111111 |
| YousrPay (OnePay) | 331234567 | 111111 |
| SaharaPay (نفس البنك) | 1234567 | 111111 |
| SaharaPay (OnePay) | 661234567 | 111111 |
| MobiCash | 7279627 | 111111 |
| Moamalat | 6395043835180860 (انتهاء 01/27) | 111111 |

### التحقق من توقيع الـ Webhook
الخادم يتحقق تلقائياً من توقيع HMAC-SHA256 المُرسَل في رأس `X-DPAY-Signature`، ويرفض أي طلب أقدم من 5 دقائق لمنع هجمات إعادة الإرسال (Replay Attacks). راجع `server/src/routes/payment.ts` لتفاصيل التنفيذ.

---

## 🔑 نظام الصلاحيات

| الدور | الوصف | الصلاحيات |
|-------|--------|-----------|
| `super_admin` | المدير الرئيسي | كل شيء (مستخدمون، طلبات، منيو، نقاط، إعدادات) |
| `admin` | مشرف | الطلبات + إدارة المنيو |
| `staff` | موظف (موصل) | رؤية الطلبات وتحديث حالتها فقط |
| `customer` | عميل | تطبيق الطلب فقط |

---

## 📡 Socket.io Events

| الحدث | الاتجاه | الوصف |
|-------|---------|-------|
| `new_order` | Server → Admin Room | طلب جديد مدفوع |
| `order_updated` | Server → Admin Room | تحديث حالة طلب |
| `order_status` | Server → User Room | تحديث حالة لمستخدم معيّن |
| `payment_confirmed` | Server → User Room | تأكيد دفع ناجح |
| `payment_failed` | Server → User Room | فشل الدفع |

---

## 🛣️ ملخص API Endpoints

### Auth
| Method | Endpoint | الوصف |
|--------|----------|-------|
| POST | `/api/auth/sync` | مزامنة مستخدم Supabase مع MongoDB بعد الدخول |
| GET | `/api/auth/me` | بيانات المستخدم الحالي |

### Menu
| Method | Endpoint | الوصف |
|--------|----------|-------|
| GET | `/api/menu/categories` | كل التصنيفات |
| GET | `/api/menu/items` | كل الأصناف (مع فلاتر) |
| POST/PUT/DELETE | `/api/menu/items/:id` | إدارة الأصناف (admin+) |

### Orders
| Method | Endpoint | الوصف |
|--------|----------|-------|
| POST | `/api/orders` | إنشاء طلب (حالة أولية: بانتظار الدفع) |
| GET | `/api/orders` | طلبات المستخدم الحالي |
| GET | `/api/orders/all` | كل الطلبات (staff+) |
| PATCH | `/api/orders/:id/status` | تحديث حالة طلب (staff+) |
| GET | `/api/orders/stats` | إحصائيات (admin+) |

### Payment (DPAY)
| Method | Endpoint | الوصف |
|--------|----------|-------|
| GET | `/api/payment/methods` | طرق الدفع المتاحة |
| POST | `/api/payment/session` | فتح جلسة دفع لطلب معيّن |
| POST | `/api/payment/verify` | التحقق من OTP وتأكيد الدفع |
| GET | `/api/payment/moamalat/:sessionId` | رابط صفحة LightBox |
| POST | `/api/payment/webhook` | استقبال تأكيد الدفع من DPAY (عام، بدون مصادقة مستخدم) |

### Users
| Method | Endpoint | الوصف |
|--------|----------|-------|
| GET | `/api/users` | كل المستخدمين (super_admin) |
| PATCH | `/api/users/:id/role` | تغيير الصلاحية (super_admin) |
| PATCH | `/api/users/:id/points` | تعديل النقاط يدوياً (super_admin) |
| GET/PUT | `/api/users/loyalty` | إعدادات نظام النقاط |

---

## 📞 معلومات التواصل

- **المطعم**: السفينة (Alsafina)
- **الموقع**: طرابلس، شارع عمر المختار
- **هاتف**: 091-22222444 | 092-55666776
- **بوابة الدفع**: DPAY by DITS — [dpay.ly](https://dpay.ly)
