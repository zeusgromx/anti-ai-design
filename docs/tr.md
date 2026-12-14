# Anti AI Design

[Canlı demoyu incele](https://zeusgromx.github.io/anti-ai-design/?lang=tr) · [Örnek ölçüm raporu](https://zeusgromx.github.io/anti-ai-design/reports/after/) · [English](../README.md)

Anti AI Design, bir arayüzün neden sıradan göründüğünü somut örneklerle açıklar. İstersen mevcut kodu düzenler ve sonucu farklı ekran genişliklerinde karşılaştırır. Tasarımın kim tarafından üretildiğine dair bir tahminde bulunmaz.

## Kurulum

Kurulum komutu için Node.js 22.20 veya üzeri kullan.

```sh
npx skills add zeusgromx/anti-ai-design --skill anti-ai-design
```

Listeden kullandığın aracı ve projeyi seç. Elle kurulum için [skill klasörünün tamamını](../skills/anti-ai-design) projenin ilgili dizinine kopyala.

| Araç | Hedef klasör |
| --- | --- |
| Codex | `.agents/skills/anti-ai-design/` |
| Claude Code | `.claude/skills/anti-ai-design/` |
| Cursor | `.agents/skills/anti-ai-design/` |

## Kullanım

**Sadece incele**

> Bu sayfayı Anti AI Design ile incele. Koda dokunma. En önemli üç sorunun nerede olduğunu, kullanıcının hangi kararını zorlaştırdığını ve nasıl doğrulayacağımı göster.

**Mevcut tasarımı düzelt**

> Anti AI Design ile ana sayfayı düzenle. Marka kimliğini, form doğrulamasını, WhatsApp bağlantısını ve dönüşüm olaylarını koru. Değişiklikleri 390 ve 1440 piksel genişlikte karşılaştır.

**Yeni bir sayfa oluştur**

> Anti AI Design ile iki dilli bir işletme profili oluştur. İlk ekranda çalışma saatlerini, adresi ve yol tarifini göster. Uzun işletme adı ve görsel eksikliği durumlarını test et.

## Tarayıcı ölçümü

İsteğe bağlı ölçüm aracı için Node.js 22.15 veya üstü ile Chrome, Chromium ya da Edge gerekir. Terminalde projenin kopyasını al ve örnekleri çalıştır.

```sh
git clone https://github.com/zeusgromx/anti-ai-design.git
cd anti-ai-design
npm run examples
```

`docs/reports/after/index.html` dosyasını aç. Masaüstü ve mobil sayfaları karşılaştır. Örnek rapor ve komut satırı çıktıları İngilizcedir.

Kendi uygulamanı 3000 numaralı portta çalıştır. İlk ölçüm sonrasında tasarımı değiştir ve ikinci komutu çalıştır.

```sh
npm run audit -- http://localhost:3000 --out .design-review/before
npm run audit -- http://localhost:3000 --out .design-review/after --baseline .design-review/before/report.json
```

Araç aynı klasörün üzerine yazmaz. Yeni ölçümlerde farklı klasör adları kullan. Gerçek müşteri verisi içeren ekranları paylaşma. Eşleşme sayısı bir tasarım puanı değildir.
