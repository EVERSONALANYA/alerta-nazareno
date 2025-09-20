/**
 * Módulo de Autenticación y Gestión de Usuarios
 * Sistema de Análisis Geoespacial - Jesús Nazareno
 */

class AuthManager {
    constructor() {
        this.currentUser = null;
        this.users = this.loadUsers();
        this.sessionTimeout = 30 * 60 * 1000; // 30 minutos
        this.sessionTimer = null;
        this.init();
    }

    init() {
        this.checkExistingSession();
        this.setupEventListeners();
        this.createDefaultUsers();
    }

    // Crear usuarios por defecto si no existen
    createDefaultUsers() {
        if (this.users.length === 0) {
            this.users = [
                {
                    id: 1,
                    username: 'admin',
                    password: this.hashPassword('admin123'),
                    role: 'administrador',
                    fullName: 'Administrador del Sistema',
                    email: 'admin@jesusnazareno.gob.pe',
                    active: true,
                    createdAt: new Date().toISOString(),
                    lastLogin: null
                },
                {
                    id: 2,
                    username: 'operador1',
                    password: this.hashPassword('operador123'),
                    role: 'operador',
                    fullName: 'Juan Pérez García',
                    email: 'jperez@jesusnazereno.gob.pe',
                    active: true,
                    createdAt: new Date().toISOString(),
                    lastLogin: null
                },
                {
                    id: 3,
                    username: 'operador2',
                    password: this.hashPassword('operador456'),
                    role: 'operador',
                    fullName: 'María López Huamán',
                    email: 'mlopez@jesusnazereno.gob.pe',
                    active: true,
                    createdAt: new Date().toISOString(),
                    lastLogin: null
                }
            ];
            this.saveUsers();
        }
    }

    setupEventListeners() {
        const loginForm = document.getElementById('loginForm');
        const logoutBtn = document.getElementById('logoutBtn');

        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.logout());
        }

        // Detectar inactividad del usuario
        this.setupInactivityDetection();
    }

    setupInactivityDetection() {
        let inactivityTimer;
        const resetTimer = () => {
            clearTimeout(inactivityTimer);
            if (this.currentUser) {
                inactivityTimer = setTimeout(() => {
                    this.showNotification('Sesión expirada por inactividad', 'warning');
                    this.logout();
                }, this.sessionTimeout);
            }
        };

        // Eventos que resetean el timer de inactividad
        ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'].forEach(event => {
            document.addEventListener(event, resetTimer, true);
        });

        resetTimer();
    }

    async handleLogin(event) {
        event.preventDefault();
        
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;

        if (!username || !password) {
            this.showNotification('Por favor, complete todos los campos', 'error');
            return;
        }

        // Simular delay de autenticación
        const loginBtn = event.target.querySelector('button[type="submit"]');
        const originalText = loginBtn.innerHTML;
        loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Verificando...';
        loginBtn.disabled = true;

        try {
            await new Promise(resolve => setTimeout(resolve, 1000));

            const user = this.authenticateUser(username, password);
            
            if (user) {
                this.loginUser(user);
                this.showNotification(`Bienvenido, ${user.fullName}`, 'success');
                this.showMainApp();
                this.logUserAction('login', `Usuario ${username} inició sesión`);
            } else {
                this.showNotification('Credenciales incorrectas', 'error');
                this.logUserAction('failed_login', `Intento fallido de login para ${username}`);
            }
        } catch (error) {
            this.showNotification('Error en el servidor', 'error');
            console.error('Login error:', error);
        } finally {
            loginBtn.innerHTML = originalText;
            loginBtn.disabled = false;
        }
    }

    authenticateUser(username, password) {
        const hashedPassword = this.hashPassword(password);
        const user = this.users.find(u => 
            u.username === username && 
            u.password === hashedPassword && 
            u.active
        );

        if (user) {
            // Actualizar último login
            user.lastLogin = new Date().toISOString();
            this.saveUsers();
        }

        return user;
    }

    loginUser(user) {
        this.currentUser = {
            id: user.id,
            username: user.username,
            role: user.role,
            fullName: user.fullName,
            email: user.email,
            loginTime: new Date().toISOString()
        };

        // Guardar sesión en localStorage
        localStorage.setItem('currentSession', JSON.stringify({
            user: this.currentUser,
            timestamp: Date.now()
        }));

        this.updateUIForUser();
    }

    logout() {
        if (this.currentUser) {
            this.logUserAction('logout', `Usuario ${this.currentUser.username} cerró sesión`);
        }

        this.currentUser = null;
        localStorage.removeItem('currentSession');
        
        // Limpiar timers
        if (this.sessionTimer) {
            clearTimeout(this.sessionTimer);
        }

        this.showLoginScreen();
        this.showNotification('Sesión cerrada correctamente', 'success');
    }

    checkExistingSession() {
        const session = localStorage.getItem('currentSession');
        if (session) {
            try {
                const sessionData = JSON.parse(session);
                const sessionAge = Date.now() - sessionData.timestamp;
                
                // Verificar si la sesión no ha expirado
                if (sessionAge < this.sessionTimeout) {
                    this.currentUser = sessionData.user;
                    this.updateUIForUser();
                    this.showMainApp();
                } else {
                    localStorage.removeItem('currentSession');
                    this.showNotification('Sesión expirada', 'warning');
                }
            } catch (error) {
                localStorage.removeItem('currentSession');
                console.error('Error al verificar sesión:', error);
            }
        }
    }

    updateUIForUser() {
        const currentUserSpan = document.getElementById('currentUser');
        const userRoleSpan = document.getElementById('userRole');
        const adminOnlyElements = document.querySelectorAll('.admin-only');

        if (currentUserSpan) {
            currentUserSpan.textContent = this.currentUser.fullName;
        }

        if (userRoleSpan) {
            userRoleSpan.textContent = this.currentUser.role.charAt(0).toUpperCase() + 
                                      this.currentUser.role.slice(1);
            userRoleSpan.className = `role-badge ${this.currentUser.role}`;
        }

        // Mostrar/ocultar elementos según el rol
        adminOnlyElements.forEach(element => {
            if (this.currentUser.role === 'administrador') {
                element.style.display = 'flex';
            } else {
                element.style.display = 'none';
            }
        });
    }

    showLoginScreen() {
        document.getElementById('loginScreen').style.display = 'flex';
        document.getElementById('mainApp').style.display = 'none';
        
        // Limpiar formulario
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.reset();
        }
    }

    showMainApp() {
        document.getElementById('loginScreen').style.display = 'none';
        document.getElementById('mainApp').style.display = 'grid';
    }

    // Gestión de usuarios (solo para administradores)
    createUser(userData) {
        if (!this.isAdmin()) {
            throw new Error('No tiene permisos para crear usuarios');
        }

        const newUser = {
            id: Math.max(...this.users.map(u => u.id)) + 1,
            username: userData.username,
            password: this.hashPassword(userData.password),
            role: userData.role,
            fullName: userData.fullName,
            email: userData.email,
            active: true,
            createdAt: new Date().toISOString(),
            lastLogin: null
        };

        this.users.push(newUser);
        this.saveUsers();
        this.logUserAction('create_user', `Usuario ${userData.username} creado`);
        
        return newUser;
    }

    updateUser(userId, userData) {
        if (!this.isAdmin() && this.currentUser.id !== userId) {
            throw new Error('No tiene permisos para modificar este usuario');
        }

        const userIndex = this.users.findIndex(u => u.id === userId);
        if (userIndex === -1) {
            throw new Error('Usuario no encontrado');
        }

        const user = this.users[userIndex];
        
        // Actualizar campos permitidos
        if (userData.fullName) user.fullName = userData.fullName;
        if (userData.email) user.email = userData.email;
        if (userData.password) user.password = this.hashPassword(userData.password);
        
        // Solo admin puede cambiar rol y estado
        if (this.isAdmin()) {
            if (userData.role) user.role = userData.role;
            if (userData.active !== undefined) user.active = userData.active;
        }

        this.saveUsers();
        this.logUserAction('update_user', `Usuario ${user.username} actualizado`);
        
        return user;
    }

    deleteUser(userId) {
        if (!this.isAdmin()) {
            throw new Error('No tiene permisos para eliminar usuarios');
        }

        if (userId === this.currentUser.id) {
            throw new Error('No puede eliminar su propio usuario');
        }

        const userIndex = this.users.findIndex(u => u.id === userId);
        if (userIndex === -1) {
            throw new Error('Usuario no encontrado');
        }

        const user = this.users[userIndex];
        this.users.splice(userIndex, 1);
        this.saveUsers();
        this.logUserAction('delete_user', `Usuario ${user.username} eliminado`);
    }

    changePassword(currentPassword, newPassword) {
        if (!this.currentUser) {
            throw new Error('No hay sesión activa');
        }

        const user = this.users.find(u => u.id === this.currentUser.id);
        if (!user) {
            throw new Error('Usuario no encontrado');
        }

        if (user.password !== this.hashPassword(currentPassword)) {
            throw new Error('Contraseña actual incorrecta');
        }

        user.password = this.hashPassword(newPassword);
        this.saveUsers();
        this.logUserAction('change_password', 'Contraseña cambiada');
        
        this.showNotification('Contraseña actualizada correctamente', 'success');
    }

    // Utilidades
    isAdmin() {
        return this.currentUser && this.currentUser.role === 'administrador';
    }

    isOperator() {
        return this.currentUser && this.currentUser.role === 'operador';
    }

    hasPermission(action) {
        if (!this.currentUser) return false;

        const permissions = {
            'administrador': ['all'],
            'operador': ['view_incidents', 'create_incidents', 'edit_incidents', 'view_reports']
        };

        const userPermissions = permissions[this.currentUser.role] || [];
        return userPermissions.includes('all') || userPermissions.includes(action);
    }

    hashPassword(password) {
        // Implementación simple de hash (en producción usar bcrypt o similar)
        let hash = 0;
        for (let i = 0; i < password.length; i++) {
            const char = password.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convertir a 32bit integer
        }
        return hash.toString();
    }

    loadUsers() {
        const users = localStorage.getItem('systemUsers');
        return users ? JSON.parse(users) : [];
    }

    saveUsers() {
        localStorage.setItem('systemUsers', JSON.stringify(this.users));
    }

    logUserAction(action, description) {
        const logs = JSON.parse(localStorage.getItem('userLogs') || '[]');
        logs.push({
            id: Date.now(),
            userId: this.currentUser ? this.currentUser.id : null,
            username: this.currentUser ? this.currentUser.username : 'system',
            action: action,
            description: description,
            timestamp: new Date().toISOString(),
            ip: 'localhost' // En producción obtener IP real
        });

        // Mantener solo los últimos 1000 logs
        if (logs.length > 1000) {
            logs.splice(0, logs.length - 1000);
        }

        localStorage.setItem('userLogs', JSON.stringify(logs));
    }

    getUserLogs(limit = 50) {
        const logs = JSON.parse(localStorage.getItem('userLogs') || '[]');
        return logs.slice(-limit).reverse();
    }

    showNotification(message, type = 'info') {
        // Remover notificaciones existentes
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(n => n.remove());

        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);

        // Auto-remover después de 5 segundos
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 5000);
    }

    // Métodos para obtener información del usuario actual
    getCurrentUser() {
        return this.currentUser;
    }

    getAllUsers() {
        if (!this.isAdmin()) {
            throw new Error('No tiene permisos para ver todos los usuarios');
        }
        return this.users.map(user => ({
            ...user,
            password: undefined // No exponer contraseñas
        }));
    }
}

// Inicializar el gestor de autenticación cuando se carga la página
let authManager;

document.addEventListener('DOMContentLoaded', () => {
    authManager = new AuthManager();
    
    // Hacer disponible globalmente para otros módulos
    window.authManager = authManager;
});

// Exportar para uso en otros módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AuthManager;
}
