/**
 * Adres Defteri Web Uygulaması
 * Address Book Web Application
 */

class AddressBook {
    constructor() {
        this.contacts = [];
        this.nameIndex = new Map();
        this.surnameIndex = new Map();
        this.fullNameIndex = new Map();
        this.nextId = 1;
        this.loadFromLocalStorage();
    }

    addContact(name, surname, phone, email, address) {
        if (!name || !surname) {
            alert('İsim ve soyad zorunludur / Name and surname are required');
            return null;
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

        this.contacts.push(contact);
        this._updateIndexes(contact);
        this.saveToLocalStorage();

        return contact;
    }

    _updateIndexes(contact) {
        const nameKey = contact.name.toLowerCase();
        const surnameKey = contact.surname.toLowerCase();
        const fullNameKey = `${nameKey} ${surnameKey}`;

        if (!this.nameIndex.has(nameKey)) {
            this.nameIndex.set(nameKey, []);
        }
        this.nameIndex.get(nameKey).push(contact.id);

        if (!this.surnameIndex.has(surnameKey)) {
            this.surnameIndex.set(surnameKey, []);
        }
        this.surnameIndex.get(surnameKey).push(contact.id);

        if (!this.fullNameIndex.has(fullNameKey)) {
            this.fullNameIndex.set(fullNameKey, []);
        }
        this.fullNameIndex.get(fullNameKey).push(contact.id);
    }

    searchByName(name) {
        if (!name) {
            alert('Aranacak isim gereklidir / Search name is required');
            return [];
        }

        const nameKey = name.trim().toLowerCase();
        const ids = this.nameIndex.get(nameKey) || [];
        
        return ids.map(id => this.contacts.find(c => c.id === id))
                  .filter(c => c !== undefined);
    }

    searchBySurname(surname) {
        if (!surname) {
            alert('Aranacak soyad gereklidir / Search surname is required');
            return [];
        }

        const surnameKey = surname.trim().toLowerCase();
        const ids = this.surnameIndex.get(surnameKey) || [];
        
        return ids.map(id => this.contacts.find(c => c.id === id))
                  .filter(c => c !== undefined);
    }

    searchByFullName(name, surname) {
        if (!name || !surname) {
            alert('İsim ve soyad gereklidir / Name and surname are required');
            return [];
        }

        const fullNameKey = `${name.trim().toLowerCase()} ${surname.trim().toLowerCase()}`;
        const ids = this.fullNameIndex.get(fullNameKey) || [];
        
        return ids.map(id => this.contacts.find(c => c.id === id))
                  .filter(c => c !== undefined);
    }

    searchPartial(query) {
        if (!query) {
            alert('Arama sorgusu gereklidir / Search query is required');
            return [];
        }

        const searchTerm = query.trim().toLowerCase();
        
        return this.contacts.filter(contact => {
            return contact.name.toLowerCase().includes(searchTerm) ||
                   contact.surname.toLowerCase().includes(searchTerm) ||
                   contact.email.toLowerCase().includes(searchTerm) ||
                   contact.phone.includes(searchTerm) ||
                   contact.address.toLowerCase().includes(searchTerm);
        });
    }

    getContactById(id) {
        return this.contacts.find(c => c.id === id) || null;
    }

    updateContact(id, updates) {
        const contact = this.getContactById(id);
        if (!contact) {
            alert(`ID ${id} ile kişi bulunamadı / Contact not found`);
            return null;
        }

        Object.assign(contact, updates);

        if (updates.name || updates.surname) {
            this._rebuildIndexes();
        }

        this.saveToLocalStorage();
        return contact;
    }

    deleteContact(id) {
        const index = this.contacts.findIndex(c => c.id === id);
        if (index === -1) {
            alert(`ID ${id} ile kişi bulunamadı / Contact not found`);
            return false;
        }

        this.contacts.splice(index, 1);
        this._rebuildIndexes();
        this.saveToLocalStorage();

        return true;
    }

    _rebuildIndexes() {
        this.nameIndex.clear();
        this.surnameIndex.clear();
        this.fullNameIndex.clear();

        this.contacts.forEach(contact => {
            this._updateIndexes(contact);
        });
    }

    getAllContacts() {
        return [...this.contacts];
    }

    getIndexStats() {
        return {
            totalContacts: this.contacts.length,
            uniqueNames: this.nameIndex.size,
            uniqueSurnames: this.surnameIndex.size,
            uniqueFullNames: this.fullNameIndex.size
        };
    }

    saveToLocalStorage() {
        const data = {
            contacts: this.contacts,
            nextId: this.nextId
        };
        localStorage.setItem('addressBook', JSON.stringify(data));
    }

    loadFromLocalStorage() {
        const data = localStorage.getItem('addressBook');
        if (data) {
            const parsed = JSON.parse(data);
            this.contacts = parsed.contacts || [];
            this.nextId = parsed.nextId || (this.contacts.length + 1);
            this._rebuildIndexes();
        }
    }
}

// Global instances
let addressBook;
let currentResults = [];

document.addEventListener('DOMContentLoaded', function() {
    addressBook = new AddressBook();
    setupEventListeners();
    updateStats();
    showAll();
});

function setupEventListeners() {
    document.getElementById('addContactForm').addEventListener('submit', function(e) {
        e.preventDefault();
        addContact();
    });

    // Enter tuşu ile arama yapabilme
    document.getElementById('searchName').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') searchByName();
    });

    document.getElementById('searchSurname').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') searchBySurname();
    });

    document.getElementById('searchPartial').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') searchPartial();
    });
}

function addContact() {
    const name = document.getElementById('name').value;
    const surname = document.getElementById('surname').value;
    const phone = document.getElementById('phone').value;
    const email = document.getElementById('email').value;
    const address = document.getElementById('address').value;

    const contact = addressBook.addContact(name, surname, phone, email, address);
    
    if (contact) {
        // Formu temizle
        document.getElementById('addContactForm').reset();
        
        // Sonuçları güncelle
        updateStats();
        displayContacts([contact]);
        showNotification(`✓ ${name} ${surname} eklendi! / Added!`);
    }
}

function searchByName() {
    const name = document.getElementById('searchName').value;
    if (!name.trim()) {
        alert('Lütfen bir isim girin / Please enter a name');
        return;
    }

    const results = addressBook.searchByName(name);
    document.getElementById('contentTitle').textContent = `İsimle Arama Sonuçları / Search Results for: "${name}"`;
    displayContacts(results);
}

function searchBySurname() {
    const surname = document.getElementById('searchSurname').value;
    if (!surname.trim()) {
        alert('Lütfen bir soyad girin / Please enter a surname');
        return;
    }

    const results = addressBook.searchBySurname(surname);
    document.getElementById('contentTitle').textContent = `Soyadla Arama Sonuçları / Search Results for: "${surname}"`;
    displayContacts(results);
}

function searchPartial() {
    const query = document.getElementById('searchPartial').value;
    if (!query.trim()) {
        alert('Lütfen bir arama sorgusu girin / Please enter a search query');
        return;
    }

    const results = addressBook.searchPartial(query);
    document.getElementById('contentTitle').textContent = `Kısmen Arama Sonuçları / Search Results for: "${query}"`;
    displayContacts(results);
}

function showAll() {
    const results = addressBook.getAllContacts();
    document.getElementById('contentTitle').textContent = 'Tüm Kişiler / All Contacts';
    displayContacts(results);
}

function displayContacts(contacts) {
    const contactsList = document.getElementById('contactsList');
    const resultCount = document.getElementById('resultCount');

    // Sonuç sayısını güncelle
    resultCount.textContent = `${contacts.length} sonuç / results`;

    if (contacts.length === 0) {
        contactsList.innerHTML = '<p class="empty-state">Kişi bulunamadı / No contacts found</p>';
        return;
    }

    contactsList.innerHTML = contacts.map(contact => `
        <div class="contact-card">
            <div class="contact-header">
                <h3 class="contact-name">${escapeHtml(contact.name)} ${escapeHtml(contact.surname)}</h3>
                <span class="contact-id">ID: ${contact.id}</span>
            </div>
            
            <div class="contact-info">
                ${contact.phone ? `
                    <div class="contact-field">
                        <strong>📱 Telefon:</strong>
                        <span class="contact-value">${escapeHtml(contact.phone)}</span>
                    </div>
                ` : ''}
                ${contact.email ? `
                    <div class="contact-field">
                        <strong>📧 Email:</strong>
                        <span class="contact-value">${escapeHtml(contact.email)}</span>
                    </div>
                ` : ''}
                ${contact.address ? `
                    <div class="contact-field">
                        <strong>📍 Adres:</strong>
                        <span class="contact-value">${escapeHtml(contact.address)}</span>
                    </div>
                ` : ''}
            </div>

            <div class="contact-actions">
                <button class="btn-edit" onclick="openEditModal(${contact.id})">✎ Düzenle / Edit</button>
                <button class="btn-delete" onclick="deleteContact(${contact.id})">🗑 Sil / Delete</button>
            </div>
        </div>
    `).join('');

    currentResults = contacts;
}

function deleteContact(id) {
    const contact = addressBook.getContactById(id);
    if (!contact) return;

    if (confirm(`"${contact.name} ${contact.surname}" silinecek. Emin misiniz? / Are you sure?`)) {
        addressBook.deleteContact(id);
        updateStats();
        showAll();
        showNotification('✓ Kişi silindi! / Deleted!');
    }
}

function openEditModal(id) {
    const contact = addressBook.getContactById(id);
    if (!contact) return;

    // Modal HTML'i oluştur
    const modalHTML = `
        <div class="modal-content">
            <button class="modal-close" onclick="closeEditModal()">&times;</button>
            <h3 class="modal-header">Kişi Düzenle / Edit Contact</h3>
            <div class="modal-form" id="editForm">
                <input type="hidden" id="editContactId" value="${contact.id}">
                <div>
                    <label>İsim / First Name</label>
                    <input type="text" id="editName" value="${escapeHtml(contact.name)}" required>
                </div>
                <div>
                    <label>Soyad / Surname</label>
                    <input type="text" id="editSurname" value="${escapeHtml(contact.surname)}" required>
                </div>
                <div>
                    <label>Telefon / Phone</label>
                    <input type="tel" id="editPhone" value="${escapeHtml(contact.phone)}">
                </div>
                <div>
                    <label>Email</label>
                    <input type="email" id="editEmail" value="${escapeHtml(contact.email)}">
                </div>
                <div>
                    <label>Adres / Address</label>
                    <input type="text" id="editAddress" value="${escapeHtml(contact.address)}">
                </div>
                <div class="modal-buttons">
                    <button class="btn-save" onclick="saveEditContact()">✓ Kaydet / Save</button>
                    <button class="btn-cancel" onclick="closeEditModal()">✕ İptal / Cancel</button>
                </div>
            </div>
        </div>
    `;

    // Modal'ı DOM'a ekle
    let modal = document.getElementById('editModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'editModal';
        modal.className = 'modal';
        document.body.appendChild(modal);
    }

    modal.innerHTML = modalHTML;
    modal.classList.add('active');
}

function closeEditModal() {
    const modal = document.getElementById('editModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

function saveEditContact() {
    const id = parseInt(document.getElementById('editContactId').value);
    const name = document.getElementById('editName').value;
    const surname = document.getElementById('editSurname').value;
    const phone = document.getElementById('editPhone').value;
    const email = document.getElementById('editEmail').value;
    const address = document.getElementById('editAddress').value;

    if (!name || !surname) {
        alert('İsim ve soyad zorunludur / Name and surname are required');
        return;
    }

    addressBook.updateContact(id, { name, surname, phone, email, address });
    closeEditModal();
    updateStats();
    showAll();
    showNotification('✓ Kişi güncellendi! / Updated!');
}

function updateStats() {
    const stats = addressBook.getIndexStats();
    document.getElementById('totalContacts').textContent = stats.totalContacts;
    document.getElementById('uniqueNames').textContent = stats.uniqueNames;
    document.getElementById('uniqueSurnames').textContent = stats.uniqueSurnames;
}

function showNotification(message) {
    // Basit bir notification göster
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #667eea;
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
        z-index: 2000;
        font-weight: 600;
        animation: slideInRight 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// CSS Animation Keyframes
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
