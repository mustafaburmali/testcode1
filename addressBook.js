/**
 * Address Book with Name and Surname Indexing
 * İsim ve soyad indeksleriyle adres defteri
 */

class AddressBook {
  constructor() {
    this.contacts = [];
    this.nameIndex = new Map();      // İsim indeksi
    this.surnameIndex = new Map();   // Soyad indeksi
    this.fullNameIndex = new Map();  // Tam isim indeksi
    this.nextId = 1;
  }

  /**
   * Add a new contact to the address book
   * @param {string} name - First name
   * @param {string} surname - Last name
   * @param {string} phone - Phone number
   * @param {string} email - Email address
   * @param {string} address - Physical address
   * @returns {object} Created contact with ID
   */
  addContact(name, surname, phone, email, address) {
    // Validate inputs
    if (!name || !surname) {
      throw new Error('İsim ve soyad zorunludur / Name and surname are required');
    }

    const contact = {
      id: this.nextId++,
      name: name.trim(),
      surname: surname.trim(),
      phone: phone || '',
      email: email || '',
      address: address || '',
      createdAt: new Date()
    };

    // Add to contacts array
    this.contacts.push(contact);

    // Update indexes
    this._updateIndexes(contact);

    console.log(`✓ Kişi eklendi / Contact added: ${contact.name} ${contact.surname} (ID: ${contact.id})`);
    return contact;
  }

  /**
   * Update indexes with new contact
   * @private
   */
  _updateIndexes(contact) {
    const nameKey = contact.name.toLowerCase();
    const surnameKey = contact.surname.toLowerCase();
    const fullNameKey = `${nameKey} ${surnameKey}`;

    // Name index
    if (!this.nameIndex.has(nameKey)) {
      this.nameIndex.set(nameKey, []);
    }
    this.nameIndex.get(nameKey).push(contact.id);

    // Surname index
    if (!this.surnameIndex.has(surnameKey)) {
      this.surnameIndex.set(surnameKey, []);
    }
    this.surnameIndex.get(surnameKey).push(contact.id);

    // Full name index
    if (!this.fullNameIndex.has(fullNameKey)) {
      this.fullNameIndex.set(fullNameKey, []);
    }
    this.fullNameIndex.get(fullNameKey).push(contact.id);
  }

  /**
   * Search contacts by first name
   * @param {string} name - First name to search
   * @returns {array} Array of matching contacts
   */
  searchByName(name) {
    if (!name) {
      throw new Error('Aranacak isim gereklidir / Search name is required');
    }

    const nameKey = name.trim().toLowerCase();
    const ids = this.nameIndex.get(nameKey) || [];
    
    return ids.map(id => this.contacts.find(c => c.id === id))
              .filter(c => c !== undefined);
  }

  /**
   * Search contacts by surname
   * @param {string} surname - Surname to search
   * @returns {array} Array of matching contacts
   */
  searchBySurname(surname) {
    if (!surname) {
      throw new Error('Aranacak soyad gereklidir / Search surname is required');
    }

    const surnameKey = surname.trim().toLowerCase();
    const ids = this.surnameIndex.get(surnameKey) || [];
    
    return ids.map(id => this.contacts.find(c => c.id === id))
              .filter(c => c !== undefined);
  }

  /**
   * Search contacts by full name (name + surname)
   * @param {string} name - First name
   * @param {string} surname - Last name
   * @returns {array} Array of matching contacts
   */
  searchByFullName(name, surname) {
    if (!name || !surname) {
      throw new Error('İsim ve soyad gereklidir / Name and surname are required');
    }

    const fullNameKey = `${name.trim().toLowerCase()} ${surname.trim().toLowerCase()}`;
    const ids = this.fullNameIndex.get(fullNameKey) || [];
    
    return ids.map(id => this.contacts.find(c => c.id === id))
              .filter(c => c !== undefined);
  }

  /**
   * Search with partial matching (case-insensitive)
   * @param {string} query - Search query
   * @returns {array} Array of matching contacts
   */
  searchPartial(query) {
    if (!query) {
      throw new Error('Arama sorgusu gereklidir / Search query is required');
    }

    const searchTerm = query.trim().toLowerCase();
    
    return this.contacts.filter(contact => {
      return contact.name.toLowerCase().includes(searchTerm) ||
             contact.surname.toLowerCase().includes(searchTerm) ||
             contact.email.toLowerCase().includes(searchTerm) ||
             contact.phone.includes(searchTerm);
    });
  }

  /**
   * Get contact by ID
   * @param {number} id - Contact ID
   * @returns {object} Contact object or null
   */
  getContactById(id) {
    return this.contacts.find(c => c.id === id) || null;
  }

  /**
   * Update a contact
   * @param {number} id - Contact ID
   * @param {object} updates - Fields to update
   * @returns {object} Updated contact
   */
  updateContact(id, updates) {
    const contact = this.getContactById(id);
    if (!contact) {
      throw new Error(`ID ${id} ile kişi bulunamadı / Contact with ID ${id} not found`);
    }

    // Update fields
    const oldName = contact.name;
    const oldSurname = contact.surname;

    Object.assign(contact, updates);

    // If name or surname changed, rebuild indexes
    if (updates.name || updates.surname) {
      this._rebuildIndexes();
    }

    console.log(`✓ Kişi güncellendi / Contact updated: ${contact.name} ${contact.surname}`);
    return contact;
  }

  /**
   * Delete a contact
   * @param {number} id - Contact ID
   * @returns {boolean} Success status
   */
  deleteContact(id) {
    const index = this.contacts.findIndex(c => c.id === id);
    if (index === -1) {
      throw new Error(`ID ${id} ile kişi bulunamadı / Contact with ID ${id} not found`);
    }

    const deleted = this.contacts.splice(index, 1)[0];
    this._rebuildIndexes();

    console.log(`✓ Kişi silindi / Contact deleted: ${deleted.name} ${deleted.surname}`);
    return true;
  }

  /**
   * Rebuild all indexes
   * @private
   */
  _rebuildIndexes() {
    this.nameIndex.clear();
    this.surnameIndex.clear();
    this.fullNameIndex.clear();

    this.contacts.forEach(contact => {
      this._updateIndexes(contact);
    });
  }

  /**
   * Get all contacts
   * @returns {array} All contacts
   */
  getAllContacts() {
    return [...this.contacts];
  }

  /**
   * Get contact count
   * @returns {number} Total number of contacts
   */
  getContactCount() {
    return this.contacts.length;
  }

  /**
   * Get index statistics
   * @returns {object} Statistics about indexes
   */
  getIndexStats() {
    return {
      totalContacts: this.contacts.length,
      uniqueNames: this.nameIndex.size,
      uniqueSurnames: this.surnameIndex.size,
      uniqueFullNames: this.fullNameIndex.size
    };
  }

  /**
   * Display all contacts in a formatted table
   */
  displayAll() {
    if (this.contacts.length === 0) {
      console.log('Adres defteri boş / Address book is empty');
      return;
    }

    console.log('\n╔════════════════════════════════════════════════════════════════╗');
    console.log('║                    ADRES DEFTERİ / ADDRESS BOOK               ║');
    console.log('╚════════════════════════════════════════════════════════════════╝\n');

    this.contacts.forEach((contact, index) => {
      console.log(`[${contact.id}] ${contact.name} ${contact.surname}`);
      if (contact.phone) console.log(`    Telefon / Phone: ${contact.phone}`);
      if (contact.email) console.log(`    Email: ${contact.email}`);
      if (contact.address) console.log(`    Adres / Address: ${contact.address}`);
      console.log();
    });
  }
}

module.exports = AddressBook;
