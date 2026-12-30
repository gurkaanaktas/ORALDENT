ORALDENT - GÜVENLİ KULLANICI, DENETİM VE FİRMA DOSYALARI ALTYAPISI

BU PAKETTE HAZIRLANANLAR
- Firebase Authentication için sunucu taraflı kullanıcı oluşturma fonksiyonu.
- Doktor ve Personel rolleri; rol bilgisi Firebase custom claims üzerinde tutulur.
- Yönetici dışındaki kullanıcıların firma dosyalarına erişimini engelleyen Firestore ve Storage kuralları.
- Denetim kayıtlarının istemciden doğrudan değiştirilememesi; kayıtların Cloud Function üzerinden yazılması.
- Firma dosyaları için yalnızca Admin erişimli Storage yolu (company-files/).
- Firebase CLI yapılandırması.

ÖNEMLİ GÜVENLİK NOTU
Bu commit tek başına sistemi canlıda etkinleştirmez. Firebase Console'da Authentication, Firestore, Storage ve Blaze faturalandırma planı gereklidir. Cloud Functions dağıtımı Blaze planı ister. Kullanıcı arayüzü ve mevcut LocalStorage verilerinin Firestore'a güvenli aktarımı ayrıca tamamlanmadan gerçek hasta verisiyle kullanmayın. Mevcut admin/admin girişini gerçek hesap olarak kullanmaya devam etmeyin.

İLK KURULUM
1. Firebase Console'da oraldent-b593e projesini açın.
2. Authentication > Sign-in method bölümünden Email/Password yöntemini etkinleştirin.
3. Firestore Database'i Production mode ile oluşturun.
4. Storage alanını etkinleştirin.
5. Billing bölümünden Blaze planını bağlayın. Cloud Functions dağıtımı Blaze gerektirir. Ücretsiz kotalar aşılırsa ücret doğabilir; bütçe uyarısı ayarlayın.
6. Bilgisayarda Node.js 20 LTS ve Firebase CLI kurulu olsun.
7. Depoyu klonlayın ve proje kökünde:
   npm install --prefix functions
   firebase deploy --only firestore:rules,storage,functions

İLK YÖNETİCİ HESABI
1. Proje kökünde npm install --prefix functions komutunu çalıştırın.
2. Firebase Console > Authentication > Users bölümünden yönetici e-posta hesabını oluşturun.
3. Kullanıcının UID değerini alın.
4. Güvenilir yerel ortamda gcloud auth application-default login komutuyla Google Cloud ADC kimlik doğrulaması yapın.
5. node scripts/set-admin.js UID "Yönetici Adı" "yonetici@ornek.com" komutunu çalıştırın. Script yönetici rolünü ve Firestore profilini oluşturur.
6. Admin hesabıyla çıkış yapıp yeniden giriş yapın.

ROL VE DOSYA GÜVENLİĞİ
- Firma dosyaları Storage company-files/ yolunda tutulur.
- Firestore companyFiles koleksiyonu dosya adı, yolu, yükleyen UID ve tarih gibi metadata tutar.
- Doktor ve Personel firma dosyalarını okuyamaz, yükleyemez veya silemez.
- Firestore ve Storage kuralları sunucu tarafında uygulanır.

DENETİM KAYITLARI
Cloud Function kayıtları auditLogs koleksiyonuna yazar. Yönetici dışındaki istemciler bu koleksiyona doğrudan yazamaz. Uygulamadaki her hasta/teklif/tahsilat işleminin eksiksiz kaydı için ilgili işlem fonksiyonlarının uygulama ekranlarına bağlanması ve LocalStorage'dan Firestore'a veri geçişinin yapılması gerekir.

VERİ KORUMA
- Mevcut LocalStorage anahtarları değiştirilmedi: oraldent_patients, oraldent_catalog, oraldent_quotes.
- Mevcut veriler otomatik silinmez veya taşınmaz.
- Geçiş öncesi uygulamadan JSON yedeği alınmalı; hasta, teklif ve tahsilat kayıtları doğrulanmadan eski veriler silinmemelidir.
- Servis hesabı anahtarı, özel anahtar veya şifreyi GitHub'a yüklemeyin.
