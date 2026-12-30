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
1. Firebase Console > Authentication > Users bölümünden yönetici e-posta hesabını oluşturun.
2. Kullanıcının UID değerini alın.
3. Güvenli, yerel bir Google Cloud yetkili ortamında Firebase Admin SDK ile bu UID için custom claim role=admin atayın. Bu işlem yalnızca güvenilir yönetici tarafından yapılmalıdır. Admin yetkisini istemci tarafından atamayın.
4. Aynı UID için Firestore users/{UID} belgesini şu alanlarla oluşturun: uid, displayName, email, role=admin, active=true.
5. Admin hesabıyla yeniden giriş yapın.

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
