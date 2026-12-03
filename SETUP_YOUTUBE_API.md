# YouTube API kurulumu — GeoTale Motion (bir kerelik, ~10 dakika)

**Kısa yol:** The Before Atlas için kurduğun Google Cloud projesi ve OAuth istemcisi duruyorsa 1–3. adımları atla;
aynı istemci kimliği/gizli anahtarla sadece 4. adımı yap ve listeden **GeoTale Motion** kanalını seç. Böylece yeni bir
yenileme anahtarı (refresh token) alırsın; 5. adımda üç secret'ı **velinazim/geotale-motion** deposuna eklersin.
(Gizli anahtarı göremiyorsan Google Cloud → Kimlik bilgileri → istemciye tıkla → "Add secret" ile yenisini oluştur.)

Bu kurulumdan sonra yükleme, analiz ve yayınlama tamamen bulutta (GitHub Actions) çalışır; bilgisayarın ve
Chrome'un açık olması gerekmez. Anahtarları sadece sen görürsün ve GitHub'ın gizli ayarlarına sen koyarsın —
Claude'a sohbette gönderme.

Google ekranlarının adları zamanla biraz değişebilir; aşağıdaki adımlar Ekim 2026 itibarıyla.

## 1. Google Cloud projesi

1. https://console.cloud.google.com adresine **GeoTale Motion kanalının bağlı olduğu Google hesabıyla** gir.
2. Üstteki proje seçiciden **Yeni proje** → ad: `geotale-motion` → Oluştur.
3. **API'ler ve Hizmetler → Kitaplık**: şu ikisini bulup **Etkinleştir**:
   - **YouTube Data API v3**
   - **YouTube Analytics API**

## 2. OAuth izin ekranı

1. **API'ler ve Hizmetler → OAuth izin ekranı** (veya "Google Auth Platform").
2. Kullanıcı türü: **Harici (External)**. Uygulama adı: `GeoTale Motion`, destek ve iletişim e-postası: kendi e-postan.
3. **Kitle / Test kullanıcıları** bölümüne kendi e-postanı ekle.
4. Sonra **Uygulamayı yayınla → Üretim (In production)** yap. Bu önemli: "Test" modunda kalırsa izin 7 günde
   biter ve otomasyon durur. Google "doğrulanmamış uygulama" diyebilir; sadece sen kullanacağın için sorun değil.

## 3. OAuth istemcisi

1. **API'ler ve Hizmetler → Kimlik bilgileri → Kimlik bilgisi oluştur → OAuth istemci kimliği**.
2. Uygulama türü: **Web uygulaması**. Ad: `geotale-actions`.
3. **Yetkili yönlendirme URI'leri**ne şunu ekle: `https://developers.google.com/oauthplayground`
4. Oluştur → çıkan **İstemci kimliği** ve **İstemci gizli anahtarı**nı bir kenara kopyala.

## 4. Yenileme anahtarı (refresh token)

1. https://developers.google.com/oauthplayground adresini aç.
2. Sağ üstteki ⚙️ → **Use your own OAuth credentials** işaretle → istemci kimliği ve gizli anahtarı yapıştır.
3. Soldaki "Step 1" kutusuna bu dört satırı **boşlukla ayırarak** yapıştır, **Authorize APIs**:
   ```
   https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube https://www.googleapis.com/auth/yt-analytics.readonly https://www.googleapis.com/auth/youtube.force-ssl
   ```
4. Hesabını seç. Kanal bir **marka hesabıysa**, listeden **GeoTale Motion** kanalını seç.
   "Google bu uygulamayı doğrulamadı" ekranında **Gelişmiş → geotale-motion'a git (güvenli değil)** → izin ver.
5. "Step 2" → **Exchange authorization code for tokens** → çıkan **Refresh token**'ı kopyala.

## 5. GitHub gizli ayarları

https://github.com/velinazim/geotale-motion/settings/secrets/actions → **New repository secret** ile üç tane ekle:

| Name | Value |
| --- | --- |
| `YT_CLIENT_ID` | İstemci kimliği |
| `YT_CLIENT_SECRET` | İstemci gizli anahtarı |
| `YT_REFRESH_TOKEN` | Refresh token |

## 6. Test

GitHub'da **Actions** sekmesi → **Upload pending videos to YouTube (private)** → **Run workflow**. Yeşil tik olursa kurulum
tamam. Sonra Claude'a "API hazır" yaz; o da test edip sistemi API'ye geçirir.

Kırmızı çarpı olursa hatayı açıp mesajı Claude'a gönder (mesajda anahtar görünmez; GitHub onları gizler).

## 7. Yorum izni (27 Ekim'de eklendi)

İzleyici yorumlarını okumak (`tools/comments.py`) için `youtube.force-ssl` izni gerekiyor. İlk kurulum bu izin
olmadan yapıldıysa: 4. adımı yukarıdaki dört satırla tekrarla, çıkan yeni Refresh token ile GitHub'daki
`YT_REFRESH_TOKEN` secret'ını **güncelle** (Update). Diğer iki secret aynı kalır. Kanal yorumlara cevap
YAZMAZ; cevaplar sabah raporunda taslak olarak gelir.
