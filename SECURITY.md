# Güvenlik durumu

H-bird yalnızca eğitim amaçlı, sentetik verilerle kullanılan yerel bir prototiptir. API sunucusu ve Vite geliştirme sunucusu 127.0.0.1 adresine bağlanır. Sunucu yabancı Origin başlığı taşıyan tarayıcı isteklerini reddeder ve JSON istek boyutunu sınırlar.

Giriş API'si kullanıcı adı ve şifreyi doğrular. Yeni demo kullanıcı şifreleri rastgele tuzla scrypt kullanılarak saklanır; eski SHA-256 demo kaydı yalnızca başarılı girişten sonra scrypt biçimine yükseltilir. Demo şifresi herkese açıktır ve gerçek kullanım için uygun değildir.

## Açık eksikler

- Şifreyle açılan oturum sunucunun belleğindedir ve yeniden başlatmada sona erer. Hasta, hekim ve aile erişimi ile paylaşım izni API tarafında denetlenir. Bu yerel demo uygulaması bağımsız bir güvenlik denetiminden geçmemiştir.
- Uygulamanın yeni `hbird.encrypted.db` dosyası SQLite3MultipleCiphers ile şifrelenir. Rastgele anahtar proje dışındaki kullanıcı klasöründe `.hbird/database.key` dosyasında tutulur. Anahtar kaybolursa veri tabanı açılamaz; anahtar ve şifreli dosya ayrı ve güvenli biçimde yedeklenmelidir. Anahtarın okunabildiği veya uygulamanın çalıştığı bilgisayarın ele geçirilmesine karşı bu tasarım tek başına koruma sağlamaz.
- Geçiş sonrasında eski `hbird.db` dosyası veri kaybını önlemek için şifresiz olarak korunur. Eski uygulama süreçleri o dosyayı kullanmaya devam edebilir. Bu kopya ve eski yedekler ayrıca korunmalı, kullanıcı doğrulaması yapılmadan silinmemelidir.
- TLS, giriş denemesi sınırlama, parola değiştirme ve çok kullanıcılı üretim ortamına uygun oturum altyapısı uygulanmamıştır.
- İnternete veya yerel ağa açmayın ve gerçek hasta verisi kullanmayın.

Gerçek kullanım için bağımsız güvenlik değerlendirmesi, kapsamlı testler ve merkezi / işletim sistemi destekli anahtar yönetimi gereklidir. Bu belge tıbbi cihaz sertifikasyonu veya standart uyumu iddia etmez.
