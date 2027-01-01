# Ders Notları Portalı

Defter düzeninde hazırlanmış HTML ders notlarını ve doğrudan indirilebilir PDF çıktılarını tek bir statik web portalında toplayan site.

## Klasör Yapısı

```text
ders-notlari-sitesi/
├── index.html                # Ana portal sayfası
├── assets/
│   ├── portal.css            # Defter kâğıdı temalı portal stili
│   └── portal.js             # Katalog yükleme, arama ve filtreleme
├── data/
│   └── courses.json          # Ders ve içerik kataloğu
├── courses/
│   ├── sinyaller/            # Sinyaller ve Sistemler (HTML + pdf/)
│   ├── devre-teorisi/        # Devre Teorisi (HTML + pdf/)
│   └── elektronik-1/         # Elektronik 1 (HTML + pdf/)
├── render.yaml               # Render Static Site yapılandırması
└── .nojekyll                 # GitHub Pages için Jekyll devre dışı bırakma
```

## Yerel Önizleme

`index.html` ana sayfası `data/courses.json` dosyasını `fetch()` ile okuduğu için yerel bir HTTP sunucusu üzerinden açılması önerilir:

```bash
cd ders-notlari-sitesi
python -m http.server 8000
```

Ardından tarayıcınızda [http://localhost:8000](http://localhost:8000) adresini açın.

> Not: `index.html` dosyasını doğrudan çift tıklayarak (`file://`) açarsanız yerleşik yedek katalog devreye girer ve küçük bir bilgilendirme bandı gösterilir.

## GitHub Pages ile Yayınlama (Önerilen)

Depo kökünde boş `.nojekyll` dosyası hazır olduğundan GitHub Pages dosyaları Jekyll ile işlemeden doğrudan sunar.

1. GitHub'da yeni bir depo oluşturun (ör. `ders-notlari`).
2. `ders-notlari-sitesi/` klasörünün **içeriğini** deponun kök dizinine gönderin:

```bash
cd ders-notlari-sitesi
git init
git add .
git commit -m "Ders notlari portali ilk yukleme"
git branch -M main
git remote add origin https://github.com/<kullanici-adi>/ders-notlari.git
git push -u origin main
```

3. GitHub depo sayfasında **Settings → Pages** bölümünü açın.
4. **Build and deployment → Source** altında **Deploy from a branch** seçin.
5. Branch olarak `main` ve klasör olarak `/ (root)` seçip **Save** düğmesine tıklayın.
6. Birkaç dakika içinde siteniz `https://<kullanici-adi>.github.io/ders-notlari/` adresinde yayınlanır.

> **Alternatif (Opsiyonel) — Render Static Site:** Depo kökünde hazır `render.yaml` (`runtime: static`, `staticPublishPath: .`) bulunur. Render'da **New → Blueprint** ile depoyu bağlayarak ücretsiz statik site olarak da yayınlayabilirsiniz.

## Yeni Ders veya Yeni Hafta Ekleme

### Yeni bir hafta / fasikül eklemek

1. Yeni HTML dosyasını ilgili dersin klasörüne koyun (ör. `courses/sinyaller/hafta-14.html`).
2. Varsa PDF çıktısını `pdf/` alt klasörüne ekleyin (ör. `courses/sinyaller/pdf/hafta-14.pdf`).
3. `data/courses.json` içinde ilgili dersin `items` dizisine yeni bir kayıt ekleyin:

```json
{
  "id": "hafta-14",
  "label": "Hafta 14",
  "title": "Yeni Konu Başlığı",
  "description": "Kısa açıklama.",
  "meta": "4 konu · 3 soru",
  "html": "courses/sinyaller/hafta-14.html",
  "pdf": "courses/sinyaller/pdf/hafta-14.pdf"
}
```

### Yeni bir ders eklemek

1. `courses/<yeni-ders-id>/` klasörünü oluşturup `index.html`, ders sayfalarını ve `pdf/` klasörünü içine yerleştirin.
2. `data/courses.json` içindeki `courses` dizisine yeni ders nesnesini ekleyin:

```json
{
  "id": "yeni-ders-id",
  "title": "Yeni Ders Adı",
  "code": "2026 Güz",
  "subtitle": "Dersin kısa açıklaması.",
  "accent": "navy",
  "badge": "1 Hafta",
  "stats": "1 hafta · 1 PDF",
  "path": "courses/yeni-ders-id/index.html",
  "tags": ["Konu 1", "Konu 2"],
  "items": []
}
```

*(Opsiyonel: `file://` yedeğinin güncel kalmasını isterseniz `index.html` içindeki `<script id="courses-fallback">` bloğunu da aynı JSON ile güncelleyebilirsiniz.)*
