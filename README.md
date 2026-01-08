# Adres Defteri / Address Book

Node.js ile yazılmış, isim ve soyad indeksleri ile arama yapabilen adres defteri uygulaması.

**Address Book Application written in Node.js with name and surname indexing for fast searches.**

## 📋 Özellikler / Features

### Veri Yönetimi / Data Management
- ✅ Kişi ekleme / Add contacts
- ✅ Kişi güncelleme / Update contacts
- ✅ Kişi silme / Delete contacts
- ✅ Tüm kişileri görüntüleme / Display all contacts

### Arama İşlevleri / Search Functions
- 🔍 **İsimle Arama** - Search by first name (indexed)
- 🔍 **Soyadla Arama** - Search by surname (indexed)
- 🔍 **Tam İsimle Arama** - Search by full name (name + surname)
- 🔍 **Kısmen Arama** - Partial search (any field)

### İndeksleme Sistemi / Indexing System
Hızlı arama için üç farklı indeks kullanılır:
- `nameIndex` - İsim indeksi (first name index)
- `surnameIndex` - Soyad indeksi (surname index)
- `fullNameIndex` - Tam isim indeksi (full name index)

Her kişi alanı:
- `id` - Benzersiz kimlik / Unique identifier
- `name` - İsim / First name
- `surname` - Soyad / Surname
- `phone` - Telefon / Phone number
- `email` - E-posta / Email address
- `address` - Adres / Physical address
- `createdAt` - Oluşturma tarihi / Creation date

## 🚀 Kullanım / Usage

### Demo Çalıştırma / Run Demo
```bash
node test.js
```

### İnteraktif Uygulama Başlatma / Start Interactive Application
```bash
node index.js
```

### Kütüphane Olarak Kullanma / Use as Library
```javascript
const AddressBook = require('./addressBook');

const book = new AddressBook();

// Kişi ekleme / Add contact
book.addContact('Ahmet', 'Yılmaz', '555-1234', 'ahmet@example.com', 'İstanbul');

// İsimle arama / Search by name
const results = book.searchByName('Ahmet');

// Soyad ile arama / Search by surname
const byLastName = book.searchBySurname('Yılmaz');

// Tam isimle arama / Search by full name
const byFullName = book.searchByFullName('Ahmet', 'Yılmaz');

// Kısmen arama / Partial search
const partial = book.searchPartial('Ahmet');

// Tüm kişileri göster / Display all
book.displayAll();

// İstatistikler / Statistics
console.log(book.getIndexStats());
```

## 📊 API Referansı / API Reference

### `addContact(name, surname, phone, email, address)`
Yeni kişi ekler ve otomatik olarak indeksleri günceller.

**Parametreler / Parameters:**
- `name` (string) - İsim / First name (required)
- `surname` (string) - Soyad / Surname (required)
- `phone` (string) - Telefon / Phone (optional)
- `email` (string) - E-posta / Email (optional)
- `address` (string) - Adres / Address (optional)

**Dönüş / Returns:** Contact object with ID

### `searchByName(name)`
İsme göre tam arama yapar (indexed).

**Dönüş / Returns:** Array of matching contacts

### `searchBySurname(surname)`
Soyada göre tam arama yapar (indexed).

**Dönüş / Returns:** Array of matching contacts

### `searchByFullName(name, surname)`
Tam isime (isim + soyad) göre arama yapar (indexed).

**Dönüş / Returns:** Array of matching contacts

### `searchPartial(query)`
Kısmen arama yapar (tüm alanlarında).

**Dönüş / Returns:** Array of matching contacts

### `updateContact(id, updates)`
Kişinin bilgilerini günceller.

**Parametreler / Parameters:**
- `id` (number) - Kişi ID
- `updates` (object) - Güncellenecek alanlar

### `deleteContact(id)`
Kişiyi siler.

**Parametreler / Parameters:**
- `id` (number) - Silinecek kişi ID

### `getContactById(id)`
ID ile kişi bulur.

**Dönüş / Returns:** Contact object or null

### `getIndexStats()`
İndeks istatistiklerini döner.

**Dönüş / Returns:** Statistics object

## ⚡ Performans / Performance

İndeksleme sistemi sayesinde:
- **O(1)** - İsimle arama / Search by name
- **O(1)** - Soyada göre arama / Search by surname
- **O(1)** - Tam isimle arama / Search by full name
- **O(n)** - Kısmen arama / Partial search

## 📁 Dosya Yapısı / File Structure

```
testcode1/
├── package.json          # Proje konfigürasyonu
├── addressBook.js        # Ana kütüphane / Main library
├── index.js             # İnteraktif CLI uygulaması
├── test.js              # Demo ve testler
└── README.md            # Bu dosya
```

## 🔧 Teknik Detaylar / Technical Details

- **Dil / Language:** Node.js (JavaScript)
- **Veri Yapısı / Data Structure:** Map (for indexing), Array (for storage)
- **Encoding:** UTF-8 (Turkish character support)
- **CLI Framework:** Built-in readline module

## 📝 Notlar / Notes

- Tüm aramalar büyük/küçük harf duyarsız / All searches are case-insensitive
- İsim ve soyad otomatik olarak trimmed / Names and surnames are auto-trimmed
- Silme işlemi tüm indeksleri otomatik olarak günceller / Deletion auto-updates all indexes
- İnteraktif mod Türkçe ve İngilizce destek sağlar / Interactive mode supports Turkish and English

## 👨‍💻 Geliştirme / Development

Ek özellikler eklemek için:

1. `addressBook.js` içinde yeni metodlar ekleyin
2. `index.js` içinde CLI işlevlerini ekleyin
3. `test.js` içinde test ekleyin

## 📄 Lisans / License

MIT
