/**
 * Demo ve test dosyası
 * Demo and test file for Address Book
 */

const AddressBook = require('./addressBook');

// Create new address book instance
const book = new AddressBook();

console.log('═══════════════════════════════════════════════════════════════');
console.log('  Node.js Adres Defteri / Address Book Application Demo');
console.log('═══════════════════════════════════════════════════════════════\n');

// 1. Add contacts
console.log('1️⃣ KİŞİ EKLEMİ / ADDING CONTACTS\n');
book.addContact('Ahmet', 'Yılmaz', '555-1234', 'ahmet@example.com', 'İstanbul, Türkiye');
book.addContact('Fatma', 'Demir', '555-5678', 'fatma@example.com', 'Ankara, Türkiye');
book.addContact('İbrahim', 'Kaya', '555-9012', 'ibrahim@example.com', 'İzmir, Türkiye');
book.addContact('Ayşe', 'Yılmaz', '555-3456', 'ayse@example.com', 'Bursa, Türkiye');
book.addContact('Mehmet', 'Demir', '555-7890', 'mehmet@example.com', 'Antalya, Türkiye');

console.log('\n2️⃣ TÜM KİŞİLERİ GÖSTERİŞ / DISPLAY ALL CONTACTS');
book.displayAll();

// 3. Search by first name
console.log('\n3️⃣ İSİMLE ARAMA / SEARCH BY FIRST NAME\n');
console.log('Arama: "Ahmet"');
const nameResults = book.searchByName('Ahmet');
console.log(`✓ ${nameResults.length} kişi bulundu / Found ${nameResults.length} contact(s):`);
nameResults.forEach(c => {
  console.log(`   - ${c.name} ${c.surname} (${c.email})`);
});

// 4. Search by surname
console.log('\n4️⃣ SOYAD İLE ARAMA / SEARCH BY SURNAME\n');
console.log('Arama: "Yılmaz"');
const surnameResults = book.searchBySurname('Yılmaz');
console.log(`✓ ${surnameResults.length} kişi bulundu / Found ${surnameResults.length} contact(s):`);
surnameResults.forEach(c => {
  console.log(`   - ${c.name} ${c.surname} (${c.email})`);
});

// 5. Search by full name
console.log('\n5️⃣ TAM İSİMLE ARAMA / SEARCH BY FULL NAME\n');
console.log('Arama: "Fatma Demir"');
const fullNameResults = book.searchByFullName('Fatma', 'Demir');
console.log(`✓ ${fullNameResults.length} kişi bulundu / Found ${fullNameResults.length} contact(s):`);
fullNameResults.forEach(c => {
  console.log(`   - ${c.name} ${c.surname}`);
  console.log(`     Telefon / Phone: ${c.phone}`);
  console.log(`     Email: ${c.email}`);
});

// 6. Partial search
console.log('\n6️⃣ KISMEN ARAMA / PARTIAL SEARCH\n');
console.log('Arama: "Demir"');
const partialResults = book.searchPartial('Demir');
console.log(`✓ ${partialResults.length} kişi bulundu / Found ${partialResults.length} contact(s):`);
partialResults.forEach(c => {
  console.log(`   - ${c.name} ${c.surname}`);
});

// 7. Index statistics
console.log('\n7️⃣ İNDEKS İSTATİSTİKLERİ / INDEX STATISTICS\n');
const stats = book.getIndexStats();
console.log(`Toplam kişi / Total contacts: ${stats.totalContacts}`);
console.log(`Benzersiz isimler / Unique first names: ${stats.uniqueNames}`);
console.log(`Benzersiz soyadlar / Unique surnames: ${stats.uniqueSurnames}`);
console.log(`Benzersiz tam isimler / Unique full names: ${stats.uniqueFullNames}`);

// 8. Get contact by ID
console.log('\n8️⃣ KİMLİK NUMARASIYLA ARAMA / SEARCH BY ID\n');
console.log('Arama: ID 2');
const contact = book.getContactById(2);
if (contact) {
  console.log(`✓ Bulundu / Found:`);
  console.log(`   ${contact.name} ${contact.surname}`);
  console.log(`   Telefon / Phone: ${contact.phone}`);
  console.log(`   Email: ${contact.email}`);
  console.log(`   Adres / Address: ${contact.address}`);
}

// 9. Update contact
console.log('\n9️⃣ KİŞİ GÜNCELLEME / UPDATE CONTACT\n');
console.log('Güncelleme: ID 1 - Telefon değişikliği / Updating phone for ID 1');
book.updateContact(1, { phone: '555-0000', email: 'ahmet.yilmaz@newmail.com' });

// 10. Delete contact
console.log('\n🔟 KİŞİ SİLME / DELETE CONTACT\n');
console.log('Silme: ID 5');
book.deleteContact(5);

// 11. Final display
console.log('\n1️⃣1️⃣ SON DURUM / FINAL STATE\n');
book.displayAll();

console.log('\n═══════════════════════════════════════════════════════════════');
console.log('  Demo Tamamlandı / Demo Completed');
console.log('═══════════════════════════════════════════════════════════════\n');
