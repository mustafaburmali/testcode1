/**
 * Okul Yardım Masası Sistemi
 * School Help Desk System
 */

class Teacher {
    constructor(id, name, surname, email, phone, department, role = 'user', username = '', password = '') {
        this.id = id;
        this.name = name;
        this.surname = surname;
        this.email = email;
        this.phone = phone;
        this.department = department;
        this.role = role; // 'admin', 'manager', 'technician', 'user'
        this.username = username;
        this.password = password;
        this.isActive = true;
    }

    getFullName() {
        return `${this.name} ${this.surname}`;
    }
}

class Ticket {
    constructor(id, title, description, createdBy, assignedTo = null, department = '') {
        this.id = id;
        this.title = title;
        this.description = description;
        this.createdBy = createdBy; // Teacher ID
        this.assignedTo = assignedTo; // Teacher ID
        this.department = department;
        this.status = 'open'; // 'open', 'in-progress', 'pending', 'closed'
        this.priority = 'normal'; // 'low', 'normal', 'high', 'critical'
        this.category = 'other'; // 'hardware', 'software', 'network', 'account', 'other'
        this.createdAt = new Date();
        this.updatedAt = new Date();
        this.closedAt = null;
        this.slaDeadline = this._calculateSLA();
        this.comments = [];
        this.attachments = [];
        this.delegatedTo = null; // Delegated technician
        this.pendingReason = null; // Bekleme nedeni
        this.pendingStartDate = null; // Beklemeye alındığı tarih
        this.pendingDueDate = null; // Beklemenin bitiş tarihi
    }

    _calculateSLA() {
        const deadline = new Date(this.createdAt);
        const priorityHours = {
            'critical': 2,
            'high': 4,
            'normal': 24,
            'low': 48
        };
        deadline.setHours(deadline.getHours() + priorityHours[this.priority]);
        return deadline;
    }

    updateSLA() {
        this.slaDeadline = this._calculateSLA();
    }

    addComment(authorId, text) {
        this.comments.push({
            id: Date.now(),
            authorId,
            text,
            createdAt: new Date()
        });
        this.updatedAt = new Date();
    }

    getStatus() {
        return this.status;
    }

    getTimeRemaining() {
        const now = new Date();
        const remaining = this.slaDeadline - now;
        if (remaining < 0) return 'SLA exceeded';
        const hours = Math.floor(remaining / (1000 * 60 * 60));
        const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
        return `${hours}h ${minutes}m`;
    }

    isSLAExceeded() {
        return new Date() > this.slaDeadline;
    }
}

class HelpDeskSystem {
    constructor() {
        this.teachers = new Map(); // ID -> Teacher
        this.tickets = new Map(); // ID -> Ticket
        this.nextTeacherId = 1;
        this.nextTicketId = 1;
        this.loadFromLocalStorage();
    }

    // ===== TEACHER MANAGEMENT =====
    addTeacher(name, surname, email, phone, department, role = 'user', username = '', password = '') {
        if (!name || !surname || !email) {
            throw new Error('İsim, soyad ve email zorunludur / Name, surname and email are required');
        }

        const teacher = new Teacher(
            this.nextTeacherId++,
            name.trim(),
            surname.trim(),
            email.trim(),
            phone || '',
            department || '',
            role,
            username.trim(),
            password
        );

        this.teachers.set(teacher.id, teacher);
        this.saveToLocalStorage();
        return teacher;
    }

    getTeacher(id) {
        return this.teachers.get(id) || null;
    }

    getAllTeachers() {
        return Array.from(this.teachers.values());
    }

    getTeachersByRole(role) {
        return Array.from(this.teachers.values()).filter(t => t.role === role);
    }

    getTeachersByDepartment(department) {
        return Array.from(this.teachers.values()).filter(t => t.department === department);
    }

    updateTeacher(id, updates) {
        const teacher = this.teachers.get(id);
        if (!teacher) {
            throw new Error('Öğretmen bulunamadı / Teacher not found');
        }

        Object.assign(teacher, updates);
        this.saveToLocalStorage();
        return teacher;
    }

    deleteTeacher(id, performingUserId = null) {
        // If performingUserId provided, enforce role-based permission
        if (performingUserId !== null) {
            const performingUser = this.getTeacher(performingUserId);
            if (!performingUser) {
                throw new Error('İşlemi yapan kullanıcı bulunamadı / Performing user not found');
            }
            const forbiddenRoles = ['technician', 'user'];
            if (forbiddenRoles.includes(performingUser.role)) {
                throw new Error('Bu işlemi yapmaya yetkiniz yok / You do not have permission to delete teachers');
            }
        }

        const deleted = this.teachers.delete(id);
        this.saveToLocalStorage();
        return deleted;
    }

    // ===== TICKET MANAGEMENT =====
    createTicket(title, description, createdByTeacherId, assignedTo = null, priority = 'normal', category = 'other', department = '') {
        if (!title || !description) {
            throw new Error('Başlık ve açıklama zorunludur / Title and description are required');
        }

        const teacher = this.getTeacher(createdByTeacherId);
        if (!teacher) {
            throw new Error('Talep açan öğretmen bulunamadı / Teacher not found');
        }

        // assignedTo may be null or a valid teacher id
        if (assignedTo && !this.getTeacher(assignedTo)) {
            throw new Error('Atanacak öğretmen bulunamadı / Assignee not found');
        }

        const ticket = new Ticket(this.nextTicketId++, title, description, createdByTeacherId, assignedTo, department);
        ticket.priority = priority;
        ticket.category = category;
        ticket.updateSLA();

        this.tickets.set(ticket.id, ticket);
        this.saveToLocalStorage();
        return ticket;
    }

    getTicket(id) {
        return this.tickets.get(id) || null;
    }

    getAllTickets() {
        return Array.from(this.tickets.values());
    }

    getTicketsByStatus(status) {
        return Array.from(this.tickets.values()).filter(t => t.status === status);
    }

    getTicketsByTeacher(teacherId, role = 'creator') {
        if (role === 'creator') {
            return Array.from(this.tickets.values()).filter(t => t.createdBy === teacherId);
        } else if (role === 'assigned') {
            return Array.from(this.tickets.values()).filter(t => t.assignedTo === teacherId);
        } else if (role === 'delegated') {
            return Array.from(this.tickets.values()).filter(t => t.delegatedTo === teacherId);
        }
        return [];
    }

    getTicketsByDepartment(department) {
        return Array.from(this.tickets.values()).filter(t => t.department === department);
    }

    assignTicket(ticketId, technicianId) {
        const ticket = this.getTicket(ticketId);
        const technician = this.getTeacher(technicianId);

        if (!ticket) throw new Error('Talep bulunamadı / Ticket not found');
        if (!technician) throw new Error('Teknisyen bulunamadı / Technician not found');

        ticket.assignedTo = technicianId;
        ticket.updatedAt = new Date();
        this.saveToLocalStorage();
        return ticket;
    }

    delegateTicket(ticketId, delegatedToId) {
        const ticket = this.getTicket(ticketId);
        if (!ticket) throw new Error('Talep bulunamadı / Ticket not found');

        ticket.delegatedTo = delegatedToId;
        ticket.updatedAt = new Date();
        this.saveToLocalStorage();
        return ticket;
    }

    updateTicketStatus(ticketId, status) {
        const ticket = this.getTicket(ticketId);
        if (!ticket) throw new Error('Talep bulunamadı / Ticket not found');

        ticket.status = status;
        ticket.updatedAt = new Date();

        if (status === 'closed') {
            ticket.closedAt = new Date();
        }

        this.saveToLocalStorage();
        return ticket;
    }

    setPendingTicket(ticketId, reason = '', dueDate = null) {
        const ticket = this.getTicket(ticketId);
        if (!ticket) throw new Error('Talep bulunamadı / Ticket not found');

        ticket.status = 'pending';
        ticket.pendingReason = reason || 'Belirtilmemiş / Not specified';
        ticket.pendingStartDate = new Date();
        ticket.pendingDueDate = dueDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 gün sonra
        ticket.updatedAt = new Date();
        this.saveToLocalStorage();
        return ticket;
    }

    resumeTicketFromPending(ticketId) {
        const ticket = this.getTicket(ticketId);
        if (!ticket) throw new Error('Talep bulunamadı / Ticket not found');

        ticket.status = 'in-progress';
        ticket.pendingReason = null;
        ticket.pendingStartDate = null;
        ticket.pendingDueDate = null;
        ticket.updatedAt = new Date();
        this.saveToLocalStorage();
        return ticket;
    }

    getPendingTickets() {
        return Array.from(this.tickets.values()).filter(t => t.status === 'pending');
    }

    getTicketPendingDays(ticket) {
        if (!ticket.pendingStartDate) return 0;
        const days = Math.floor((new Date() - new Date(ticket.pendingStartDate)) / (1000 * 60 * 60 * 24));
        return days;
    }

    updateTicketPriority(ticketId, priority) {
        const ticket = this.getTicket(ticketId);
        if (!ticket) throw new Error('Talep bulunamadı / Ticket not found');

        ticket.priority = priority;
        ticket.updateSLA();
        ticket.updatedAt = new Date();
        this.saveToLocalStorage();
        return ticket;
    }

    addCommentToTicket(ticketId, teacherId, comment) {
        const ticket = this.getTicket(ticketId);
        if (!ticket) throw new Error('Talep bulunamadı / Ticket not found');

        ticket.addComment(teacherId, comment);
        this.saveToLocalStorage();
        return ticket;
    }

    closeTicket(ticketId) {
        return this.updateTicketStatus(ticketId, 'closed');
    }

    // ===== REPORTING =====
    getReports() {
        const allTickets = this.getAllTickets();
        const teachers = this.getAllTeachers();

        return {
            summary: {
                totalTickets: allTickets.length,
                openTickets: allTickets.filter(t => t.status === 'open').length,
                inProgressTickets: allTickets.filter(t => t.status === 'in-progress').length,
                pendingTickets: allTickets.filter(t => t.status === 'pending').length,
                closedTickets: allTickets.filter(t => t.status === 'closed').length,
                slaExceeded: (function() {
                    const now = new Date();
                    return allTickets.filter(t => {
                        try {
                            const deadline = t.slaDeadline ? new Date(t.slaDeadline) : null;
                            const closedAt = t.closedAt ? new Date(t.closedAt) : null;
                            // Count if currently past deadline (and not closed before deadline)
                            const currentlyExceeded = deadline && deadline < now && t.status !== 'closed';
                            // Also count if ticket was closed after the deadline (closed late)
                            const closedLate = deadline && closedAt && closedAt > deadline;
                            return currentlyExceeded || closedLate;
                        } catch (e) {
                            return false;
                        }
                    }).length;
                })(),
            },
            byPriority: {
                critical: allTickets.filter(t => t.priority === 'critical').length,
                high: allTickets.filter(t => t.priority === 'high').length,
                normal: allTickets.filter(t => t.priority === 'normal').length,
                low: allTickets.filter(t => t.priority === 'low').length,
            },
            byCategory: {
                hardware: allTickets.filter(t => t.category === 'hardware').length,
                software: allTickets.filter(t => t.category === 'software').length,
                network: allTickets.filter(t => t.category === 'network').length,
                account: allTickets.filter(t => t.category === 'account').length,
                other: allTickets.filter(t => t.category === 'other').length,
            },
            byDepartment: this._getTicketsByDepartment(allTickets),
            byTechnician: this._getTicketsByTechnician(allTickets, teachers),
            averageResolutionTime: this._getAverageResolutionTime(allTickets),
            departmentStats: this._getDepartmentStats(allTickets),
        };
    }

    _getTicketsByDepartment(tickets) {
        const result = {};
        tickets.forEach(ticket => {
            if (!result[ticket.department]) {
                result[ticket.department] = 0;
            }
            result[ticket.department]++;
        });
        return result;
    }

    _getTicketsByTechnician(tickets, teachers) {
        const result = {};
        tickets.forEach(ticket => {
            if (ticket.assignedTo) {
                const tech = teachers.find(t => t.id === ticket.assignedTo);
                const techName = tech ? tech.getFullName() : 'Unassigned';
                if (!result[techName]) {
                    result[techName] = { total: 0, closed: 0, open: 0 };
                }
                result[techName].total++;
                if (ticket.status === 'closed') result[techName].closed++;
                if (ticket.status === 'open') result[techName].open++;
            }
        });
        return result;
    }

    _getAverageResolutionTime(tickets) {
        const closedTickets = tickets.filter(t => t.status === 'closed' && t.closedAt);
        if (closedTickets.length === 0) return 0;

        const totalTime = closedTickets.reduce((sum, ticket) => {
            return sum + (ticket.closedAt - ticket.createdAt);
        }, 0);

        const averageMs = totalTime / closedTickets.length;
        const hours = Math.floor(averageMs / (1000 * 60 * 60));
        return hours;
    }

    _getDepartmentStats(tickets) {
        const result = {};
        tickets.forEach(ticket => {
            if (!result[ticket.department]) {
                result[ticket.department] = {
                    total: 0, open: 0, closed: 0, slaExceeded: 0
                };
            }
            result[ticket.department].total++;
            if (ticket.status === 'open') result[ticket.department].open++;
            if (ticket.status === 'closed') result[ticket.department].closed++;
            try {
                const deadline = ticket.slaDeadline ? new Date(ticket.slaDeadline) : null;
                const closedAt = ticket.closedAt ? new Date(ticket.closedAt) : null;
                const currentlyExceeded = deadline && deadline < new Date() && ticket.status !== 'closed';
                const closedLate = deadline && closedAt && closedAt > deadline;
                if (currentlyExceeded || closedLate) result[ticket.department].slaExceeded++;
            } catch (e) {
                // ignore parsing errors
            }
        });
        return result;
    }

    // ===== STORAGE =====
    saveToLocalStorage() {
        const data = {
            teachers: Array.from(this.teachers.values()),
            tickets: Array.from(this.tickets.values()),
            nextTeacherId: this.nextTeacherId,
            nextTicketId: this.nextTicketId
        };
        localStorage.setItem('helpdesk', JSON.stringify(data));
    }

    loadFromLocalStorage() {
        const data = localStorage.getItem('helpdesk');
        if (data) {
            try {
                const parsed = JSON.parse(data);
                
                if (parsed.teachers && Array.isArray(parsed.teachers)) {
                    parsed.teachers.forEach(t => {
                        this.teachers.set(t.id, Object.assign(new Teacher(t.id, '', '', '', '', ''), t));
                    });
                }

                if (parsed.tickets && Array.isArray(parsed.tickets)) {
                    parsed.tickets.forEach(tk => {
                        const ticket = new Ticket(tk.id, tk.title, tk.description, tk.createdBy, tk.assignedTo);
                        Object.assign(ticket, tk);
                        ticket.createdAt = new Date(tk.createdAt);
                        ticket.updatedAt = new Date(tk.updatedAt);
                        if (tk.closedAt) ticket.closedAt = new Date(tk.closedAt);
                        // Parse SLA deadline if present; otherwise recompute from priority/createdAt
                        ticket.slaDeadline = tk.slaDeadline ? new Date(tk.slaDeadline) : null;
                        if (!ticket.slaDeadline || isNaN(ticket.slaDeadline.getTime())) {
                            try {
                                ticket.updateSLA();
                            } catch (e) {
                                // ignore if updateSLA fails
                            }
                        }
                        this.tickets.set(ticket.id, ticket);
                    });
                }

                this.nextTeacherId = parsed.nextTeacherId || 1;
                this.nextTicketId = parsed.nextTicketId || 1;
            } catch (e) {
                console.error('LocalStorage yükleme hatası:', e);
            }
        }
    }

    // ===== STATISTICS =====
    getStatistics() {
        const allTickets = this.getAllTickets();
        return {
            totalTeachers: this.teachers.size,
            totalTickets: allTickets.length,
            avgResolutionTime: this._getAverageResolutionTime(allTickets),
            slaCompliance: this._getSLACompliance(allTickets),
            mostCommonCategory: this._getMostCommonCategory(allTickets),
        };
    }

    _getSLACompliance(tickets) {
        const closedTickets = tickets.filter(t => t.status === 'closed');
        if (closedTickets.length === 0) return 100;
        
        const compliant = closedTickets.filter(t => !t.isSLAExceeded()).length;
        return Math.round((compliant / closedTickets.length) * 100);
    }

    _getMostCommonCategory(tickets) {
        const categories = {};
        tickets.forEach(t => {
            categories[t.category] = (categories[t.category] || 0) + 1;
        });
        
        return Object.keys(categories).reduce((a, b) => 
            categories[a] > categories[b] ? a : b, 'other'
        );
    }
}

module.exports = HelpDeskSystem;
