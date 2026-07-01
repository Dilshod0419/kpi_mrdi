# MRDI — KPI Baholash Tizimi

**Kamoliddin Behzod nomidagi Milliy rassomlik va dizayn instituti**  
Raqamli ta'lim texnologiyalari markazi

---

## 1. Talab qilinadigan dasturlar

| Dastur | Versiya | Yuklab olish |
|--------|---------|--------------|
| Node.js | 18+ (LTS) | https://nodejs.org |
| Git (ixtiyoriy) | — | https://git-scm.com |

> Node.js o'rnatilganda **npm** ham avtomatik o'rnatiladi.

---

## 2. O'rnatish

### 2.1 Papkani oching

Source code papkasini istalgan joyga ko'chiring, masalan:
```
C:\kpi-system\
```

### 2.2 Backend o'rnatish

**CMD** oching va quyidagilarni kiriting:

```cmd
cd C:\kpi-system\backend
npm install
```

### 2.3 Frontend o'rnatish

```cmd
cd C:\kpi-system\frontend
npm install
```

---

## 3. Ishga tushirish

### Terminal 1 — Backend

```cmd
cd C:\kpi-system\backend
node server.js
```

Muvaffaqiyatli bo'lsa:
```
Server http://localhost:5000 da ishlamoqda
✅ DB (sqlite) tayyor
```

### Terminal 2 — Frontend

```cmd
cd C:\kpi-system\frontend
npm run dev
```

Muvaffaqiyatli bo'lsa:
```
VITE ready in ...ms
➜ Local: http://localhost:3000/
```

### Brauzerda oching

```
http://localhost:3000
```

---

## 4. Birinchi kirish

| Login | Parol | Rol |
|-------|-------|-----|
| admin | admin123 | Administrator |

> **Muhim:** Birinchi kirishdan so'ng admin parolini o'zgartiring!  
> Sozlamalar → Parolni o'zgartirish

---

## 5. Demo ma'lumotlar kiritish (ixtiyoriy)

Agar tizimni yangi boshlayotgan bo'lsangiz, demo xodimlar va KPI ma'lumotlarini kiritish uchun:

```cmd
cd C:\kpi-system\backend
node seed.js
```

> ⚠️ Bu buyruq mavjud barcha ma'lumotlarni o'chirib, yangisini kiritadi!

---

## 6. Tizimdan foydalanish

### Admin uchun

#### Xodim qo'shish
1. **Xodimlar** sahifasiga o'ting
2. **"Xodim qo'shish"** tugmasini bosing
3. Ma'lumotlarni to'ldiring → Saqlash

#### Xodim uchun login yaratish
1. **Xodimlar** sahifasida xodim kartochkasiga sichqonchani olib boring
2. 🔑 (kalit) tugmasini bosing
3. Login va parol kiriting → **Yaratish**
4. Login/parolni xodimga bering

#### KPI kiritish
1. **KPI Kiritish** sahifasiga o'ting
2. Xodim va davrni tanlang
3. 6 ta yo'nalish bo'yicha balllarni kiriting
4. **Saqlash**

#### Hisobot olish
1. **Hisobot** sahifasiga o'ting
2. Davrni tanlang
3. **📥 Excel** — Excel faylini yuklab oling
4. **🖨️ Chop etish** — Chop etish

---

### Xodim uchun

1. Brauzerda `http://localhost:3000` ni oching
2. Admin bergan login va parol bilan kiring
3. O'z KPI natijalarini ko'ring
4. **Sozlamalar** da parolni o'zgartiring

---

## 7. KPI Baholash tizimi

### Yo'nalishlar va og'irliklar

| # | Yo'nalish | Og'irlik | Maks ball |
|---|-----------|---------|-----------|
| 1 | Tizimlar barqarorligi | 25% | 25 |
| 2 | Raqamlashtirish darajasi | 20% | 20 |
| 3 | Foydalanuvchilar bilan ishlash | 15% | 15 |
| 4 | Innovatsion faoliyat | 15% | 15 |
| 5 | Axborot xavfsizligi | 15% | 15 |
| 6 | Intizom va rivojlanish | 10% | 10 |
| | **Jami** | **100%** | **100** |

### Baho shkalasi

| Baho | Ball | Tavsif |
|------|------|--------|
| A+ | 90 – 100 | Mukammal |
| A | 75 – 89 | Yuqori |
| B | 60 – 74 | Qoniqarli |
| C | 60 dan past | Past |

---

## 8. Fayl strukturasi

```
kpi-system/
├── backend/
│   ├── server.js       ← Asosiy server
│   ├── db.js           ← Ma'lumotlar bazasi
│   ├── seed.js         ← Demo ma'lumotlar
│   ├── kpi.db          ← SQLite bazasi (avtomatik yaratiladi)
│   ├── .env            ← Sozlamalar
│   └── package.json
│
├── frontend/
│   ├── src/            ← Manba kodlar
│   ├── public/
│   │   └── mrdi-logo.png  ← Logo
│   ├── dist/           ← Build (production)
│   └── package.json
│
└── README.md
```

---

## 9. Production (server) uchun

Frontend ni build qiling:
```cmd
cd C:\kpi-system\frontend
npm run build
```

`frontend/dist/` papkasidagi fayllarni **nginx** yoki **Apache** web-server orqali serve qiling.

Backend uchun **PM2** ishlatish tavsiya etiladi:
```cmd
npm install -g pm2
cd C:\kpi-system\backend
pm2 start server.js --name kpi-backend
pm2 save
```

---

## 10. Muammolar va yechimlar

| Muammo | Yechim |
|--------|--------|
| `npm` topilmadi | Node.js ni qayta o'rnating, PATH ni tekshiring |
| PowerShell da npm ishlamaydi | CMD ishlatish yoki `Set-ExecutionPolicy RemoteSigned` |
| Port 5000 band | `.env` da `PORT=5001` qiling |
| Port 3000 band | `vite.config.js` da `port: 3001` qiling |
| Login ishlamaydi | Backend (5000) ishlamoqdami tekshiring |
| Ma'lumotlar yo'qoldi | `kpi.db` faylini o'chirmang! |

---

## 11. Texnik ma'lumotlar

- **Backend:** Node.js + Express.js
- **Frontend:** React 18 + Vite + Tailwind CSS
- **Ma'lumotlar bazasi:** SQLite (fayl: `backend/kpi.db`)
- **Autentifikatsiya:** JWT (8 soat)
- **Default port:** Backend 5000, Frontend 3000

---

*MRDI Raqamli ta'lim texnologiyalari markazi · 2025*
