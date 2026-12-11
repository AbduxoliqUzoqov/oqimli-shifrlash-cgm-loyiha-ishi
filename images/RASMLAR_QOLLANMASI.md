# StreamCipher Lab — Loyiha Skrinshotlari va Batafsil Sharh

**Jonli sayt manzili:** https://oqimli-shifrlash.vercel.app/  
**GitHub repozitoriy:** https://github.com/AbduxoliqUzoqov/oqimli-shifrlash-cgm-loyiha-ishi  
**Fan:** Kriptografiya usullari fanidan loyiha ishi  
**Guruh:** 714-24 Ax guruh (Toshkent · 2026)  
**Mualliflar:** Abduxoliq Uzoqov, Meyliyev Shohruh, Bosimov Ozodbek  

Ushbu hujjatda `https://oqimli-shifrlash.vercel.app/` veb-ilovasining barcha asosiy sahifalari, shifrlash/deshifrlash jarayonlari, 5 ta oqimli shifr algoritmining qadamma-qadam vizualizatsiyasi, matematik hisob-kitoblari, xavfsizlik tajribalari hamda mobil ko‘rinishiga oid **26 ta tartibli skrinshot** va har birida nimalar aks etgani tushuntirilgan.

---

## Mundarija
1. [1-sahifa: Kirish (01–03)](#1-sahifa-kirish-0103)
2. [2-sahifa: Shifrlash va Deshifrlash (04–06)](#2-sahifa-shifrlash-va-deshifrlash-0406)
3. [3-sahifa: Qadamma-qadam Vizualizatsiya (07–19)](#3-sahifa-qadamma-qadam-vizualizatsiya-0719)
4. [4-sahifa: Algoritmlar va To‘liq Hisob-kitob (20–23)](#4-sahifa-algoritmlar-va-toliq-hisob-kitob-2023)
5. [5-sahifa: Xavfsizlik va Hujumlar Labi (24–25)](#5-sahifa-xavfsizlik-va-hujumlar-labi-2425)
6. [Mobil (Telefon) Moslashuvchanligi (26)](#mobil-telefon-moslashuvchanligi-26)

---

## 1-sahifa: Kirish (01–03)shaxsiy moliyani rejalashtirish.

### 01. Bosh ekran va `Abduxoliq` jonli misoli
**Fayl:** `01-kirish-bosh-ekran.png`

![01 — Kirish bosh ekrani](./01-kirish-bosh-ekran.png)

- Yuqori navigatsiya panelida **StreamCipher Lab** logotipi, 5 ta tartibli sahifa (`1 Kirish`, `2 Shifrlash`, `3 Vizualizatsiya`, `4 Algoritmlar`, `5 Xavfsizlik`) hamda o‘ng tomonda joriy faol algoritm indikatori (`Faol: ChaCha20`) ko‘rsatilgan.
- Chap tomonda platforma sarlavhasi (**"Matn qanday qilib bitma-bit shifrlanadi va qayta ochiladi?"**), oqimli shifrlar haqida qisqacha izoh hamda **`Amaliyotni boshlash →`** va **`Algoritmlarni o‘rganish`** tugmalari joylashgan.
- O‘ng tomonda **Jonli misol (`ChaCha20`)** kartochkasi mavjud: foydalanuvchi o‘z ismini (masalan, **`Abduxoliq`**) yozishi bilan har bir harf ostida uning shifrlangan Hex bayti (`A → 10`, `b → FB`, `d → D0`, ..., `q → 39`), 1-harf (`A`) bitlari (`01000001`), kalit oqimi (`K₀ = 01010001`), jami Hex shifrmatn (`10 FB D0 5C A6 AF 5E 49...`) va qayta deshifrlanganda `"Abduxoliq"` chiqishi real vaqtda ko‘rsatiladi.

---

### 02. Oqimli shifrning 3 ta oddiy qoidasi
**Fayl:** `02-kirish-3-ta-qoida.png`

![02 — Oqimli shifrning 3 ta oddiy qoidasi](./02-kirish-3-ta-qoida.png)

- O‘quvchi kirishdayoq mohiyatni anglab olishi uchun jarayon 3 ta raqamlangan bosqichda soddalashtirib berilgan:
  1. **Matn → 0 va 1 bitlarga aylanadi** (masalan, `'A' = 65 = 01000001₂`).
  2. **Algoritm uzun kalit oqimi yasaydi** (tanlangan algoritm maxfiy kalitdan uzluksiz psevdo-tasodifiy oqim hosil qiladi).
  3. **XOR (⊕) shifrlaydi va qaytaradi** (qabul qiluvchi xuddi shu kalit oqimini yana XOR qilib asl matnni 100% tiklaydi).
- Pastki ko‘k blokda **blokli shifrlar (masalan, AES)** bilan farqi — ma’lumot hajmi o‘zgarmasligi va oqim bo‘ylab tezkor ishlashi tushuntirilgan.

---

### 03. Sayt bo‘limlari xaritasi va loyiha mualliflari
**Fayl:** `03-kirish-bolimlar-va-mualliflar.png`

![03 — Sayt bo‘limlari va mualliflar](./03-kirish-bolimlar-va-mualliflar.png)

- **Sayt bo‘limlari (Qayerda nima bor?)** qismida 2-sahifadan 5-sahifagacha har bir bo‘limning vazifasi kartochkalar ko‘rinishida berilgan.
- Sahifaning eng pastida loyiha pasporti joylashgan:
  - **Kriptografiya usullari fanidan loyiha ishi**
  - **714-24 Ax guruh** · **Toshkent · 2026**
  - **Mualliflar:** `Abduxoliq Uzoqov`, `Meyliyev Shohruh`, `Bosimov Ozodbek`
  - **GitHub →** tugmasi (loyihaning GitHub repozitoriysiga to‘g‘ridan-to‘g‘ri havola).

---

## 2-sahifa: Shifrlash va Deshifrlash (04–06)

### 04. Algoritm tanlash paneli va matn kiritish maydoni
**Fayl:** `04-shifrlash-algoritm-tanlash.png`

![04 — Shifrlash sahifasida algoritm tanlash](./04-shifrlash-algoritm-tanlash.png)

- **1-qadam:** 5 ta oqimli shifr algoritmidan biri tanlanadi: `Vernam (OTP)`, `LFSR`, `RC4`, `A5/1 GSM`, `ChaCha20` (rasmda **`ChaCha20 — Zamonaviy Standart`** faol).
- **2-qadam (Sozlamalar):** Shifrlash/Deshifrlash rejimi, Maxfiy Kalit (`OqimliShifr2026!`), Nonce (`nonce-uz-01`) va Blok hisoblagichi (`Counter = 1`).
- **3-qadam:** Ochiq matn kiritish maydoni va tezkor namuna tugmalari (`Abduxoliq`, `Mening ismim Abduxoliq`, `Salom, Dunyo!`).

---

### 05. Shifrlash parametrlari va Hex natija
**Fayl:** `05-shifrlash-natija-hex.png`

![05 — Shifrlash sozlamalari va Hex natija](./05-shifrlash-natija-hex.png)

- `"Abduxoliq"` matni `ChaCha20` bilan shifrlanganda hosil bo‘lgan natija **Shifrlangan natija (`Hex kod`)** oynasida ko‘rsatilgan: `10 FB D0 5C A6 AF 5E 49 39`.
- Natijani **`Hex kod`**, **`Matn`** yoki **`0 va 1 bitlar`** ko‘rinishiga o‘tkazish hamda **`Nusxa`** tugmasi bilan ko‘chirish mumkin.
- Pastda **`Shifrmatnni Deshifrlab tekshirish`** va **`Har bir qadamni vizual ko‘rish →`** tugmalari bor.

---

### 06. Deshifrlash rejimi va asl matnni qayta tiklash
**Fayl:** `06-deshifrlash-tekshiruvi.png`

![06 — Deshifrlash tekshiruvi](./06-deshifrlash-tekshiruvi.png)

- **`Shifrmatnni Deshifrlab tekshirish`** tugmasi bosilgach, rejim avtomatik **Deshifrlash** ga (to‘q sariq faol tugma), kirish maydoni esa **Hex kod** ga (`10 FB D0 5C A6 AF 5E 49 39`) o‘tadi.
- Pastki natija oynasida (`Matn` ko‘rinishida) asl ochiq matn — **`Abduxoliq`** to‘liq va bexato tiklangani ko‘rinadi.

---

## 3-sahifa: Qadamma-qadam Vizualizatsiya (07–19)

### 07. Vernam (OTP): Bayt tanlash va 10-lik → 2-lik → 16-lik o‘tkazish
**Fayl:** `07-vizualizatsiya-vernam-sanoq-sistemasi.png`

![07 — Vernam va sanoq sistemalari tahlili](./07-vizualizatsiya-vernam-sanoq-sistemasi.png)

- **1-qism**da `"Abduxoliq"` matnining barcha 9 ta bayti (`#0 A` dan `#8 q` gacha) alohida kartochka sifatida chiqadi.
- Har bir tanlangan bayt ostida 3 ustunli tushuntirish bloki ko‘rsatiladi:
  - **Ochiq matn (`A`):** ASCII `65` = `64 + 1` → 2-lik `0100 0001₂` → 4-bit guruhlar bo‘yicha 16-lik `0x41`.
  - **Kalit oqimi (`K[0]`):** `79` → `0100 1111₂` → `0x4F`.
  - **Shifrmatn natijasi:** `0100 0001 ⊕ 0100 1111 = 0000 1110₂` → `0x0E` (`14`).

---

### 08. Vernam (One-Time Pad): Kalit va matn moslashtirgich
**Fayl:** `08-vizualizatsiya-vernam-moslashtirgich.png`

![08 — Vernam kalit moslashtirgichi](./08-vizualizatsiya-vernam-moslashtirgich.png)

- **2-qism**da Vernam shifri har bir harfga kalitning mos keluvchi baytini qanday biriktirishi (`#0 A ⊕ K[0] 0x4F = 0x0E` va boshqa baytlar) qadamma-qadam ijro paneli (`Ijro etish`, `Oldingi/Keyingi`, tezlik `0.5x–4x`) bilan ko‘rsatiladi.

---

### 09. LFSR: Teskari aloqa (Taps XOR) formulasi va chiqish biti
**Fayl:** `09-vizualizatsiya-lfsr-xor-formula.png`

![09 — LFSR teskari aloqa XOR formulasi](./09-vizualizatsiya-lfsr-xor-formula.png)

- **LFSR (Siljish registri)** da `Takt #3 · Bayt #0 (3/8 bit)` (`3/72`) holati ko‘rsatilgan.
- **Iteratsiyalar soni hisobi:** `9 bayt × 8 bit = 72 takt` (har bir bayt uchun 8 bit ishlab chiqariladi).
- Formula oynasida tanlangan **Taps `[4, 5, 6, 8]`** asosida teskari aloqa hisobi aniq yozilgan: `b4(0) ⊕ b5(1) ⊕ b6(1) ⊕ b8(1) = 1` va `Chiqish biti = b8 → 1`.

---

### 10. LFSR: Siljish registri katakchalari va 8-bit kalit yig‘ilishi
**Fayl:** `10-vizualizatsiya-lfsr-registr-va-bitlar.png`

![10 — LFSR oldingi/keyingi registr va kalit bitlari](./10-vizualizatsiya-lfsr-registr-va-bitlar.png)

- **Oldingi registr holati** (`b1..b8`) va **`TAP`** belgilari hamda o‘ngga siljib chapga yangi bit kiritilgandan keyingi **Keyingi registr holati** yonma-yon tasvirlangan.
- Pastki blokda `Bayt #0` uchun hozirgacha yig‘ilgan bitlar (`1 0 1`, jami 3/8 bit) ko‘rsatilgan.

---

### 11. RC4 — KSA bosqichi: `j` indeksini topish formulasi
**Fayl:** `11-vizualizatsiya-rc4-ksa-formula.png`

![11 — RC4 KSA bosqichi va j formulasi](./11-vizualizatsiya-rc4-ksa-formula.png)

- **`KSA bosqichi`** tanlangan va `KSA #4` (`4/34`) qadami ko‘rsatilgan (`N = 16` S-blok uchun `16 KSA + 9×2 PRGA = 34` iteratsiya).
- Kalitning 16 baytli ASCII jadvalidan joriy `K[3] = 'm' (109)` ko‘k rangda ajratilgan.
- **1. KSA FORMULASI:** `j = (j_oldingi + S[i] + K[i mod L]) mod 16` → `j = (12 + 3 + 109) mod 16 = 124 mod 16` → `124 ÷ 16 = 7 (qoldiq 12)` → **`j = 12`** va `S[3] ↔ S[12]` almashishi bosqichma-bosqich tushuntirilgan.

---

### 12. RC4 — KSA bosqichi: S-blok (`S[0..15]`) permutatsiya jadvali
**Fayl:** `12-vizualizatsiya-rc4-ksa-s-blok.png`

![12 — RC4 KSA S-blok jadvali](./12-vizualizatsiya-rc4-ksa-s-blok.png)

- KSA jarayonida `S[0]` dan `S[15]` gacha bo‘lgan katakchalarning hozirgi qiymatlari hamda **`i`** (yashil: `S[3]`) va **`j`** (qizil: `S[12]`) ko‘rsatkichlarining o‘zaro joy almashuvi vizual tarzda ko‘rinadi.

---

### 13. RC4 — PRGA bosqichi: `i`, `j` va chiqish indeksi `t` formulasi
**Fayl:** `13-vizualizatsiya-rc4-prga-formula.png`

![13 — RC4 PRGA formulalari](./13-vizualizatsiya-rc4-prga-formula.png)

- **`PRGA bosqichi`** faol (`PRGA #18`, `18/34`): `i = 2`, `j = 10`, `S[2] ↔ S[10]`, `t = 13 → K = 14`.
- Chap blokda `i` va `j` ko‘rsatkichlarini yangilash, o‘ng blokda esa kalit chiqishi formulasi (`t = (S[i=2] + S[j=10]) mod 16 = (4 + 9) mod 16 = 13`, `S[t=13] = 14 (1110₂)`) ko‘rsatilgan.

---

### 14. RC4 — PRGA bosqichi: 8-bit kalit baytini yig‘ish (`0x9E`)
**Fayl:** `14-vizualizatsiya-rc4-prga-8bit-yigish.png`

![14 — RC4 PRGA 8-bit kalit yig‘ilishi](./14-vizualizatsiya-rc4-prga-8bit-yigish.png)

- `N = 16` holatida har bir PRGA qadami 4 bit bergani sababli **1 ta 8-bitli kalit bayti 2 ta PRGA qadamidan yig‘ilishi** yaqqol ko‘rsatilgan:
  - `1-qadam: S[2] = 9 → 1001₂`
  - `2-qadam: S[13] = 14 → 1110₂` → birlashganda `10011110₂ = 0x9E (158)` (`K[0] = 0x9E`).
- Pastdagi S-blok jadvalida esa `i`, `j` va `t → K` katakchalari rang bilan ajratilgan.

---

### 15. A5/1 GSM: Ko‘pchilik (Majority) mantiqiy qarori
**Fayl:** `15-vizualizatsiya-a51-majority-mantiq.png`

![15 — A5/1 Majority mantiqiy bloki](./15-vizualizatsiya-a51-majority-mantiq.png)

- Mobil aloqada (2G GSM) qo‘llangan **A5/1** algoritmining `Kadr #1337 · Takt #3 (Bayt #0, Bit 3/8)` (`3/72`) holati.
- Sinxronizatsiya bitlari (`C₁(R1[8]) = 1`, `C₂(R2[10]) = 0`, `C₃(R3[10]) = 1`) asosida **`Maj(1, 0, 1) = 1`** hisoblanib, faqat `Cᵢ = 1` bo‘lgan registrlar siljishi (`R1` va `R3`) va uch registrning chiqish bitlari XOR orqali (`1 ⊕ 0 ⊕ 0 = 1`) kalit bitini berishi ko‘rsatilgan.

---

### 16. A5/1 GSM: Uchta registr (`R1`, `R2`, `R3`) holati
**Fayl:** `16-vizualizatsiya-a51-uchta-registr.png`

![16 — A5/1 R1 R2 R3 registrlari](./16-vizualizatsiya-a51-uchta-registr.png)

- Har bir registr alohida bitlar qatori sifatida ko‘rsatilgan:
  - **`R1 (19-bit)`** — *Siljidi (`C = Maj = 1`)*
  - **`R2 (22-bit)`** — *Kutdi (`C ≠ Maj`)*
  - **`R3 (23-bit)`** — *Siljidi (`C = Maj = 1`)*

---

### 17. ChaCha20: `4×4` holat matritsasi va ARX Quarter-Round amallari
**Fayl:** `17-vizualizatsiya-chacha20-matritsa-arx.png`

![17 — ChaCha20 4x4 matritsa va ARX amallari](./17-vizualizatsiya-chacha20-matritsa-arx.png)

- Zamonaviy **`ChaCha20`** shifrining 16 ta 32-bitli so‘zdan iborat `4×4` boshlang‘ich matritsasi (`"expa"`, `"nd 3"`, `"2-by"`, `"te k"`, Kalit, Counter, Nonce) ko‘rsatilgan (`Raund 1/20 · QR 1/4`).
- O‘ng tomonda **`QuarterRound(0, 4, 8, 12)`** ichida **ARX** (Addition `⊞`, XOR `⊕`, Bitwise Rotate `<<<`) amallari (`a += b; d ^= a; d <<<= 16; ...`) real 32-bit hex qiymatlari bilan aks etgan.

---

### 18. 3-qism: Bitma-bit XOR Mikroskopi
**Fayl:** `18-vizualizatsiya-xor-mikroskopi.png`

![18 — Bitma-bit XOR mikroskopi](./18-vizualizatsiya-xor-mikroskopi.png)

- Har bir algoritm ostida ishlaydigan **Bitma-bit XOR Mikroskopi** (`Bayt #0`): ochiq matn bayti (`P = 'A' = 0x41`), kalit oqimi (`K₀ = 0x51`) va chiqish shifrmatni (`C = 0x10`) barcha **8 ta bit darajasi** (`2⁷` dan `2⁰` gacha) bo‘yicha ustun-ustun ko‘rsatilgan.
- Sichqoncha bilan istalgan bit ustunini tanlaganda pastdagi XOR jadvali (`0⊕0=0`, `0⊕1=1`, `1⊕0=1`, `1⊕1=0`) o‘sha bitning mantiqini tushuntirib beradi.

---

### 19. XOR Mikroskopi: 2-lik → 16-lik o‘tkazish va Deshifrlash isboti
**Fayl:** `19-vizualizatsiya-xor-deshifrlash-isboti.png`

![19 — 2-likdan 16-likka o‘tkazish va Deshifrlash isboti](./19-vizualizatsiya-xor-deshifrlash-isboti.png)

- Natija bitlari `Chap 4 bit (0001₂ = 1)` va `O‘ng 4 bit (0000₂ = 0)` ga ajratilib **`0x10`** qanday hosil bo‘lgani tushuntirilgan.
- Yashil blokda **"Nima uchun bir xil XOR amali ham shifrlaydi, ham deshifrlaydi?"** isboti ochilgan:
  - `01000001 (Kirish) ⊕ 01010001 (Kalit) = 00010000 (Chiqish)`
  - `00010000 (Chiqish) ⊕ 01010001 (Ayni Kalit) = 01000001 (Asl bayt tiklandi!)`

---

## 4-sahifa: Algoritmlar va To‘liq Hisob-kitob (20–23)

### 20. Algoritmlar darsligi: Nazariya va hayotiy o‘xshatish (`RC4`)
**Fayl:** `20-algoritmlar-rc4-nazariya.png`

![20 — Algoritmlar darsligi RC4 nazariyasi](./20-algoritmlar-rc4-nazariya.png)

- Yuqorida 5 ta algoritmni tanlash kartochkalari (`1-algoritm Vernam` .. `5-algoritm ChaCha20`).
- Har bir algoritm uchun muallif/yil ma’lumoti (`1987 · Ron Rivest`), amaliy sinash tugmalari hamda **hayotiy misol (analogy)** — RC4 uchun karta dastasini aralashtirish qiyosi berilgan.

---

### 21. Algoritm bosqichlari, kuchli va zaif tomonlari
**Fayl:** `21-algoritmlar-kuchli-va-zaif-tomonlar.png`

![21 — Algoritmning kuchli va zaif tomonlari](./21-algoritmlar-kuchli-va-zaif-tomonlar.png)

- Tanlangan algoritmning **Kuchli tomonlari** (yashil blok) va **Zaif tomonlari / xavfsizlik cheklovlari** (qizil blok, masalan RC4 dagi WEP zaifliklari va zamonaviy TLS da taqiqlangani) hamda qanday bosqichlarda ishlashi keltirilgan.

---

### 22. Mayda detallargacha to‘liq hisoblanishlar: A-bosqich va KSA jadvali
**Fayl:** `22-algoritmlar-rc4-hisob-jadvali-ksa.png`

![22 — RC4 to‘liq matematik hisob-kitob KSA jadvali](./22-algoritmlar-rc4-hisob-jadvali-ksa.png)

- Talaba istalgan namuna matnini (`Abduxoliq`) yozib ko‘rishi mumkin; har bir harf uchun `ASCII (10-lik) → 2-lik → 16-lik` konvertatsiya kartochkalari (`A = 65 → 0100 0001₂ → 0x41`...) chiqadi.
- Pastda **B-bosqich (KSA, `N = 8`)** uchun `i = 0` dan `i = 7` gacha barcha qadamlar: `j` formulasi (`j = (j=... + S[i=...] + K[...]) mod 8`), almashtirish (`S[i] ↔ S[j]`) va S-blokning yangi holati jadvalda to‘liq yechib ko‘rsatilgan.

---

### 23. Mayda detallargacha to‘liq hisoblanishlar: PRGA jadvali va yakuniy isbot
**Fayl:** `23-algoritmlar-rc4-hisob-jadvali-prga.png`

![23 — RC4 PRGA jadvali va yakuniy deshifrlash isboti](./23-algoritmlar-rc4-hisob-jadvali-prga.png)

- **V-bosqich (PRGA)** jadvali orqali `i`, `j`, `t`, chiqqan `S[t]` qiymatlari va ulardan `1-kalit bayti = 0x81 (129)` hosil bo‘lishi qadamma-qadam yozilgan.
- Pastki blokda **Yakuniy tekshiruv (Deshifrlash isboti)** berilgan: `Abduxoliq` shifrlangandan keyin xuddi shu kalit baytlari bilan qayta XOR qilinganda **`100% Aniq qayta tiklandi`** natijasi ko‘rsatilgan.

---

## 5-sahifa: Xavfsizlik va Hujumlar Labi (24–25)

### 24. Jonli kripto-hujumlar laboratoriyasi (`Two-Time Pad` va `Bit-Flipping`)
**Fayl:** `24-xavfsizlik-hujumlar-labi.png`

![24 — Two-Time Pad va Bit-Flipping hujumlari](./24-xavfsizlik-hujumlar-labi.png)

- **1-tajriba (Bir kalitni 2 marta ishlatish — Two-Time Pad):** Ikki xil xabar (`"Parol: 987654"` va `"Salom: Dunyo!"`) bir xil kalit bilan shifrlanganda `C₁ ⊕ C₂ = P₁ ⊕ P₂` bo‘lib, kalit qisqarib ketishi va buzg‘unchi xabarni to‘liq o‘qib olishi amalda ko‘rsatilgan.
- **2-tajriba (Bit-Flipping hujumi):** Buzg‘unchi kalitni bilmasdan turib shifrmatnning kerakli baytlarini XOR orqali o‘zgartirib (`"Summa: 1000$"` → `"Summa: 9000$"`), bank/to‘lov summasini yashirincha o‘zgartira olishi namoyish etilgan.

---

### 25. 5 ta oqimli shifrning qiyosiy jadvali
**Fayl:** `25-xavfsizlik-qiyosiy-jadval.png`

![25 — 5 ta oqimli shifrning qiyosiy jadvali](./25-xavfsizlik-qiyosiy-jadval.png)

- Barcha 5 ta algoritm (`Vernam (OTP)`, `LFSR`, `RC4`, `A5/1 GSM`, `ChaCha20`) **Yil / Muallif**, **Kalit o‘lchami**, **Turi** va **Bugungi xavfsizlik holati** bo‘yicha bitta jadvalda taqqoslangan. Istalgan qatorni bosib darhol o‘sha algoritmni sinash mumkin.

---

## Mobil (Telefon) Moslashuvchanligi (26)

### 26. Mobil ekran (`390×844`) ko‘rinishi
**Fayl:** `26-mobil-telefon-korinishi.png`

![26 — Mobil telefon ekranidagi ko‘rinish](./26-mobil-telefon-korinishi.png)

- Sayt telefon ekraniga (`390×844`) to‘liq moslashtirilgan: yuqori menyu chapga/o‘ngga silliq suriladi, sarlavha va tugmalar eniga qulay joylashadi, jonli `"Abduxoliq"` misoli esa matn ostida tartib bilan chiqadi.
