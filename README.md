# Tarif Defterim

Reklamsız, mobil uyumlu kişisel tarif sitesi. Cloudflare Workers Static Assets üzerinde çalışır. Başlangıçta tarif içermez; tarifler yalnızca Pages CMS'den eklenir.

## Pages CMS ile tarif ekleme

GitHub deposunu Pages CMS'de açın. Sol menüde **Tarifler → Yeni tarif ekle** seçeneği bulunur. Formdaki **Tarif fotoğrafı** alanından görsel yükleyip tarifi kaydedin. CMS, her tarifi `content/recipes/` içine ayrı JSON dosyası olarak kaydeder. GitHub'a kaydedilen commit, siteyi Cloudflare Workers'a yeniden dağıtır.

## Cloudflare Workers dağıtımı

1. Tüm proje dosyalarını GitHub deposunun `main` dalına yükleyin.
2. Cloudflare'da Workers projesini GitHub deposuna bağlayın veya ilk dağıtımı `npx wrangler deploy` ile yapın.
3. GitHub depo ayarlarında Actions secrets olarak `CLOUDFLARE_API_TOKEN` ve `CLOUDFLARE_ACCOUNT_ID` ekleyin. API token Workers Scripts: Edit iznine sahip olmalı.
4. `.github/workflows/deploy.yml`, her `main` commit'inde tarif listesini üretip Worker'ı yayınlar.

## Yerelde çalıştırma

Node.js yüklüyken proje klasöründe `npm install`, ardından `npm run dev` çalıştırın. Bu komut CMS tarif dosyalarını birleştirir ve Wrangler yerel sunucusunu başlatır.

## Uygulama simgesi

`public/assets/icons/` içindeki simgeler sekme favicon'u, Android/PWA ve iOS ana ekran simgesi olarak bağlanmıştır. Mobil tarayıcı menüsünden **Ana ekrana ekle** seçilebilir.
