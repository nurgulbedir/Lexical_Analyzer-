# 🔍 Lexical Analyzer (DFA Tabanlı Tokenizer)

Bu proje, Deterministik Sonlu Otomat (DFA) kullanarak bir programlama dilinin temel sözdizimi öğelerini tanıyabilen bir lexical analyzer (tokenizer) geliştirir.

## ✨ Özellikler

- **DFA Tabanlı Tokenizasyon**: Deterministik sonlu otomat kullanarak token'ları tanır
- **Token Tipleri**: Anahtar kelimeler, tanımlayıcılar, sayılar, string'ler, operatörler, vb.
- **Ön İşlemci Desteği**: 
  - Yorum satırlarını temizler (// ve /* */)
  - Ön işlemci komutlarını işler (#define, #include, vb.)
  - Makroları değiştirir
- **Modern Web Arayüzü**: Kullanıcı dostu ve görsel olarak çekici arayüz
- **Detaylı Bilgi**: Her token için tip, lexeme, satır ve sütun bilgileri
- **Anahtar Kelime Yönetimi**: CSV dosyasından anahtar kelimeleri yükler
- **Hata Tespiti**: Geçersiz karakterleri tespit eder ve raporlar

## 📁 Proje Yapısı

```
PD/
├── index.html          # Ana HTML dosyası
├── styles.css          # CSS stilleri
├── app.js              # Ana uygulama mantığı
├── tokenizer.js        # DFA tabanlı tokenizer
├── preprocessor.js     # Ön işlemci modülü
├── keywords.csv        # Anahtar kelimeler veritabanı
└── README.md          # Bu dosya
```

## 🚀 Kullanım

### Yerel Sunucuda Çalıştırma

Projeyi bir web sunucusunda çalıştırmanız gerekmektedir. Birkaç seçenek:

#### 1. Python ile (Önerilen)
```bash
# Python 3.x
python -m http.server 8000

# Python 2.x
python -m SimpleHTTPServer 8000
```

#### 2. Node.js ile
```bash
npx http-server
```

#### 3. VS Code Live Server
- VS Code'da "Live Server" uzantısını yükleyin
- `index.html` dosyasına sağ tıklayın
- "Open with Live Server" seçeneğini seçin

### Tarayıcıda Açma

Sunucu başlatıldıktan sonra tarayıcınızda şu adresi açın:
```
http://localhost:8000
```

## 📖 Nasıl Kullanılır?

1. **Kod Girişi**: Sol paneldeki textarea'ya analiz etmek istediğiniz kaynak kodunu yazın
2. **Örnek Yükle**: "Örnek Yükle" butonuna tıklayarak örnek bir kod yükleyebilirsiniz
3. **Analiz Et**: "Analiz Et" butonuna tıklayarak kodu tokenize edin
4. **Sonuçları İncele**:
   - **Token'lar**: Tüm token'ları, tiplerini ve konumlarını görün
   - **Makrolar**: Tanımlanan makroları ve include dosyalarını görün
   - **Hatalar**: Varsa hataları görün
5. **Ön İşlem Sonrası Kod**: Alt panelde yorumlar ve ön işlemci komutları temizlenmiş kodu görün

## 🎯 Token Tipleri

| Token Tipi | Açıklama | Örnek |
|-----------|----------|-------|
| KEYWORD | Anahtar kelimeler | if, else, while, for, int, return |
| IDENTIFIER | Tanımlayıcılar | variableName, functionName |
| NUMBER | Sayısal değerler | 123, 3.14, 1e-5 |
| STRING | String literal | "Merhaba Dünya" |
| CHAR | Karakter literal | 'A' |
| OPERATOR | Operatörler | +, -, *, /, =, ==, != |
| COMMENT | Yorumlar | // tek satır, /* çok satır */ |
| PREPROCESSOR | Ön işlemci | #define, #include |
| LPAREN/RPAREN | Parantezler | ( ) |
| LBRACE/RBRACE | Süslü parantezler | { } |
| LBRACKET/RBRACKET | Köşeli parantezler | [ ] |
| SEMICOLON | Noktalı virgül | ; |
| COMMA | Virgül | , |
| DOT | Nokta | . |

## 🔧 DFA Durumları

Tokenizer, aşağıdaki DFA durumlarını kullanır:

- **START**: Başlangıç durumu
- **WHITESPACE**: Boşluk karakterleri
- **IDENTIFIER**: Tanımlayıcılar
- **NUMBER**: Sayılar
- **FLOAT**: Ondalık sayılar
- **EXPONENT**: Üstel sayılar (e/E)
- **STRING**: String literal
- **CHAR**: Karakter literal
- **DIVIDE**: Bölme operatörü (/)
- **SINGLE_COMMENT**: Tek satırlı yorum (//)
- **MULTI_COMMENT**: Çok satırlı yorum (/* */)
- **PREPROCESSOR**: Ön işlemci komutları (#)
- **OPERATOR**: Operatörler
- **PARENTHESIS**: Parantezler
- **BRACE**: Süslü parantezler
- **BRACKET**: Köşeli parantezler
- **SEMICOLON**: Noktalı virgül
- **COMMA**: Virgül
- **DOT**: Nokta

## 📝 Anahtar Kelimeler

Anahtar kelimeler `keywords.csv` dosyasında tanımlanmıştır. Yeni anahtar kelimeler eklemek için:

1. `keywords.csv` dosyasını açın
2. Yeni satır ekleyin: `keyword,type`
3. Sayfayı yenileyin

Örnek:
```csv
keyword,type
if,KEYWORD
else,KEYWORD
while,KEYWORD
```

## 🎨 Özelleştirme

### Renkler
Renkleri değiştirmek için `styles.css` dosyasındaki CSS değişkenlerini düzenleyin:

```css
:root {
    --primary-color: #6366f1;
    --secondary-color: #8b5cf6;
    /* ... */
}
```

### Token Renkleri
Token tipi renklerini değiştirmek için `.token-type` sınıflarını düzenleyin.

## 🐛 Hata Ayıklama

Hataları görmek için:
1. Kodu analiz edin
2. "Hatalar" tab'ına gidin
3. Hata mesajlarını ve konumlarını inceleyin

## 📚 Teknolojiler

- **HTML5**: Yapı
- **CSS3**: Stil (CSS Variables, Flexbox, Grid)
- **JavaScript (ES6+)**: Mantık
- **DFA**: Deterministik Sonlu Otomat

## 🤝 Katkıda Bulunma

1. Projeyi fork edin
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Değişikliklerinizi commit edin (`git commit -m 'Add amazing feature'`)
4. Branch'inizi push edin (`git push origin feature/amazing-feature`)
5. Pull Request açın

## 📄 Lisans

Bu proje eğitim amaçlıdır ve açık kaynaklıdır.

## 👨‍💻 Geliştirici

Bu proje, DFA tabanlı lexical analyzer geliştirme ödevi için oluşturulmuştur.

## 📞 Destek

Sorularınız veya önerileriniz için issue açabilirsiniz.

---

**Not**: Bu proje eğitim amaçlıdır ve gerçek bir derleyici/lexical analyzer'ın tüm özelliklerini içermez.



