<div align="center">

# StreamCipher Lab — Oqimli Shifrlar O‘quv Platformasi

**Oqimli shifrlash algoritmlarini (`Vernam OTP`, `LFSR`, `RC4`, `A5/1 GSM`, `ChaCha20`) real vaqtda sinab ko‘rish, qadamma-qadam animatsiyada kuzatish va mayda matematik hisob-kitoblarigacha o‘rganish uchun ochiq kodli interaktiv veb-platforma.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-oqimli--shifrlash.vercel.app-0284c7?style=for-the-badge&logo=vercel&logoColor=white)](https://oqimli-shifrlash.vercel.app/)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981?style=for-the-badge)](./LICENSE)
[![React 19](https://img.shields.io/badge/React-19-149eca?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-06b6d4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

**Jonli sayt:** https://oqimli-shifrlash.vercel.app/ · **To‘liq skrinshotlar sharhi:** [`images/RASMLAR_QOLLANMASI.md`](./images/RASMLAR_QOLLANMASI.md)

</div>

---

## Loyiha haqida

**StreamCipher Lab** — *“Kriptografiya usullari”* fani doirasida yaratilgan zamonaviy ta’limiy loyiha. Ko‘pgina shifrlash dasturlari faqat kirish va chiqish natijasini ko‘rsatsa, ushbu platforma talaba va tadqiqotchilarga har bir bayt **ASCII (10-lik) → 2-lik → 16-lik** ko‘rinishiga qanday o‘tishini, kalit oqimi har bir taktda qanday ishlab chiqilishini va **XOR ($\oplus$)** amali nega ham shifrlab, ham asl matnni 100% qayta ochishini vizual ko‘rsatib beradi.

![StreamCipher Lab — Kirish bosh ekrani](./images/01-kirish-bosh-ekran.png)

---

## Asosiy imkoniyatlar (5 ta sahifa)

1. **Kirish sahifasi:** Jonli `ChaCha20` misoli (foydalanuvchi o‘z ismini yozishi bilan bitlar va Hex shifrmatn darhol hisoblanadi), oqimli shifrning 3 ta asosiy qoidasi hamda bo‘limlar xaritasi.
2. **Shifrlash va Deshifrlash:** 5 ta algoritmdan birini tanlash, maxfiy kalit, LFSR registr kengligi/taps, RC4 S-blok hajmi (`N=8, 16, 256`), A5/1 kadr raqami (`Frame`), ChaCha20 `Nonce`/`Counter` parametrlarini sozlash hamda natijani **Hex kod**, **Matn** va **0/1 bitlar** shaklida ko‘rish.
3. **Qadamma-qadam Vizualizator:** Ijro paneli (`Ijro etish`, oldinga/oldingi qadam, slayder, `0.5x–4x` tezlik), har bir algoritmning ichki mexanizmi, iteratsiyalar soni hisobi va **Bitma-bit XOR Mikroskopi**.
4. **Algoritmlar va To‘liq Matematik Hisob-kitob:** Hayotiy o‘xshatishlar, kuchli va zaif tomonlar hamda istalgan so‘z bo‘yicha jadval ko‘rinishidagi mayda hisob-kitoblar (`ASCII → 2-lik → 16-lik`, RC4 `KSA/PRGA`, LFSR taktlari, A5/1 Majority, ChaCha20 ARX).
5. **Xavfsizlik va Hujumlar Labi:** Kalitni ikki marta ishlatish (**Two-Time Pad**, $C_1 \oplus C_2 = P_1 \oplus P_2$) va **Bit-Flipping** hujumlarining interaktiv tajribalari hamda 5 ta shifrning qiyosiy jadvali.

---

## Sahifalar va Vizualizatorlardan lavhalar

### Shifrlash va Deshifrlash tekshiruvi
Foydalanuvchi matnni shifrlagach, bir tugma bilan shifrmatnni **Deshifrlash** rejimiga o‘tkazib, asl matn (`Abduxoliq`) 100% tiklanishini tekshirishi mumkin:

| Shifrlash (`ChaCha20`, Hex natija) | Deshifrlash (asl matn tiklanishi) |
| :---: | :---: |
| ![Shifrlash natijasi](./images/05-shifrlash-natija-hex.png) | ![Deshifrlash tekshiruvi](./images/06-deshifrlash-tekshiruvi.png) |

---

### 5 ta Algoritm Vizualizatsiyasi va XOR Mikroskopi

- **Vernam (OTP) va Sanoq sistemalari:** Har bir belgi uchun `ASCII (10-lik) → 2-lik (4-bit guruhlar) → 16-lik` o‘tishlari tushuntiriladi.
- **LFSR (Siljish registri):** Tanlangan `Taps` kataklari XOR bo‘lib yangi bit kiritilishi va registr siljishi animatsiyada ko‘rsatiladi.
- **RC4 (`KSA` va `PRGA`):** `N=8`, `N=16` yoki `N=256` o‘lchamli S-blokda `j` indeksini topish formulasi, elementlar almashuvi va 8-bitli kalit bayti qanday yig‘ilishi ko‘rsatiladi.
- **A5/1 GSM:** 64 takt kalit, 22 takt `Frame` va 100 takt qizdirish (`186` takt)dan so‘ng `Maj(C₁, C₂, C₃)` qoidasi bo‘yicha `R1`, `R2`, `R3` registrlarining siljishi tasvirlanadi.
- **ChaCha20:** `4×4` 32-bitli holat matritsasi va `QuarterRound` (`Addition ⊞`, `Rotate <<<`, `XOR ⊕`) qadamlari ko‘rsatiladi.

| Vernam va sanoq sistemalari | LFSR teskari aloqa XOR |
| :---: | :---: |
| ![Vernam va sanoq sistemalari](./images/07-vizualizatsiya-vernam-sanoq-sistemasi.png) | ![LFSR formulasi](./images/09-vizualizatsiya-lfsr-xor-formula.png) |

| RC4 KSA bosqichi (`j` formulasi) | RC4 PRGA (`8-bit` kalit yig‘ilishi) |
| :---: | :---: |
| ![RC4 KSA](./images/11-vizualizatsiya-rc4-ksa-formula.png) | ![RC4 PRGA](./images/14-vizualizatsiya-rc4-prga-8bit-yigish.png) |

| A5/1 GSM (`Majority` qarori) | ChaCha20 (`4×4` matritsa va ARX) |
| :---: | :---: |
| ![A5/1 Majority](./images/15-vizualizatsiya-a51-majority-mantiq.png) | ![ChaCha20 ARX](./images/17-vizualizatsiya-chacha20-matritsa-arx.png) |

![Bitma-bit XOR Mikroskopi va Deshifrlash isboti](./images/19-vizualizatsiya-xor-deshifrlash-isboti.png)

---

### Matematik Hisob-kitoblar, Xavfsizlik Labi va Mobil Ko‘rinish

| To‘liq matematik hisob-kitob (`RC4 KSA`) | Xavfsizlik labi (`Two-Time Pad` va `Bit-Flipping`) |
| :---: | :---: |
| ![To‘liq hisob-kitob](./images/22-algoritmlar-rc4-hisob-jadvali-ksa.png) | ![Xavfsizlik hujumlari](./images/24-xavfsizlik-hujumlar-labi.png) |

<p align="center">
  <img src="./images/25-xavfsizlik-qiyosiy-jadval.png" alt="5 ta oqimli shifrning qiyosiy jadvali" width="68%" />
  &nbsp;
  <img src="./images/26-mobil-telefon-korinishi.png" alt="Mobil telefon ko‘rinishi" width="26%" />
</p>

> Barcha **26 ta skrinshot** va har birining batafsil izohi bilan [`images/RASMLAR_QOLLANMASI.md`](./images/RASMLAR_QOLLANMASI.md) faylida tanishishingiz mumkin.

---

## Loyiha tuzilishi

```text
gcd_maruza/
├── images/                     # 26 ta tartibli skrinshot va RASMLAR_QOLLANMASI.md
├── public/                     # Favicon va statik resurslar
├── src/
│   ├── crypto/
│   │   ├── types.ts            # Algoritmlar va qadam trace turlari
│   │   ├── ciphers.ts          # Vernam, LFSR, RC4, A5/1 GSM va ChaCha20 dvigateli
│   │   └── theory.ts           # O‘quv matnlari, hayotiy misollar va taqqoslash jadvali
│   ├── components/
│   │   ├── Navbar.tsx                  # 5 sahifali navigatsiya paneli
│   │   ├── AlgorithmVisualizers.tsx    # 5 ta algoritm vizualizatori va ijro paneli
│   │   ├── AlgorithmCalculations.tsx   # Mayda detallargacha to‘liq hisob jadvallari
│   │   └── XorMicroscope.tsx           # 8-bitli XOR mikroskopi va (P⊕K)⊕K=P isboti
│   ├── pages/
│   │   ├── HomePage.tsx        # 1-sahifa: Kirish, jonli misol va loyiha pasporti
│   │   ├── CipherPage.tsx      # 2-sahifa: Shifrlash va Deshifrlash ish maydoni
│   │   ├── VisualizerPage.tsx  # 3-sahifa: Qadamma-qadam vizualizatsiya
│   │   ├── AlgorithmsPage.tsx  # 4-sahifa: Nazariya va to‘liq hisob-kitob darsligi
│   │   └── SecurityPage.tsx    # 5-sahifa: Hujumlar labi va qiyosiy jadval
│   ├── App.tsx                 # Asosiy holat va sahifalar boshqaruvi
│   ├── index.css               # Tailwind CSS v4 va shriftlar sozlamasi
│   └── main.tsx                # Kirish nuqtasi
├── LICENSE                     # MIT ochiq litsenziyasi
├── package.json                # Bog‘liqliklar va skriptlar
└── vite.config.ts              # Vite + Tailwind konfiguratsiyasi
```

---

## Mahalliy kompyuterda ishga tushirish

**Talablar:** Node.js `18+` va `npm`

```bash
# 1. Repozitoriyni klonlash
git clone https://github.com/AbduxoliqUzoqov/oqimli-shifrlash-cgm-loyiha-ishi.git
cd oqimli-shifrlash-cgm-loyiha-ishi

# 2. Kutubxonalarni o‘rnatish
npm install

# 3. Ishlab chiqish serverini (Dev) ishga tushirish
npm run dev

# 4. Production build va kod tekshiruvi (lint)
npm run build
npm run lint
```

---

## Mualliflar va Loyiha Ma’lumoti

- **Fan:** Kriptografiya usullari fanidan loyiha ishi
- **Guruh:** `714-24 Ax` (Toshkent · 2026)
- **Mualliflar:** **Abduxoliq Uzoqov**, **Meyliyev Shohruh**, **Bosimov Ozodbek**

---

## Litsenziya

Ushbu loyiha **MIT License** shartlari asosida ochiq kodli ([`LICENSE`](./LICENSE)) qilib tarqatiladi — uni ta’lim, ilmiy tadqiqot va boshqa loyihalarda erkin o‘rganish, nusxalash, o‘zgartirish va ulashish mumkin.
