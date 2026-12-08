import type { AlgorithmId } from './types';

export interface AlgorithmMeta {
  id: AlgorithmId;
  name: string;
  shortName: string;
  badge: string;
  year: string;
  author: string;
  securityStatus:
    | 'Mutlaqo xavfsiz (nazariy)'
    | 'O‘quv / Apparat'
    | 'Eskirgan (Buzilgan)'
    | 'Zamonaviy Standart';
  keySizeLabel: string;
  tagline: string;
  analogy: string;
  overview: string;
  encryptionFormula: string;
  decryptionFormula: string;
  howItWorksSteps: {
    title: string;
    detail: string;
  }[];
  parametersGuide: {
    param: string;
    meaning: string;
  }[];
  realWorldUse: string;
  strengths: string[];
  weaknesses: string[];
}

export const ALGORITHMS: Record<AlgorithmId, AlgorithmMeta> = {
  vernam: {
    id: 'vernam',
    name: 'Vernam Shifri (One-Time Pad)',
    shortName: 'Vernam (OTP)',
    badge: 'Asosiy Nazariya',
    year: '1917 / 1949',
    author: 'Gilbert Vernam & Claude Shannon',
    securityStatus: 'Mutlaqo xavfsiz (nazariy)',
    keySizeLabel: 'Kalit ≥ Ochiq matn',
    tagline:
      "Har bir harf haqiqiy tasodifiy kalit bayti bilan to'g'ridan-to'g'ri XOR qilinadigan eng sof oqimli shifr.",
    analogy:
      "Tasavvur qiling, ikki do'stda bir xil qalin maxfiy daftar bor. Har bir harfni yuborishda daftarning yangi betidagi son ishlatiladi va o'sha bet darhol yirtib tashlanadi. Boshqa hech kimda bu daftar bo'lmagani uchun xabarni topish mutlaqo imkonsiz.",
    overview:
      "Vernam shifri — barcha oqimli shifrlarning matematik poydevori. 1949-yilda Klod Shennon isbotlaganidek, agar kalit mutlaqo tasodifiy bo'lsa, matndan kamida teng uzunlikda bo'lsa va hech qachon qayta ishlatilmasa, shifrmatnni dunyodagi eng kuchli superkompyuter ham buza olmaydi.",
    encryptionFormula: 'Cᵢ = Pᵢ ⊕ Kᵢ  (har bir bit uchun)',
    decryptionFormula: 'Pᵢ = Cᵢ ⊕ Kᵢ = (Pᵢ ⊕ Kᵢ) ⊕ Kᵢ',
    howItWorksSteps: [
      {
        title: '1. Matnni raqamli kodlarga o‘tkazish',
        detail:
          "Ochiq matnning har bir belgisi kompyuter jadvali orqali 0 dan 255 gacha bo'lgan sonlarga va 8 ta bitga (0 va 1) aylantiriladi.",
      },
      {
        title: '2. Kalit baytlarini birma-bir qo‘yish',
        detail:
          "Maxfiy kalit baytlari matn baytlari ostiga tartib bilan qo'yiladi. Haqiqiy OTP da kalit matndan qisqa bo'lmasligi shart.",
      },
      {
        title: '3. Bitma-bit XOR (⊕) amali',
        detail:
          "Ikki bit bir xil bo'lsa (0⊕0 yoki 1⊕1) natija 0, har xil bo'lsa (0⊕1 yoki 1⊕0) natija 1 chiqadi.",
      },
      {
        title: '4. Deshifrlash — xuddi o‘sha kalit bilan qaytish',
        detail:
          "Qabul qiluvchi shifrmatnni ayni kalit bilan yana XOR qiladi. K ⊕ K = 0 bo'lgani uchun asl matn zarracha xatosiz qaytadi.",
      },
    ],
    parametersGuide: [
      { param: 'Maxfiy kalit', meaning: "Matn bilan XOR qilinadigan belgilar ketma-ketligi." },
      {
        param: 'Kalitni takrorlash',
        meaning: "Agar kalit qisqa bo'lsa, takrorlab ishlatish (o'quv rejimida zaiflikni ko'rsatadi).",
      },
    ],
    realWorldUse:
      "Davlat rahbarlari o'rtasidagi maxfiy liniyalar, harbiy aloqa va kvant kriptografiya tizimlari.",
    strengths: [
      "To'g'ri qo'llanganda matematik jihatdan 100% buzib bo'lmaydigan yagona shifr.",
      "Eng tez ishlaydigan usul — faqat bitta XOR amali bajariladi.",
    ],
    weaknesses: [
      "Kalit xabarning o'zidek uzun bo'lishi va uni xavfsiz yetkazib berish juda qiyin.",
      "Bir kalit ikki marta ishlatilsa, xabarlar osonlikcha ochilib qoladi.",
    ],
  },

  lfsr: {
    id: 'lfsr',
    name: 'LFSR (Siljitish Registri)',
    shortName: 'LFSR',
    badge: 'Apparat Generatori',
    year: '1950-yillar',
    author: 'Solomon Golomb',
    securityStatus: 'O‘quv / Apparat',
    keySizeLabel: '4 / 8 / 16 bit registr',
    tagline:
      "Qisqa boshlang'ich kalitdan bitlarni o'ngga siljitish va XOR qayta aloqasi orqali uzun kalit oqimi yasash.",
    analogy:
      "Buni 8 ta katakli konveyerga o'xshating: har bir signalda hamma kataklar bir qadam o'ngga siljiydi, eng o'ngdagi bit tashqariga kalit sifatida chiqadi, bo'shagan chap katakka esa tanlangan kataklarning XOR yig'indisi kiradi.",
    overview:
      "LFSR — mikrosxema va apparatlarda juda kam resurs bilan uzun psevdo-tasodifiy bitlar ketma-ketligini yaratadigan generator. Qisqa Seed (boshlang'ich holat) beriladi, registr esa qaytarish nuqtalari (Taps) yordamida minglab bitlarni ketma-ket ishlab chiqaradi.",
    encryptionFormula: 'b_yangi = b[t₁] ⊕ b[t₂] ⊕ ... ⊕ b[tₖ],   Chiqish = oxirgi katak',
    decryptionFormula: 'Pᵢ = Cᵢ ⊕ LFSR_Bayt(Seed, Taps)',
    howItWorksSteps: [
      {
        title: '1. Boshlang‘ich holatni (Seed) yuklash',
        detail:
          "Registr kataklariga 0 va 1 lar joylanadi. Barcha kataklar 0 bo'lmasligi shart, aks holda chiqish doim 0 bo'lib qoladi.",
      },
      {
        title: '2. Qaytarish nuqtalarini (Taps) XOR qilish',
        detail: "Belgilangan kataklardagi bitlar olinib XOR qilinadi va yangi bit hosil qilinadi.",
      },
      {
        title: '3. O‘ngga siljish va chiqish',
        detail:
          "Eng o'ng katakdagi bit tashqariga kalit oqimiga chiqadi, qolganlari o'ngga suriladi, yangi bit esa eng chap katakka kiradi.",
      },
      {
        title: '4. 8 ta bit yig‘ilib 1 bayt hosil qiladi',
        detail:
          "Registr 8 marta aylanganda 8 ta kalit biti yig'iladi va ochiq matnning 1 ta harfi (bayti) bilan XOR qilinadi.",
      },
    ],
    parametersGuide: [
      {
        param: 'Registr kengligi (4/8/16 bit)',
        meaning: "Registrda nechta katak borligi. Qancha katta bo'lsa, takrorlanish davri shuncha uzun (2ⁿ − 1).",
      },
      {
        param: 'Seed (Boshlang‘ich holat)',
        meaning: "Registrning ish boshlashdagi 0 va 1 lari (maxfiy kalit vazifasida).",
      },
      { param: 'Taps (Qaytarish nuqtalari)', meaning: "Qaysi kataklar XOR eshigiga ulanishini belgilaydi." },
    ],
    realWorldUse:
      "Bluetooth E0 shifri, GPS yo'ldosh signallari, elektron chiplar va murakkab shifrlarning ichki qismi.",
    strengths: [
      "Apparatda juda tez va arzon ishlaydi — bor-yo'g'i bir nechta mantiqiy element kerak.",
      "To'g'ri tanlangan Taps da 0 va 1 lar soni deyarli teng bo'ladi.",
    ],
    weaknesses: [
      "Yolg'iz LFSR chiziqli bo'lgani uchun matematik tenglama bilan (2n ta bit orqali) boshlang'ich holatini topish mumkin.",
      "Shuning uchun haqiqiy tizimlarda bir nechta LFSR birgalikda (masalan A5/1 da) ishlatiladi.",
    ],
  },

  rc4: {
    id: 'rc4',
    name: 'RC4 (Rivest Cipher 4)',
    shortName: 'RC4',
    badge: 'Klassik Bayt Shifr',
    year: '1987',
    author: 'Ron Rivest',
    securityStatus: 'Eskirgan (Buzilgan)',
    keySizeLabel: 'O‘zgaruvchan kalit',
    tagline:
      "Raqamlar jadvalini (S-blok) kalit yordamida aralashtirib, har qadamda ikki katakni almashtirish orqali kalit oqimi yasash.",
    analogy:
      "Buni 0 dan 255 gacha raqamlangan kartalar dastasiga o'xshating. Avval kalitingiz bo'yicha kartalarni yaxshilab aralashtirasiz (KSA), keyin esa har gal ikkita kartaning o'rnini almashtirib, ularning yig'indisi ko'rsatgan kartani kalit sifatida olasiz (PRGA).",
    overview:
      "RC4 ko'p yillar davomida internet (SSL/TLS) va Wi-Fi (WEP) ni himoyalagan eng mashhur dasturiy oqimli shifrdir. U ikki bosqichdan iborat: KSA (S-jadvalni kalit bilan aralashtirish) va PRGA (aralashgan jadvaldan baytma-bayt kalit chiqarish). O'quv rejimida 8 yoki 16 katakli jadvalda har bir almashishni ko'z bilan ko'rish mumkin.",
    encryptionFormula: 'i=(i+1) mod N;  j=(j+S[i]) mod N;  Swap(S[i],S[j]);  K=S[(S[i]+S[j]) mod N]',
    decryptionFormula: 'Pᵢ = Cᵢ ⊕ Kᵢ (aynan bir xil KSA + PRGA takrorlanadi)',
    howItWorksSteps: [
      {
        title: '1. Jadvalni tayyorlash (0..N−1)',
        detail: "S nomli jadvalga 0, 1, 2, ... sonlari tartib bilan yozib chiqiladi.",
      },
      {
        title: '2. KSA — Kalit bilan aralashtirish',
        detail: "Maxfiy kalit baytlari yordamida S jadval kataklari birma-bir o'rin almashtiriladi.",
      },
      {
        title: '3. PRGA — Kalit oqimini chiqarish',
        detail:
          "Har bir harfni shifrlashda i va j ko'rsatkichlari yurib, ikki katakni almashtiradi va S[t] dan tasodifiy son oladi.",
      },
      {
        title: '4. Shifrlash / Deshifrlash',
        detail: "Olingan kalit bayti K matn bayti bilan XOR qilinadi.",
      },
    ],
    parametersGuide: [
      { param: 'Maxfiy kalit', meaning: "KSA bosqichida jadvalni qanday aralashtirishni belgilaydi." },
      {
        param: 'S-blok o‘lchami (N)',
        meaning: "Standart: 256 katak. O'quv rejimi (8 yoki 16): har bir almashishni oson tushunish uchun.",
      },
    ],
    realWorldUse:
      "Eski brauzerlar (SSL/TLS) va eski Wi-Fi routerlar (WEP). 2015-yildan beri zaifliklari sabab yangi tizimlarda taqiqlangan.",
    strengths: [
      "Dasturlashda juda sodda va kompyuterda nihoyatda tez ishlaydi.",
      "Juda kam xotira talab qiladi.",
    ],
    weaknesses: [
      "Dastlabki chiqadigan baytlarda statistik takrorlanishlar bor (kalitni fosh qiluvchi hujumlar mavjud).",
      "Xavfsiz Nonce/IV mexanizmi o'zida mavjud emas.",
    ],
  },

  a51: {
    id: 'a51',
    name: 'A5/1 (GSM Mobil Aloqa Shifri)',
    shortName: 'A5/1 GSM',
    badge: 'Mobil Aloqa',
    year: '1987',
    author: 'GSM Konsorsiumi',
    securityStatus: 'Eskirgan (Buzilgan)',
    keySizeLabel: '64-bit Kalit + Kadr',
    tagline:
      "Uchta LFSR registrini ko'pchilik ovozi (Majority) bilan navbatma-navbat siljitish orqali mobil qo'ng'iroqlarni shifrlash.",
    analogy:
      "Tasavvur qiling, uchta odamda har xil tezlikdagi mexanik hisoblagich bor. Har qadamda ularning o'rta tugmasiga qaraladi: ikki kishida 1 bo'lsa — faqat 1 ko'rsatganlar qadam tashlaydi, 0 ko'rsatgan esa kutib turadi! Shu sababli harakat oldindan aytib bo'lmaydigan bo'ladi.",
    overview:
      "Bitta LFSR oson buzilishi sababli muhandislar 2G GSM telefonlari uchun A5/1 ni yaratishgan. Unda 3 ta har xil uzunlikdagi registr (19, 22 va 23 bit) ishlatiladi. Ularning bir xil tezlikda yurmasligi (ko'pchilik qoidasi) shifrni chiziqli tahlildan himoya qilish uchun o'ylab topilgan.",
    encryptionFormula: 'Maj = Ko‘pchilik(R1[8], R2[10], R3[10]);   Chiqish = R1_oxiri ⊕ R2_oxiri ⊕ R3_oxiri',
    decryptionFormula: 'Pᵢ = Cᵢ ⊕ A5_1(Kalit, Kadr_raqami)',
    howItWorksSteps: [
      {
        title: '1. Kalit va Kadr raqamini kiritish',
        detail: "SIM-karta kaliti (64 bit) va aloqa kadrining tartib raqami (Frame) uchala registrga yuklanadi.",
      },
      {
        title: '2. 100 marta qizdirish (Warm-up)',
        detail: "Birinchi kalit biti chiqmasdan oldin registrlar 100 marta aralashtiriladi.",
      },
      {
        title: '3. Ko‘pchilik qoidasi (Majority)',
        detail: "Uchta sinxron bit tekshiriladi: 0 ko'pmi yoki 1? Qaysi qiymat ko'p bo'lsa, faqat o'sha registrlar bir qadam siljiydi.",
      },
      {
        title: '4. Uchta natijani XOR qilish',
        detail: "Uchala registrning oxirgi bitlari o'zaro XOR qilinib, yakuniy kalit biti olinadi.",
      },
    ],
    parametersGuide: [
      { param: 'Maxfiy kalit', meaning: "Aloqa seansi uchun 64-bitli maxfiy kalit." },
      {
        param: 'Kadr raqami (Frame)',
        meaning: "Har bir paketda o'zgarib turadigan raqam — bir xil kalitdan har xil oqim olish uchun.",
      },
    ],
    realWorldUse: "2G GSM uyali aloqasida ovoz va SMS xabarlarni shifrlash.",
    strengths: [
      "Notekis siljish tufayli oddiy LFSR ga qaraganda ancha chigal va murakkab.",
      "Telefon akkumulyatorini deyarli sarflamaydi.",
    ],
    weaknesses: [
      "Jami ichki holati atigi 64 bit bo'lgani uchun zamonaviy kompyuterlarda bir necha soniyada buziladi.",
      "4G va 5G tarmoqlarda allaqachon zamonaviy shifrlarga almashtirilgan.",
    ],
  },

  chacha20: {
    id: 'chacha20',
    name: 'ChaCha20 (Zamonaviy Standart)',
    shortName: 'ChaCha20',
    badge: 'Zamonaviy Standart',
    year: '2008 / 2018',
    author: 'Daniel J. Bernstein',
    securityStatus: 'Zamonaviy Standart',
    keySizeLabel: '256-bit Kalit + 96-bit Nonce',
    tagline:
      "Bugungi kunda Chrome, WireGuard VPN va Signal ishlatadigan, 4×4 matritsani 20 raund aralashtiruvchi eng ishonchli shifr.",
    analogy:
      "Buni 16 ta katakdan iborat 4×4 po'lat seyfga o'xshating. Kataklarga kalit va noyob Nonce joylanadi, so'ngra ustunlar va diagonallar bo'ylab 20 marta qat'iy matematik qorishma (qo'shish, aylantirish, XOR) bajariladi. Natijada kalitni topish mutlaqo imkonsiz 64 baytlik kalit oqimi chiqadi.",
    overview:
      "ChaCha20 — zamonaviy kriptografiyaning eng ilg'or oqimli shifri. U xotira jadvallaridan foydalanmaydi, faqat oddiy CPU amallari (Qo'shish + Aylantirish + XOR = ARX) bilan ishlaydi. Shu sababli telefonlarda juda tez ishlaydi va yon-kanal (timing) hujumlariga mutlaqo chidamli.",
    encryptionFormula: 'Z = Boshlang‘ich + 20_Raund(Boshlang‘ich) (mod 2³²);   C = P ⊕ Z',
    decryptionFormula: 'P = C ⊕ ChaCha20(Kalit, Counter, Nonce)',
    howItWorksSteps: [
      {
        title: '1. 4×4 Matritsa tuzish',
        detail:
          "16 ta 32-bitli katakka o'zgarmas so'z ('expand 32-byte k'), 256-bit Kalit, Counter va Nonce yoziladi.",
      },
      {
        title: '2. 20 ta Raund (Ustun va Diagonal)',
        detail:
          "Toq raundlarda 4 ta ustun, juft raundlarda 4 ta diagonal bo'ylab 4 tadan katak aralashtiriladi.",
      },
      {
        title: '3. Quarter-Round (ARX) aralashtirish',
        detail:
          "4 ta son bir-biriga qo'shiladi (+), XOR qilinadi (⊕) va bitlari chapga aylantiriladi (<<<).",
      },
      {
        title: '4. Boshlang‘ich matritsani qo‘shish',
        detail:
          "20 raund tugagach, boshlang'ich holat natijaga qo'shiladi va 64 bayt tayyor kalit oqimi olinadi.",
      },
    ],
    parametersGuide: [
      { param: 'Maxfiy kalit (256 bit)', meaning: "Shifrni ochish uchun kerak bo'ladigan asosiy maxfiy kalit." },
      {
        param: 'Nonce (Bir martalik kod)',
        meaning: "Har bir yangi xabar uchun o'zgaradigan noyob kod — kalitni qayta ishlatishdan saqlaydi.",
      },
      {
        param: 'Counter (Blok raqami)',
        meaning: "Katta faylning istalgan qismidan (masalan 5-blokdan) darhol o'qish imkonini beradi.",
      },
    ],
    realWorldUse: "Google Chrome / HTTPS (TLS 1.3), WireGuard VPN, OpenSSH, Android va Signal messenjeri.",
    strengths: [
      "Telefon va oddiy protsessorlarda ham juda yuqori tezlikda ishlaydi.",
      "Yon-kanal (timing) hujumlariga mutlaqo chidamli.",
      "Istalgan blokdan (Counter orqali) tezkor deshifrlash imkoniyati bor.",
    ],
    weaknesses: [
      "Bir xil (Kalit + Nonce) juftligini ikki xil xabar uchun qayta ishlatish qat'iyan man etiladi.",
      "Xabar o'zgartirilmaganini tekshirish uchun Poly1305 bilan birga ishlatiladi.",
    ],
  },
};

export const ALGORITHM_ORDER: AlgorithmId[] = ['vernam', 'lfsr', 'rc4', 'a51', 'chacha20'];
