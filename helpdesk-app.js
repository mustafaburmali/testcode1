/**
 * Okul Yardım Masası - Frontend Application
 * School Help Desk - Frontend App
 */

// Global state
let helpdesk;
let currentUser = null;
let currentSection = 'dashboard';

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    // HelpDesk sistemi basit bir JavaScript object olarak oluştur
    helpdesk = new HelpDeskSystem();
    try { window.helpdesk = helpdesk; } catch (e) { }
    
    // Demo veri yükle
    if (helpdesk.teachers.size === 0) {
        loadDemoData();
    }

    // Event listeners
    document.getElementById('ticketForm')?.addEventListener('submit', createTicket);
    document.getElementById('teacherForm')?.addEventListener('submit', addTeacher);
    
    // Populate assignee options for new ticket
    populateAssigneeOptions();

    // Başlangıç
    login();
    updateDashboard();
    showSection('dashboard');
});

// ===== SESSION MANAGEMENT =====
function login() {
    const username = prompt('Kullanıcı Adı / Username:');
    if (!username) return;

    const password = prompt('Şifre / Password:');
    if (!password) return;

    const teachers = helpdesk.getAllTeachers();
    currentUser = teachers.find(t => 
        t.username === username && t.password === password
    );

    if (!currentUser) {
        alert('❌ Geçersiz kullanıcı adı veya şifre / Invalid username or password');
        currentUser = null;
        try { window.currentUser = null; } catch (e) { }
    } else {
        document.getElementById('userName').textContent = currentUser.getFullName();
        try { window.currentUser = currentUser; } catch (e) { }
    }
}

function logout() {
    if (confirm('Çıkış yapmak istediğinize emin misiniz? / Are you sure?')) {
        currentUser = null;
        try { window.currentUser = null; } catch (e) { }
        location.reload();
    }
}

// ===== SECTION MANAGEMENT =====
function showSection(sectionId) {
    // Tüm sections'ı gizle
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    
    // Seçilen section'ı göster
    const section = document.getElementById(sectionId);
    if (section) {
        section.classList.add('active');
        currentSection = sectionId;

        // Section'a göre veri yükle
        if (sectionId === 'dashboard') {
            updateDashboard();
        } else if (sectionId === 'tickets') {
            displayTickets('all');
        } else if (sectionId === 'create-ticket') {
            populateAssigneeOptions();
        } else if (sectionId === 'teachers') {
            displayTeachers();
        } else if (sectionId === 'reports') {
            generateReport();
        }
    }

    // Nav buttons'ı güncelle
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelector(`[onclick="showSection('${sectionId}')"]`)?.classList.add('active');
}

// ===== DASHBOARD =====
function updateDashboard() {
    const stats = helpdesk.getStatistics();
    const reports = helpdesk.getReports();
    
    document.getElementById('dashTotalTickets').textContent = reports.summary.totalTickets;
    document.getElementById('dashOpenTickets').textContent = reports.summary.openTickets;
    document.getElementById('dashAvgTime').textContent = reports.summary.totalTickets > 0 ? stats.avgResolutionTime : 0;
    document.getElementById('dashSLACompliance').textContent = stats.slaCompliance + '%';
    document.getElementById('dashTeacherCount').textContent = stats.totalTeachers;
    document.getElementById('dashSLAExceeded').textContent = reports.summary.slaExceeded;

    // Sidebar stats'ları güncelle
    document.getElementById('openCount').textContent = reports.summary.openTickets;
    document.getElementById('inProgressCount').textContent = reports.summary.inProgressTickets || 0;
    document.getElementById('closedCount').textContent = reports.summary.closedTickets;
    document.getElementById('slaCount').textContent = reports.summary.slaExceeded;

    // Beklemede talepler istatistiği
    const pendingCount = helpdesk.getPendingTickets().length;
    const pendingStatEl = document.getElementById('pendingCount');
    if (pendingStatEl) {
        pendingStatEl.textContent = pendingCount;
    }

    // Son talepler
    const recentTickets = helpdesk.getAllTickets()
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, 5);

    const recentDiv = document.getElementById('recentTickets');
    if (recentTickets.length === 0) {
        recentDiv.innerHTML = '<p style="color: #718096; text-align: center;">Talep bulunamadı / No tickets</p>';
    } else {
        recentDiv.innerHTML = recentTickets.map(t => createTicketCardHTML(t)).join('');
    }
}

// ===== TICKET OPERATIONS =====
function createTicket(e) {
    e.preventDefault();

    if (!currentUser) {
        alert('⚠️ Lütfen önce giriş yapın / Please login first');
        return;
    }

    const title = document.getElementById('ticketTitle')?.value?.trim();
    const description = document.getElementById('ticketDescription')?.value?.trim();
    const category = document.getElementById('ticketCategory')?.value;
    const priority = document.getElementById('ticketPriority')?.value;
    const assigneeVal = document.getElementById('ticketAssignee')?.value;
    const assignedTo = assigneeVal ? parseInt(assigneeVal) : null;
    const department = document.getElementById('ticketDepartment')?.value?.trim();

    // Validasyon
    if (!title) {
        alert('⚠️ Başlık boş bırakılamaz / Title cannot be empty');
        return;
    }

    if (!description) {
        alert('⚠️ Açıklama boş bırakılamaz / Description cannot be empty');
        return;
    }

    try {
        const ticket = helpdesk.createTicket(
            title,
            description,
            currentUser.id,
            assignedTo,
            priority,
            category,
            department
        );

        // Form'u temizle
        const form = document.getElementById('ticketForm');
        if (form) {
            form.reset();
        }

        // Success mesajı göster
        showNotification(`✓ Talep #${ticket.id} başarıyla oluşturuldu! / Ticket #${ticket.id} created successfully!`, 'success');
        
        // Talepler sayfasına git
        setTimeout(() => {
            showSection('tickets');
            displayTickets('all');
        }, 500);
    } catch (error) {
        showNotification('❌ Hata: ' + error.message, 'error');
    }
}

function displayTickets(status) {
    let tickets;
    
    if (status === 'all') {
        tickets = helpdesk.getAllTickets();
    } else {
        tickets = helpdesk.getTicketsByStatus(status);
    }

    // Filtreleri uygula
    const filterStatus = document.getElementById('filterStatus')?.value || '';
    const filterPriority = document.getElementById('filterPriority')?.value || '';

    if (filterStatus) {
        tickets = tickets.filter(t => t.status === filterStatus);
    }
    if (filterPriority) {
        tickets = tickets.filter(t => t.priority === filterPriority);
    }

    const ticketsDiv = document.getElementById('ticketsList');
    
    if (tickets.length === 0) {
        ticketsDiv.innerHTML = '<p style="color: #718096; text-align: center;">Talep bulunamadı / No tickets found</p>';
    } else {
        ticketsDiv.innerHTML = tickets
            .sort((a, b) => b.createdAt - a.createdAt)
            .map(t => createTicketCardHTML(t))
            .join('');
    }
}

function populateAssigneeOptions() {
    const select = document.getElementById('ticketAssignee');
    if (!select || !helpdesk) return;

    const teachers = helpdesk.getAllTeachers();
    // Preferred: technicians, managers, admin. But allow all.
    const candidates = teachers.filter(t => ['technician', 'manager', 'admin'].includes(t.role));

    const options = ['<option value="">Atanmamış / Unassigned</option>']
        .concat(candidates.map(t => `<option value="${t.id}">${escapeHtml(t.getFullName ? t.getFullName() : (t.name + ' ' + t.surname))} (${getRoleText(t.role)})</option>`));

    select.innerHTML = options.join('');
}

function createTicketCardHTML(ticket) {
    const creator = helpdesk.getTeacher(ticket.createdBy);
    const assigned = ticket.assignedTo ? helpdesk.getTeacher(ticket.assignedTo) : null;
    const delegated = ticket.delegatedTo ? helpdesk.getTeacher(ticket.delegatedTo) : null;

    const statusClass = `status-${ticket.status}`;
    const priorityClass = ticket.priority;
    const slaClass = ticket.isSLAExceeded() ? 'exceeded' : '';

    return `
        <div class="ticket-card ${priorityClass}" onclick="openTicketModal(${ticket.id})">
            <div class="ticket-header">
                <div>
                    <div class="ticket-title">#${ticket.id} - ${escapeHtml(ticket.title)}</div>
                    <span class="ticket-badge ${statusClass}">${getStatusText(ticket.status)}</span>
                    <span class="ticket-badge" style="background: ${getPriorityColor(ticket.priority)}20; color: ${getPriorityColor(ticket.priority)};">
                        ${getPriorityText(ticket.priority)}
                    </span>
                </div>
            </div>
            
            <div class="ticket-meta">
                <div><strong>Açan:</strong> ${creator ? creator.getFullName() : 'Unknown'}</div>
                <div><strong>Atanan:</strong> ${assigned ? assigned.getFullName() : 'Atanmamış'}</div>
            </div>

            ${delegated ? `<div class="ticket-meta"><strong>Delege:</strong> ${delegated.getFullName()}</div>` : ''}

            <div class="ticket-description">${escapeHtml(ticket.description.substring(0, 100))}...</div>
            
            <div class="ticket-footer">
                <span class="ticket-sla ${slaClass}">⏱ ${ticket.getTimeRemaining()}</span>
                <span style="font-size: 12px; color: #718096;">${formatDate(ticket.createdAt)}</span>
            </div>
        </div>
    `;
}

function openTicketModal(ticketId) {
    const ticket = helpdesk.getTicket(ticketId);
    if (!ticket) return;

    const creator = helpdesk.getTeacher(ticket.createdBy);
    const assigned = ticket.assignedTo ? helpdesk.getTeacher(ticket.assignedTo) : null;
    const delegated = ticket.delegatedTo ? helpdesk.getTeacher(ticket.delegatedTo) : null;

    let pendingSection = '';
    if (ticket.status === 'pending') {
        const pendingDays = helpdesk.getTicketPendingDays(ticket);
        pendingSection = `
            <h3 style="margin-top: 20px; color: #f59e0b;">⏸ Beklemede Bilgisi / Pending Information</h3>
            <div style="background: #fef3c7; padding: 12px; border-radius: 6px; color: #92400e; border-left: 4px solid #f59e0b;">
                <strong>Neden / Reason:</strong> ${escapeHtml(ticket.pendingReason || 'Belirtilmemiş')}<br/>
                <strong>Bekleme Süresi:</strong> ${pendingDays} gün<br/>
                <strong>Başlama Tarihi:</strong> ${formatDate(new Date(ticket.pendingStartDate))}<br/>
                <strong>Hedef Tarih:</strong> ${formatDate(new Date(ticket.pendingDueDate))}
            </div>
        `;
    }

    const detailHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <h2>#${ticket.id} - ${escapeHtml(ticket.title)}</h2>
            <span class="ticket-badge status-${ticket.status}">${getStatusText(ticket.status)}</span>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px;">
            <div>
                <strong>Kategori:</strong> ${ticket.category}
            </div>
            <div>
                <strong>Bölüm:</strong> ${ticket.department || 'Belirtilmemiş'}
            </div>
            <div>
                <strong>Açan:</strong> ${creator ? creator.getFullName() : 'Unknown'}
            </div>
            <div>
                <strong>Atanan:</strong> ${assigned ? assigned.getFullName() : 'Atanmamış'}
            </div>
            ${delegated ? `<div><strong>Delege:</strong> ${delegated.getFullName()}</div>` : ''}
            <div>
                <strong>Öncelik:</strong> 
                <span style="background: ${getPriorityColor(ticket.priority)}20; color: ${getPriorityColor(ticket.priority)}; padding: 2px 6px; border-radius: 3px;">
                    ${getPriorityText(ticket.priority)}
                </span>
            </div>
        </div>

        <h3>Açıklama / Description</h3>
        <p>${escapeHtml(ticket.description)}</p>

        ${pendingSection}

        <h3 style="margin-top: 20px;">SLA Bilgisi</h3>
        <div style="background: ${ticket.isSLAExceeded() ? '#fef2f2' : '#f0f9ff'}; padding: 12px; border-radius: 6px; color: ${ticket.isSLAExceeded() ? '#991b1b' : '#0369a1'};">
            <strong>⏱ ${ticket.getTimeRemaining()}</strong>
            <br/>
            Hedef: ${formatDate(ticket.slaDeadline)}
        </div>

        <h3 style="margin-top: 20px;">İşlemler / Actions</h3>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
            ${ticket.status === 'open' ? `
                <button class="btn btn-primary" onclick="changeTicketStatus(${ticket.id}, 'in-progress')">🔄 Başla / Start</button>
                <button class="btn btn-warning" onclick="openPendingModal(${ticket.id})">⏸ Beklet / Put on Hold</button>
            ` : ticket.status === 'in-progress' ? `
                <button class="btn btn-warning" onclick="openPendingModal(${ticket.id})">⏸ Beklet / Put on Hold</button>
                <button class="btn btn-primary" onclick="changeTicketStatus(${ticket.id}, 'closed')">✓ Kapat / Close</button>
            ` : ticket.status === 'pending' ? `
                <button class="btn btn-primary" onclick="resumeFromPending(${ticket.id})">▶️ Devam Et / Resume</button>
                <button class="btn btn-primary" onclick="changeTicketStatus(${ticket.id}, 'closed')">✓ Kapat / Close</button>
            ` : ''}
            <button class="btn btn-secondary" onclick="closeTicketModal()">Kapat / Close</button>
        </div>
    `;

    document.getElementById('ticketDetail').innerHTML = detailHTML;
    document.getElementById('ticketModal').classList.add('active');
}

function closeTicketModal() {
    document.getElementById('ticketModal').classList.remove('active');
}

function changeTicketStatus(ticketId, status) {
    try {
        helpdesk.updateTicketStatus(ticketId, status);
        showNotification('✓ Talep güncellendi / Ticket updated!', 'success');
        closeTicketModal();
        displayTickets(currentSection === 'tickets' ? document.getElementById('filterStatus')?.value || 'all' : 'all');
        updateDashboard();
    } catch (error) {
        showNotification('❌ Hata: ' + error.message, 'error');
    }
}

function openPendingModal(ticketId) {
    document.getElementById('pendingTicketId').value = ticketId;
    document.getElementById('pendingForm').reset();
    document.getElementById('pendingModal').classList.add('active');
}

function closePendingModal() {
    document.getElementById('pendingModal').classList.remove('active');
}

function setPendingTicket() {
    const ticketId = parseInt(document.getElementById('pendingTicketId').value);
    const reason = document.getElementById('pendingReason')?.value?.trim();
    const dueDate = document.getElementById('pendingDueDate')?.value;

    if (!reason) {
        showNotification('⚠️ Bekleme nedeni belirtiniz / Enter pending reason', 'error');
        return;
    }

    try {
        const dueDateObj = dueDate ? new Date(dueDate) : null;
        helpdesk.setPendingTicket(ticketId, reason, dueDateObj);
        showNotification('⏸ Talep beklemede alındı / Ticket put on hold', 'success');
        closePendingModal();
        closeTicketModal();
        displayTickets('all');
        updateDashboard();
    } catch (error) {
        showNotification('❌ Hata: ' + error.message, 'error');
    }
}

function resumeFromPending(ticketId) {
    try {
        helpdesk.resumeTicketFromPending(ticketId);
        showNotification('▶️ Talep devam ettiriliyor / Ticket resumed', 'success');
        closeTicketModal();
        displayTickets('all');
        updateDashboard();
    } catch (error) {
        showNotification('❌ Hata: ' + error.message, 'error');
    }
}

function filterTicketsByStatus(status) {
    // Tab buttons'ı güncelle
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    displayTickets(status);
}

function applyFilters() {
    displayTickets('all');
}

// ===== TEACHER MANAGEMENT =====
function displayTeachers() {
    const teachers = helpdesk.getAllTeachers();
    const teachersDiv = document.getElementById('teachersList');

    if (teachers.length === 0) {
        teachersDiv.innerHTML = '<p style="color: #718096; text-align: center;">Öğretmen bulunamadı / No teachers</p>';
    } else {
        teachersDiv.innerHTML = teachers.map(teacher => `
            <div class="teacher-card">
                <div class="teacher-avatar">${teacher.name[0]}${teacher.surname[0]}</div>
                <div class="teacher-name">${escapeHtml(teacher.getFullName())}</div>
                <div class="teacher-role">${getRoleText(teacher.role)}</div>
                <div class="teacher-info">📧 ${escapeHtml(teacher.email)}</div>
                ${teacher.phone ? `<div class="teacher-info">📱 ${escapeHtml(teacher.phone)}</div>` : ''}
                ${teacher.department ? `<div class="teacher-info">🏢 ${escapeHtml(teacher.department)}</div>` : ''}
                <button class="btn btn-secondary" style="margin-top: 12px; width: 100%;" onclick="deleteTeacher(${teacher.id})">
                    Sil / Delete
                </button>
            </div>
        `).join('');
    }
}

function openTeacherModal() {
    document.getElementById('teacherForm').reset();
    document.getElementById('teacherModal').classList.add('active');
}

function closeTeacherModal() {
    document.getElementById('teacherModal').classList.remove('active');
}

function addTeacher(e) {
    e.preventDefault();

    const name = document.getElementById('teacherName')?.value?.trim();
    const surname = document.getElementById('teacherSurname')?.value?.trim();
    const email = document.getElementById('teacherEmail')?.value?.trim();
    const phone = document.getElementById('teacherPhone')?.value?.trim();
    const department = document.getElementById('teacherDepartment')?.value?.trim();
    const username = document.getElementById('teacherUsername')?.value?.trim();
    const password = document.getElementById('teacherPassword')?.value;
    const role = document.getElementById('teacherRole')?.value;

    // Validasyon
    if (!name || !surname || !email || !username || !password) {
        alert('⚠️ İsim, soyad, email, kullanıcı adı ve şifre zorunludur / Name, surname, email, username and password are required');
        return;
    }

    try {
        helpdesk.addTeacher(name, surname, email, phone, department, role, username, password);
        showNotification(`✓ ${name} ${surname} başarıyla eklendi! / Added successfully!`, 'success');
        closeTeacherModal();
        displayTeachers();
        updateDashboard();
    } catch (error) {
        showNotification('❌ Hata: ' + error.message, 'error');
    }
}

function deleteTeacher(teacherId) {
    const teacher = helpdesk.getTeacher(teacherId);
    if (!teacher) return;

    // Require a logged-in user
    if (!currentUser) {
        alert('Lütfen önce giriş yapın / Please login first');
        return;
    }

    // Disallow deletion for technicians and regular users
    if (currentUser.role === 'technician' || currentUser.role === 'user') {
        alert('⚠️ Yetkiniz yok: Öğretmen silme işlemi için yönetici gerekli / You do not have permission to delete teachers');
        return;
    }

    if (confirm(`"${teacher.getFullName()}" silinecektir. Emin misiniz? / Are you sure?`)) {
        try {
            helpdesk.deleteTeacher(teacherId, currentUser.id);
            displayTeachers();
            showNotification('✓ Öğretmen silindi / Teacher deleted', 'success');
        } catch (err) {
            showNotification('❌ Hata: ' + err.message, 'error');
        }
    }
}

// ===== REPORTS =====
function generateReport() {
    const reports = helpdesk.getReports();

    // Status Chart
    displayChart('statusChart', {
        'Açık': reports.summary.openTickets,
        'Çalışılıyor': reports.summary.inProgressTickets || 0,
        'Beklemede': reports.summary.pendingTickets || 0,
        'Kapalı': reports.summary.closedTickets,
        'SLA Geçme': reports.summary.slaExceeded
    });

    // Priority Chart
    displayChart('priorityChart', {
        'Kritik': reports.byPriority.critical,
        'Yüksek': reports.byPriority.high,
        'Normal': reports.byPriority.normal,
        'Düşük': reports.byPriority.low
    });

    // Category Chart
    displayChart('categoryChart', {
        'Donanım': reports.byCategory.hardware,
        'Yazılım': reports.byCategory.software,
        'Ağ': reports.byCategory.network,
        'Hesap': reports.byCategory.account,
        'Diğer': reports.byCategory.other
    });

    // Technician Chart
    const techHTML = Object.entries(reports.byTechnician).map(([name, stats]) => `
        <div style="margin-bottom: 10px; padding-bottom: 10px; border-bottom: 1px solid #e2e8f0;">
            <strong>${escapeHtml(name)}</strong><br/>
            Toplam: ${stats.total} | Kapalı: ${stats.closed} | Açık: ${stats.open}
        </div>
    `).join('');
    
    document.getElementById('technicianChart').innerHTML = techHTML || '<p>Veri yok / No data</p>';

    // Detailed Stats Table
    displayDetailedStats(reports);
}

function displayChart(elementId, data) {
    const maxValue = Math.max(...Object.values(data), 1);
    const html = Object.entries(data).map(([label, value]) => {
        const percentage = (value / maxValue) * 100;
        return `
            <div style="margin-bottom: 10px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                    <strong>${label}</strong>
                    <span>${value}</span>
                </div>
                <div style="background: #e2e8f0; border-radius: 4px; height: 20px; overflow: hidden;">
                    <div style="background: linear-gradient(90deg, #667eea, #764ba2); width: ${percentage}%; height: 100%; transition: width 0.3s;"></div>
                </div>
            </div>
        `;
    }).join('');

    document.getElementById(elementId).innerHTML = html;
}

function displayDetailedStats(reports) {
    const deptStats = reports.departmentStats;
    
    const tableHTML = `
        <table>
            <thead>
                <tr>
                    <th>Bölüm / Department</th>
                    <th>Toplam / Total</th>
                    <th>Açık / Open</th>
                    <th>Kapalı / Closed</th>
                    <th>SLA Geçme</th>
                </tr>
            </thead>
            <tbody>
                ${Object.entries(deptStats).map(([dept, stats]) => `
                    <tr>
                        <td><strong>${escapeHtml(dept || 'Belirtilmemiş')}</strong></td>
                        <td>${stats.total}</td>
                        <td>${stats.open}</td>
                        <td>${stats.closed}</td>
                        <td style="color: ${stats.slaExceeded > 0 ? '#ef4444' : '#10b981'};">
                            ${stats.slaExceeded}
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;

    document.getElementById('detailedStats').innerHTML = tableHTML;
}

function quickSearch() {
    const query = document.getElementById('quickSearch').value.toLowerCase();
    if (!query) {
        alert('Arama sorgusu girin / Enter search query');
        return;
    }

    const allTickets = helpdesk.getAllTickets();
    const results = allTickets.filter(t => 
        t.title.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query) ||
        t.id.toString().includes(query)
    );

    const ticketsDiv = document.getElementById('ticketsList');
    if (results.length === 0) {
        ticketsDiv.innerHTML = '<p style="color: #718096; text-align: center;">Sonuç bulunamadı / No results found</p>';
    } else {
        ticketsDiv.innerHTML = results.map(t => createTicketCardHTML(t)).join('');
    }

    showSection('tickets');
}

// ===== UTILITIES =====
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : '#ef4444'};
        color: white;
        padding: 16px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        z-index: 2000;
        font-weight: 600;
        animation: slideInRight 0.3s ease;
        max-width: 400px;
    `;
    notification.textContent = message;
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

function formatDate(date) {
    return new Date(date).toLocaleDateString('tr-TR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function getStatusText(status) {
    const statuses = {
        'open': 'Açık',
        'in-progress': 'Çalışılıyor',
        'pending': 'Bekleme',
        'closed': 'Kapalı'
    };
    return statuses[status] || status;
}

function getPriorityText(priority) {
    const priorities = {
        'critical': 'Kritik',
        'high': 'Yüksek',
        'normal': 'Normal',
        'low': 'Düşük'
    };
    return priorities[priority] || priority;
}

function getPriorityColor(priority) {
    const colors = {
        'critical': '#ef4444',
        'high': '#f59e0b',
        'normal': '#667eea',
        'low': '#10b981'
    };
    return colors[priority] || '#667eea';
}

function getRoleText(role) {
    const roles = {
        'admin': 'Admin',
        'manager': 'Müdür',
        'technician': 'Teknisyen',
        'user': 'Kullanıcı'
    };
    return roles[role] || role;
}

function exportData() {
    // CSV-only export. Produce a single CSV file containing two sections: Teachers and Tickets.
    const data = {
        teachers: helpdesk.getAllTeachers(),
        tickets: helpdesk.getAllTickets(),
        exportDate: new Date().toISOString()
    };

    // Teachers section
    const teachers = data.teachers || [];
    const teacherHeaders = ['id','name','surname','email','phone','department','role','isActive'];
    const teacherRows = teachers.map(t => [t.id, t.name || '', t.surname || '', t.email || '', t.phone || '', t.department || '', t.role || '', t.isActive ? 'true' : 'false']);
    const teacherCsv = arrayToCSV(teacherHeaders, teacherRows);

    // Tickets section
    const tickets = data.tickets || [];
    const ticketHeaders = ['id','title','description','createdBy','assignedTo','delegatedTo','department','status','priority','category','createdAt','updatedAt','closedAt','pendingReason','pendingStartDate','pendingDueDate'];
    const ticketRows = tickets.map(tt => [
        tt.id,
        tt.title?.replace(/\r?\n/g, ' ') || '',
        tt.description?.replace(/\r?\n/g, ' ') || '',
        tt.createdBy || '',
        tt.assignedTo || '',
        tt.delegatedTo || '',
        tt.department || '',
        tt.status || '',
        tt.priority || '',
        tt.category || '',
        tt.createdAt ? new Date(tt.createdAt).toISOString() : '',
        tt.updatedAt ? new Date(tt.updatedAt).toISOString() : '',
        tt.closedAt ? new Date(tt.closedAt).toISOString() : '',
        tt.pendingReason || '',
        tt.pendingStartDate ? new Date(tt.pendingStartDate).toISOString() : '',
        tt.pendingDueDate ? new Date(tt.pendingDueDate).toISOString() : ''
    ]);
    const ticketCsv = arrayToCSV(ticketHeaders, ticketRows);

    // Combine with clear section separators
    const combined = [];
    combined.push('"=== Teachers ==="');
    combined.push(teacherCsv);
    combined.push('');
    combined.push('"=== Tickets ==="');
    combined.push(ticketCsv);

    const combinedCsv = combined.join('\r\n');

    // Prepend UTF-8 BOM so Excel handles Turkish characters correctly
    const bom = '\uFEFF';
    const blob = new Blob([bom + combinedCsv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `helpdesk-export-${new Date().getTime()}.csv`;
    link.click();

    showNotification('✅ CSV dosyası indirildi (UTF-8 BOM ile) / CSV exported with Turkish characters support', 'success');
}

function arrayToCSV(headers, rows) {
    const escapeCell = (cell) => {
        if (cell === null || cell === undefined) return '';
        const s = String(cell);
        if (s.includes('"') || s.includes(',') || s.includes('\n') || s.includes('\r')) {
            return '"' + s.replace(/"/g, '""') + '"';
        }
        return s;
    };

    const lines = [];
    lines.push(headers.join(','));
    rows.forEach(row => {
        lines.push(row.map(escapeCell).join(','));
    });
    return lines.join('\r\n');
}

function clearAllData() {
    if (confirm('TÜM VERİLER SİLİNECEK! / ALL DATA WILL BE DELETED! Are you sure?')) {
        localStorage.removeItem('helpdesk');
        location.reload();
    }
}

// ===== DEMO DATA =====
function loadDemoData() {
    // Add demo teachers
    helpdesk.addTeacher('Ahmet', 'Yılmaz', 'ahmet@school.com', '555-1234', 'Matematik', 'manager', 'ahmet', '1234');
    helpdesk.addTeacher('Fatma', 'Demir', 'fatma@school.com', '555-5678', 'Türkçe', 'technician', 'fatma', '1234');
    helpdesk.addTeacher('İbrahim', 'Kaya', 'ibrahim@school.com', '555-9012', 'İngilizce', 'technician', 'ibrahim', '1234');
    helpdesk.addTeacher('Ayşe', 'Çelik', 'ayse@school.com', '555-3456', 'Bilgisayar', 'technician', 'ayse', '1234');
    helpdesk.addTeacher('Mehmet', 'Özdemir', 'mehmet@school.com', '555-7890', 'Yönetim', 'admin', 'mehmet', '1234');

    // Add demo tickets
    const ticket1 = helpdesk.createTicket(
        'Bilgisayar açılmıyor',
        'Sınıf 10A\'daki bilgisayarlar başlatılamıyor. Lütfen kontrol edilsin.',
        1, null, 'critical', 'hardware', 'Bilgisayar Lab'
    );

    const ticket2 = helpdesk.createTicket(
        'İnternet bağlantısı yok',
        'Kütüphanede WiFi bağlantısı kesildi. Kullanıcılar bağlanamıyor.',
        2, null, 'high', 'network', 'Kütüphane'
    );

    const ticket3 = helpdesk.createTicket(
        'Yazıcı sorunu',
        'Okul yazıcısı kağıt algılamıyor.',
        3, null, 'normal', 'hardware', 'Kütüphane'
    );

    // Update some ticket statuses
    helpdesk.updateTicketStatus(ticket1.id, 'in-progress');
}
