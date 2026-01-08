/**
 * Ana Uygulama / Main Application
 * İnteraktif Adres Defteri CLI
 * Interactive Address Book CLI
 */

const AddressBook = require('./addressBook');
const readline = require('readline');

class AddressBookCLI {
  constructor() {
    this.book = new AddressBook();
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
  }

  /**
   * Display main menu
   */
  showMenu() {
    console.clear();
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║           ADRES DEFTERİ / ADDRESS BOOK MENU              ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');
    console.log('1. Kişi Ekle / Add Contact');
    console.log('2. İsimle Ara / Search by First Name');
    console.log('3. Soyad ile Ara / Search by Surname');
    console.log('4. Tam İsimle Ara / Search by Full Name');
    console.log('5. Kismen Ara / Partial Search');
    console.log('6. Tüm Kişileri Göster / Show All Contacts');
    console.log('7. Kişi Güncelle / Update Contact');
    console.log('8. Kişi Sil / Delete Contact');
    console.log('9. İndeks İstatistikleri / Index Statistics');
    console.log('0. Çık / Exit\n');
  }

  /**
   * Prompt user for input
   */
  prompt(question) {
    return new Promise(resolve => {
      this.rl.question(question, resolve);
    });
  }

  /**
   * Add new contact
   */
  async addContact() {
    console.log('\n--- Yeni Kişi Ekle / Add New Contact ---\n');
    const name = await this.prompt('İsim / First Name: ');
    const surname = await this.prompt('Soyad / Surname: ');
    const phone = await this.prompt('Telefon / Phone: ');
    const email = await this.prompt('Email: ');
    const address = await this.prompt('Adres / Address: ');

    try {
      this.book.addContact(name, surname, phone, email, address);
      await this.prompt('\nTamam. Devam etmek için Enter tuşuna basınız / Press Enter to continue...');
    } catch (error) {
      console.error(`\n❌ Hata / Error: ${error.message}`);
      await this.prompt('Devam etmek için Enter tuşuna basınız / Press Enter to continue...');
    }
  }

  /**
   * Search by first name
   */
  async searchByName() {
    console.log('\n--- İsimle Ara / Search by First Name ---\n');
    const name = await this.prompt('Aranacak İsim / Search Name: ');

    try {
      const results = this.book.searchByName(name);
      this._displayResults(results);
      await this.prompt('\nDevam etmek için Enter tuşuna basınız / Press Enter to continue...');
    } catch (error) {
      console.error(`\n❌ Hata / Error: ${error.message}`);
      await this.prompt('Devam etmek için Enter tuşuna basınız / Press Enter to continue...');
    }
  }

  /**
   * Search by surname
   */
  async searchBySurname() {
    console.log('\n--- Soyad ile Ara / Search by Surname ---\n');
    const surname = await this.prompt('Aranacak Soyad / Search Surname: ');

    try {
      const results = this.book.searchBySurname(surname);
      this._displayResults(results);
      await this.prompt('\nDevam etmek için Enter tuşuna basınız / Press Enter to continue...');
    } catch (error) {
      console.error(`\n❌ Hata / Error: ${error.message}`);
      await this.prompt('Devam etmek için Enter tuşuna basınız / Press Enter to continue...');
    }
  }

  /**
   * Search by full name
   */
  async searchByFullName() {
    console.log('\n--- Tam İsimle Ara / Search by Full Name ---\n');
    const name = await this.prompt('İsim / First Name: ');
    const surname = await this.prompt('Soyad / Surname: ');

    try {
      const results = this.book.searchByFullName(name, surname);
      this._displayResults(results);
      await this.prompt('\nDevam etmek için Enter tuşuna basınız / Press Enter to continue...');
    } catch (error) {
      console.error(`\n❌ Hata / Error: ${error.message}`);
      await this.prompt('Devam etmek için Enter tuşuna basınız / Press Enter to continue...');
    }
  }

  /**
   * Partial search
   */
  async partialSearch() {
    console.log('\n--- Kismen Ara / Partial Search ---\n');
    const query = await this.prompt('Arama Sorgusu / Search Query: ');

    try {
      const results = this.book.searchPartial(query);
      this._displayResults(results);
      await this.prompt('\nDevam etmek için Enter tuşuna basınız / Press Enter to continue...');
    } catch (error) {
      console.error(`\n❌ Hata / Error: ${error.message}`);
      await this.prompt('Devam etmek için Enter tuşuna basınız / Press Enter to continue...');
    }
  }

  /**
   * Show all contacts
   */
  async showAll() {
    console.log('\n');
    this.book.displayAll();
    await this.prompt('Devam etmek için Enter tuşuna basınız / Press Enter to continue...');
  }

  /**
   * Update contact
   */
  async updateContact() {
    console.log('\n--- Kişi Güncelle / Update Contact ---\n');
    const id = parseInt(await this.prompt('Kişi ID / Contact ID: '));

    try {
      const contact = this.book.getContactById(id);
      if (!contact) {
        throw new Error(`ID ${id} ile kişi bulunamadı / Contact not found`);
      }

      console.log(`\nMevcut Bilgiler / Current Info: ${contact.name} ${contact.surname}`);
      console.log('(Boş bırakırsanız değişmez / Leave blank to keep unchanged)\n');

      const name = await this.prompt('Yeni İsim / New Name: ');
      const surname = await this.prompt('Yeni Soyad / New Surname: ');
      const phone = await this.prompt('Yeni Telefon / New Phone: ');
      const email = await this.prompt('Yeni Email: ');
      const address = await this.prompt('Yeni Adres / New Address: ');

      const updates = {};
      if (name) updates.name = name;
      if (surname) updates.surname = surname;
      if (phone) updates.phone = phone;
      if (email) updates.email = email;
      if (address) updates.address = address;

      if (Object.keys(updates).length > 0) {
        this.book.updateContact(id, updates);
      } else {
        console.log('\nHiçbir değişiklik yapılmadı / No changes made');
      }

      await this.prompt('\nDevam etmek için Enter tuşuna basınız / Press Enter to continue...');
    } catch (error) {
      console.error(`\n❌ Hata / Error: ${error.message}`);
      await this.prompt('Devam etmek için Enter tuşuna basınız / Press Enter to continue...');
    }
  }

  /**
   * Delete contact
   */
  async deleteContact() {
    console.log('\n--- Kişi Sil / Delete Contact ---\n');
    const id = parseInt(await this.prompt('Silinecek Kişi ID / Contact ID to Delete: '));

    try {
      const contact = this.book.getContactById(id);
      if (!contact) {
        throw new Error(`ID ${id} ile kişi bulunamadı / Contact not found`);
      }

      console.log(`\nSilinecek Kişi / Contact to Delete: ${contact.name} ${contact.surname}`);
      const confirm = await this.prompt('Emin misiniz? / Are you sure? (evet/yes/y): ');

      if (['evet', 'yes', 'y', 'Y'].includes(confirm.toLowerCase())) {
        this.book.deleteContact(id);
      } else {
        console.log('\nİşlem iptal edildi / Operation cancelled');
      }

      await this.prompt('\nDevam etmek için Enter tuşuna basınız / Press Enter to continue...');
    } catch (error) {
      console.error(`\n❌ Hata / Error: ${error.message}`);
      await this.prompt('Devam etmek için Enter tuşuna basınız / Press Enter to continue...');
    }
  }

  /**
   * Show index statistics
   */
  async showStats() {
    const stats = this.book.getIndexStats();
    console.log('\n╔════════════════════════════════════════════════════════╗');
    console.log('║          İndeks İstatistikleri / Index Statistics    ║');
    console.log('╚════════════════════════════════════════════════════════╝\n');
    console.log(`Toplam Kişi / Total Contacts:        ${stats.totalContacts}`);
    console.log(`Benzersiz İsimler / Unique Names:    ${stats.uniqueNames}`);
    console.log(`Benzersiz Soyadlar / Unique Surnames: ${stats.uniqueSurnames}`);
    console.log(`Benzersiz Tam İsimler / Unique Full Names: ${stats.uniqueFullNames}\n`);

    await this.prompt('Devam etmek için Enter tuşuna basınız / Press Enter to continue...');
  }

  /**
   * Display search results
   */
  _displayResults(results) {
    if (results.length === 0) {
      console.log('\n❌ Sonuç bulunamadı / No results found');
      return;
    }

    console.log(`\n✓ ${results.length} sonuç bulundu / Found ${results.length} result(s):\n`);
    results.forEach(contact => {
      console.log(`[${contact.id}] ${contact.name} ${contact.surname}`);
      if (contact.phone) console.log(`    📱 ${contact.phone}`);
      if (contact.email) console.log(`    📧 ${contact.email}`);
      if (contact.address) console.log(`    📍 ${contact.address}`);
      console.log();
    });
  }

  /**
   * Start the CLI application
   */
  async start() {
    console.log('\n🎉 Hoş geldiniz! / Welcome to Address Book Application!\n');

    let running = true;
    while (running) {
      this.showMenu();
      const choice = await this.prompt('Seçiminiz / Your choice: ');

      switch (choice) {
        case '1':
          await this.addContact();
          break;
        case '2':
          await this.searchByName();
          break;
        case '3':
          await this.searchBySurname();
          break;
        case '4':
          await this.searchByFullName();
          break;
        case '5':
          await this.partialSearch();
          break;
        case '6':
          await this.showAll();
          break;
        case '7':
          await this.updateContact();
          break;
        case '8':
          await this.deleteContact();
          break;
        case '9':
          await this.showStats();
          break;
        case '0':
          console.log('\n👋 Hoşça kalın! / Goodbye!\n');
          running = false;
          break;
        default:
          console.log('\n❌ Geçersiz seçim / Invalid choice');
          await this.prompt('Devam etmek için Enter tuşuna basınız / Press Enter to continue...');
      }
    }

    this.rl.close();
  }
}

// Run the application
const app = new AddressBookCLI();
app.start().catch(console.error);
