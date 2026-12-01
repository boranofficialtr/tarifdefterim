# Bir Tutam — tarif sitesi

Reklamsız, mobil uyumlu kişisel tarif defteri. Düz HTML/CSS/JavaScript; derleme adımı gerekmez. Cloudflare Workers Static Assets ile yayınlanır.

## Yerelde önizleme

Node.js kuruluysa proje kökünde `npx wrangler dev` çalıştırın. Wrangler yerelde Worker dağıtımını taklit eder ve `public/` içeriğini sunar.

## Cloudflare Workers'a dağıtım

1. GitHub'da boş bir depo oluşturup bu klasörün tüm içeriğini `main` dalına yükleyin.
2. Cloudflare Dashboard > Workers & Pages > Create > **Import a repository** yoluyla GitHub deposunu bağlayın (veya bir kez `npx wrangler login` ardından `npx wrangler deploy` çalıştırın).
3. GitHub otomatik dağıtımı için depo > Settings > Secrets and variables > Actions bölümünde `CLOUDFLARE_API_TOKEN` ve `CLOUDFLARE_ACCOUNT_ID` secrets değerlerini ekleyin. Token'a Workers Scripts: Edit izni verin.
4. Sonraki `main` commit'leri `.github/workflows/deploy.yml` ile Worker'ı otomatik yayınlar.

Worker ayarları `wrangler.jsonc` içinde; statik dosyalar `public/` altındadır.

## Tarif ekleme (Pages CMS)

[Pages CMS](https://pagescms.org/) üzerinde GitHub ile giriş yapıp depoyu seçin. `.pages.yml`, `public/content/recipes.json` dosyasını görsel alanlarla düzenlenebilir yapar. “Tarifler” içeriğinden tarif ekleyip kaydedin. CMS'nin GitHub'a gönderdiği commit, Worker dağıtımını otomatik başlatır.

## Dosya yapısı

- `public/index.html` — sayfa yapısı
- `public/style.css` — responsive tasarım
- `public/app.js` — arama, kategoriler ve tarif detayları
- `public/content/recipes.json` — tarif verileri ve CMS içeriği
- `.pages.yml` — Pages CMS şeması
- `wrangler.jsonc` — Workers Static Assets ayarı
- `.github/workflows/deploy.yml` — GitHub Actions dağıtımı
