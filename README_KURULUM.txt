ORALDENT - KURULUM VE YAYIN

PAKET İÇERİĞİ
- public/index.html: Uygulamanın tamamı (HTML/CSS/JS tek dosyada)
- firebase.json: Firebase Hosting ayarı
- .firebaserc.example: ayrı Firebase projesi için örnek proje eşlemesi

ÖNEMLİ
Bu ilk sürüm prototiptir. Hasta, teklif ve katalog verileri tarayıcının LocalStorage alanında saklanır. Aynı tarayıcı/profilde kalır; başka cihazlarla eşitlenmez. Tarayıcı verileri silinirse kayıp yaşanabilir. JSON yedekleme/geri yükleme özelliğini düzenli kullanın. Gerçek hasta verisiyle kullanmadan önce kimlik doğrulama, rol bazlı erişim, güvenli sunucu veritabanı, şifreleme, denetim kayıtları, yedekleme ve KVKK süreçleri kurulmalıdır.

FIREBASE HOSTING'E YAYIN
1) Firebase Console'da yeni bir proje oluşturun. OperasyonTakip projesini seçmeyin; ORALDENT için ayrı proje kullanın.
2) Bilgisayarda Node.js LTS ve Firebase CLI kurulu olsun. PowerShell'de: npm install -g firebase-tools
3) ZIP'i açın ve PowerShell'i ORALDENT klasöründe açın.
4) firebase login
5) firebase use --add komutunu çalıştırın; yeni ORALDENT Firebase projesini seçin ve alias olarak default yazın. Bu işlem .firebaserc dosyasını oluşturur.
6) firebase deploy --only hosting komutunu çalıştırın.
7) Komutun verdiği hosting URL'sini açın. Bu paket OperasyonTakip deposunu veya Firebase projesini değiştirmez.

GITHUB İLE YAYIN
1) GitHub'da ORALDENT adında yeni, boş bir repository oluşturun.
2) Bu klasörün içeriğini (public klasörü, firebase.json, README ve oluşan .firebaserc) repository ana dizinine yükleyin.
3) GitHub Actions ile otomatik yayın istenirse Firebase service account ve proje kimliği için ayrıca workflow kurulmalıdır. İlk yayın için yukarıdaki Firebase CLI yöntemi en basit yoldur.

ANDROID WEBVIEW İÇİN
- Android Studio'da Empty Views Activity projesi oluşturun.
- app/src/main/assets/ klasörü oluşturup public/index.html dosyasını index.html adıyla buraya kopyalayın.
- WebView ayarlarında JavaScript ve DOM Storage etkinleştirilmelidir. Dosya erişimini yalnızca gerekli kapsamda açın; mixed content'i etkinleştirmeyin.
- WebView'e file:///android_asset/index.html yükleyin. Geri tuşunda önce WebView.canGoBack() kontrol edin.
- Yazdırma için Android PrintManager ve WebView.createPrintDocumentAdapter() kullanılabilir.
- Gerçek hasta verisini yalnızca cihaz içi depolamada tutmak güvenli çok kullanıcılı sistem yerine geçmez.

LOGO NOTU
Logo HTML içinde SVG olarak gömülüdür; ayrıca logo dosyası gerekmez. Görsel fikir: koruyucu kalkan + diş + turkuaz gülümseme yayı. Küçük boyutta sade tutulmuştur. Kalkan/diş birlikteliği diş kliniklerinde yaygın bir klişe olabileceğinden, markaya özgü tipografi ve özgün ikon oranlarıyla ileride ayrıştırılabilir. Ekran okuyucu için SVG aria-label metni eklenmiştir.

İLK AÇILIŞTA
Katalogda yalnızca örnek fiyatlar bulunur. Fiyatları İşlem Kataloğu sekmesinden kliniğin kendi tarifesine göre değiştirin.

GITHUB ACTIONS İLE OTOMATİK YAYIN (OPERASYON TAKİP'E BENZER)
1) Firebase Console'da ORALDENT projesi için servis hesabı anahtarını oluşturup JSON anahtarını güvenli biçimde indirin.
2) GitHub ORALDENT repository > Settings > Secrets and variables > Actions bölümünde şu Repository secrets değerlerini ekleyin:
   - FIREBASE_SERVICE_ACCOUNT: indirilen servis hesabı JSON dosyasının TAM içeriği
   - FIREBASE_PROJECT_ID: ORALDENT Firebase proje kimliği
3) Dosyaları GitHub'da main dalına gönderin. .github/workflows/firebase-hosting-merge.yml otomatik yayın yapar.
4) GitHub > Actions bölümünde iş akışının başarıyla tamamlandığını doğrulayın. Başarılı olmadan yayına çıktı demeyin.
