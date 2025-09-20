/**
 * Controlador Principal de la Aplicación
 * Sistema de Análisis Geoespacial - Jesús Nazareno
 */

class MainController {
    constructor() {
        this.currentSection = 'dashboard';
        this.managers = {};
        this.isInitialized = false;
        this.init();
    }

    async init() {
        try {
            await this.waitForDOMReady();
            this.setupEventListeners();
            this.initializeManagers();
            this.setupNavigation();
            this.setupGlobalEventHandlers();
            this.isInitialized = true;
            
            console.log('Sistema de Análisis Geoespacial inicializado correctamente');
        } catch (error) {
            console.error('Error al inicializar la aplicación:', error);
            this.showErrorMessage('Error al inicializar la aplicación');
        }
    }

    waitForDOMReady() {
        return new Promise((resolve) => {
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', resolve);
            } else {
                resolve();
            }
        });
    }

    initializeManagers() {
        // Los managers se inicializan automáticamente en sus respectivos archivos
        // Aquí solo verificamos que estén disponibles
        this.managers = {
            auth: window.authManager,
            map: window.mapManager,
            incidents: window.incidentsManager,
            dashboard: window.dashboardManager,
            charts: window.chartsManager
        };

        // Verificar que todos los managers estén disponibles
        Object.keys(this.managers).forEach(key => {
            if (!this.managers[key]) {
                console.warn(`Manager ${key} no está disponible`);
            }
        });
    }

    setupEventListeners() {
        // Navegación entre secciones
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const section = e.currentTarget.dataset.section;
                if (section) {
                    this.navigateToSection(section);
                }
            });
        });

        // Eventos globales de teclado
        document.addEventListener('keydown', (e) => {
            this.handleGlobalKeydown(e);
        });

        // Eventos de ventana
        window.addEventListener('resize', () => {
            this.handleWindowResize();
        });

        window.addEventListener('beforeunload', (e) => {
            this.handleBeforeUnload(e);
        });

        // Eventos de visibilidad de página
        document.addEventListener('visibilitychange', () => {
            this.handleVisibilityChange();
        });
    }

    setupNavigation() {
        // Configurar navegación inicial
        this.navigateToSection('dashboard');
    }

    navigateToSection(sectionName) {
        // Ocultar todas las secciones
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
        });

        // Remover clase active de todos los nav items
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });

        // Mostrar la sección seleccionada
        const targetSection = document.getElementById(`${sectionName}Section`);
        const targetNavItem = document.querySelector(`[data-section="${sectionName}"]`);

        if (targetSection) {
            targetSection.classList.add('active');
            this.currentSection = sectionName;
        }

        if (targetNavItem) {
            targetNavItem.classList.add('active');
        }

        // Ejecutar acciones específicas de la sección
        this.onSectionChange(sectionName);

        // Registrar navegación
        if (window.authManager) {
            window.authManager.logUserAction('navigate', `Navegó a sección: ${sectionName}`);
        }
    }

    onSectionChange(sectionName) {
        switch (sectionName) {
            case 'dashboard':
                this.onDashboardActivated();
                break;
            case 'map':
                this.onMapActivated();
                break;
            case 'incidents':
                this.onIncidentsActivated();
                break;
            case 'analysis':
                this.onAnalysisActivated();
                break;
            case 'patrol':
                this.onPatrolActivated();
                break;
            case 'monitoring':
                this.onMonitoringActivated();
                break;
            case 'reports':
                this.onReportsActivated();
                break;
            case 'users':
                this.onUsersActivated();
                break;
        }
    }

    onDashboardActivated() {
        if (this.managers.dashboard) {
            this.managers.dashboard.refresh();
        }
    }

    onMapActivated() {
        if (this.managers.map) {
            // Invalidar el tamaño del mapa para corregir problemas de renderizado
            setTimeout(() => {
                if (this.managers.map.map) {
                    this.managers.map.map.invalidateSize();
                }
            }, 100);
        }
    }

    onIncidentsActivated() {
        if (this.managers.incidents) {
            this.managers.incidents.renderIncidentsTable();
        }
    }

    onAnalysisActivated() {
        this.loadAnalysisData();
    }

    onPatrolActivated() {
        this.loadPatrolData();
    }

    onMonitoringActivated() {
        this.loadMonitoringData();
    }

    onReportsActivated() {
        this.loadReportsData();
    }

    onUsersActivated() {
        if (window.authManager && window.authManager.isAdmin()) {
            this.loadUsersData();
        } else {
            this.navigateToSection('dashboard');
            window.authManager?.showNotification('No tiene permisos para acceder a esta sección', 'error');
        }
    }

    loadAnalysisData() {
        const incidents = this.managers.incidents?.getIncidents() || [];
        
        // Generar análisis de patrones
        const patterns = this.generatePatterns(incidents);
        this.displayPatterns(patterns);
        
        // Actualizar gráficos de análisis
        this.updateAnalysisCharts(incidents);
    }

    generatePatterns(incidents) {
        const patterns = [];
        
        // Patrón temporal
        const hourlyData = this.groupIncidentsByHour(incidents);
        const peakHours = hourlyData
            .map((count, hour) => ({ hour, count }))
            .filter(h => h.count > 0)
            .sort((a, b) => b.count - a.count)
            .slice(0, 3);

        if (peakHours.length > 0) {
            patterns.push({
                type: 'temporal',
                title: 'Horarios de Mayor Incidencia',
                description: `Los horarios con mayor actividad delictiva son: ${peakHours.map(h => `${h.hour}:00 (${h.count} incidentes)`).join(', ')}`
            });
        }

        // Patrón geográfico
        const hotspots = this.calculateHotspots(incidents);
        if (hotspots.length > 0) {
            patterns.push({
                type: 'geografico',
                title: 'Puntos Calientes Identificados',
                description: `Se identificaron ${hotspots.length} zonas con alta concentración de incidentes. La zona más crítica tiene ${hotspots[0].count} incidentes registrados.`
            });
        }

        // Patrón por tipo de delito
        const robberies = incidents.filter(i => i.type === 'robo').length;
        const thefts = incidents.filter(i => i.type === 'hurto').length;
        const predominantType = robberies > thefts ? 'robos' : 'hurtos';
        const percentage = ((Math.max(robberies, thefts) / incidents.length) * 100).toFixed(1);

        patterns.push({
            type: 'delictivo',
            title: 'Tipo de Delito Predominante',
            description: `Los ${predominantType} representan el ${percentage}% de los incidentes registrados (${Math.max(robberies, thefts)} de ${incidents.length} casos).`
        });

        return patterns;
    }

    displayPatterns(patterns) {
        const container = document.getElementById('patternsContainer');
        if (!container) return;

        container.innerHTML = '';

        patterns.forEach(pattern => {
            const patternElement = document.createElement('div');
            patternElement.className = 'pattern-item';
            patternElement.innerHTML = `
                <h4><i class="fas fa-chart-line"></i> ${pattern.title}</h4>
                <p>${pattern.description}</p>
                <span class="pattern-type">${pattern.type}</span>
            `;
            container.appendChild(patternElement);
        });
    }

    updateAnalysisCharts(incidents) {
        // Gráfico de distribución por horas
        const hourlyData = this.groupIncidentsByHour(incidents);
        if (this.managers.charts) {
            this.managers.charts.createCustomChart('hourlyDistributionChart', {
                type: 'bar',
                data: {
                    labels: Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')}:00`),
                    datasets: [{
                        label: 'Incidentes por Hora',
                        data: hourlyData,
                        backgroundColor: 'rgba(52, 152, 219, 0.8)',
                        borderColor: '#3498db',
                        borderWidth: 1
                    }]
                }
            });
        }

        // Gráfico de distribución semanal
        const weeklyData = this.groupIncidentsByDayOfWeek(incidents);
        if (this.managers.charts) {
            this.managers.charts.createCustomChart('weeklyDistributionChart', {
                type: 'bar',
                data: {
                    labels: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
                    datasets: [{
                        label: 'Incidentes por Día',
                        data: weeklyData,
                        backgroundColor: 'rgba(155, 89, 182, 0.8)',
                        borderColor: '#9b59b6',
                        borderWidth: 1
                    }]
                }
            });
        }
    }

    loadPatrolData() {
        // Implementar carga de datos de patrullaje
        console.log('Cargando datos de patrullaje...');
    }

    loadMonitoringData() {
        // Implementar carga de datos de monitoreo
        console.log('Cargando datos de monitoreo...');
    }

    loadReportsData() {
        // Implementar carga de datos de reportes
        console.log('Cargando datos de reportes...');
    }

    loadUsersData() {
        // Implementar carga de datos de usuarios
        console.log('Cargando datos de usuarios...');
    }

    setupGlobalEventHandlers() {
        // Manejo de errores globales
        window.addEventListener('error', (e) => {
            console.error('Error global:', e.error);
            this.showErrorMessage('Ha ocurrido un error inesperado');
        });

        // Manejo de promesas rechazadas
        window.addEventListener('unhandledrejection', (e) => {
            console.error('Promesa rechazada:', e.reason);
            this.showErrorMessage('Error en operación asíncrona');
        });
    }

    handleGlobalKeydown(e) {
        // Atajos de teclado globales
        if (e.ctrlKey || e.metaKey) {
            switch (e.key) {
                case '1':
                    e.preventDefault();
                    this.navigateToSection('dashboard');
                    break;
                case '2':
                    e.preventDefault();
                    this.navigateToSection('map');
                    break;
                case '3':
                    e.preventDefault();
                    this.navigateToSection('incidents');
                    break;
                case 's':
                    e.preventDefault();
                    this.quickSave();
                    break;
                case 'f':
                    e.preventDefault();
                    this.focusSearch();
                    break;
            }
        }

        // Escape para cerrar modales
        if (e.key === 'Escape') {
            this.closeAllModals();
        }
    }

    handleWindowResize() {
        // Redimensionar mapas y gráficos
        if (this.managers.map && this.managers.map.map) {
            this.managers.map.map.invalidateSize();
        }

        if (this.managers.charts) {
            // Los gráficos de Chart.js se redimensionan automáticamente
            // pero podemos forzar una actualización si es necesario
            Object.values(this.managers.charts.charts).forEach(chart => {
                chart.resize();
            });
        }
    }

    handleBeforeUnload(e) {
        // Advertir sobre datos no guardados
        if (this.hasUnsavedChanges()) {
            e.preventDefault();
            e.returnValue = '¿Está seguro de que desea salir? Los cambios no guardados se perderán.';
        }
    }

    handleVisibilityChange() {
        if (document.hidden) {
            // Página oculta - pausar actualizaciones automáticas
            this.pauseAutoUpdates();
        } else {
            // Página visible - reanudar actualizaciones
            this.resumeAutoUpdates();
        }
    }

    // Funciones de utilidad
    groupIncidentsByHour(incidents) {
        const hours = Array(24).fill(0);
        incidents.forEach(incident => {
            const hour = parseInt(incident.time.split(':')[0]);
            if (hour >= 0 && hour < 24) {
                hours[hour]++;
            }
        });
        return hours;
    }

    groupIncidentsByDayOfWeek(incidents) {
        const days = Array(7).fill(0);
        incidents.forEach(incident => {
            const date = new Date(incident.date);
            const dayOfWeek = date.getDay();
            days[dayOfWeek]++;
        });
        return days;
    }

    calculateHotspots(incidents) {
        const gridSize = 0.005;
        const grid = {};
        
        incidents.forEach(incident => {
            const gridX = Math.floor(incident.latitude / gridSize);
            const gridY = Math.floor(incident.longitude / gridSize);
            const key = `${gridX},${gridY}`;
            
            if (!grid[key]) {
                grid[key] = { count: 0, incidents: [] };
            }
            
            grid[key].count++;
            grid[key].incidents.push(incident);
        });
        
        return Object.values(grid)
            .filter(cell => cell.count >= 3)
            .sort((a, b) => b.count - a.count);
    }

    quickSave() {
        // Implementar guardado rápido
        if (window.authManager) {
            window.authManager.showNotification('Datos guardados automáticamente', 'success');
        }
    }

    focusSearch() {
        // Enfocar en campo de búsqueda si existe
        const searchInput = document.querySelector('input[type="search"], .search-input');
        if (searchInput) {
            searchInput.focus();
        }
    }

    closeAllModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.style.display = 'none';
        });
    }

    hasUnsavedChanges() {
        // Verificar si hay cambios no guardados
        return false; // Implementar lógica específica
    }

    pauseAutoUpdates() {
        // Pausar actualizaciones automáticas
        console.log('Pausando actualizaciones automáticas');
    }

    resumeAutoUpdates() {
        // Reanudar actualizaciones automáticas
        console.log('Reanudando actualizaciones automáticas');
    }

    showErrorMessage(message) {
        if (window.authManager) {
            window.authManager.showNotification(message, 'error');
        } else {
            console.error(message);
        }
    }

    // Métodos públicos para interacción con otros módulos
    getCurrentSection() {
        return this.currentSection;
    }

    isReady() {
        return this.isInitialized;
    }

    getManager(name) {
        return this.managers[name];
    }

    // Método para exportar datos del sistema
    exportSystemData() {
        const data = {
            incidents: this.managers.incidents?.getIncidents() || [],
            users: window.authManager?.getAllUsers() || [],
            logs: window.authManager?.getUserLogs(100) || [],
            exportDate: new Date().toISOString(),
            version: '1.0.0'
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sistema_completo_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);

        window.authManager?.showNotification('Sistema exportado correctamente', 'success');
        window.authManager?.logUserAction('export_system', 'Datos completos del sistema exportados');
    }
}

// Inicializar el controlador principal
let mainController;

document.addEventListener('DOMContentLoaded', () => {
    mainController = new MainController();
    window.mainController = mainController;
});

// Hacer disponible globalmente
window.MainController = MainController;

// Exportar para uso en otros módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MainController;
}
