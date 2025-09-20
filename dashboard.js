/**
 * Módulo de Dashboard
 * Sistema de Análisis Geoespacial - Jesús Nazareno
 */

class DashboardManager {
    constructor() {
        this.dateRange = {
            from: null,
            to: null
        };
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setDefaultDateRange();
        this.updateStats();
        this.loadRecentActivity();
    }

    setupEventListeners() {
        // Botón actualizar dashboard
        document.getElementById('updateDashboard')?.addEventListener('click', () => {
            this.updateDashboard();
        });

        // Cambios en filtros de fecha
        document.getElementById('dashboardDateFrom')?.addEventListener('change', () => {
            this.updateDateRange();
        });

        document.getElementById('dashboardDateTo')?.addEventListener('change', () => {
            this.updateDateRange();
        });
    }

    setDefaultDateRange() {
        const today = new Date();
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(today.getDate() - 30);

        const dateFromInput = document.getElementById('dashboardDateFrom');
        const dateToInput = document.getElementById('dashboardDateTo');

        if (dateFromInput) {
            dateFromInput.value = thirtyDaysAgo.toISOString().split('T')[0];
        }
        if (dateToInput) {
            dateToInput.value = today.toISOString().split('T')[0];
        }

        this.updateDateRange();
    }

    updateDateRange() {
        this.dateRange.from = document.getElementById('dashboardDateFrom')?.value;
        this.dateRange.to = document.getElementById('dashboardDateTo')?.value;
    }

    updateDashboard() {
        this.updateDateRange();
        this.updateStats();
        this.loadRecentActivity();
        
        window.authManager?.showNotification('Dashboard actualizado', 'success');
    }

    updateStats() {
        const incidents = this.getFilteredIncidents();
        
        // Estadísticas básicas
        const robberies = incidents.filter(i => i.type === 'robo').length;
        const thefts = incidents.filter(i => i.type === 'hurto').length;
        const total = incidents.length;

        // Actualizar contadores
        this.updateStatCard('totalRobberies', robberies);
        this.updateStatCard('totalThefts', thefts);
        
        // Calcular puntos calientes
        const hotspots = this.calculateHotspots(incidents);
        this.updateStatCard('hotspots', hotspots.length);

        // Simular patrullas activas (en un sistema real vendría de la base de datos)
        const activePatrols = Math.floor(Math.random() * 8) + 3; // 3-10 patrullas
        this.updateStatCard('activePatrols', activePatrols);

        // Actualizar gráficos
        this.updateCharts(incidents);
    }

    updateStatCard(elementId, value) {
        const element = document.getElementById(elementId);
        if (element) {
            // Animación de contador
            this.animateCounter(element, parseInt(element.textContent) || 0, value);
        }
    }

    animateCounter(element, start, end) {
        const duration = 1000;
        const increment = (end - start) / (duration / 16);
        let current = start;

        const timer = setInterval(() => {
            current += increment;
            if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
                current = end;
                clearInterval(timer);
            }
            element.textContent = Math.floor(current);
        }, 16);
    }

    getFilteredIncidents() {
        const allIncidents = window.incidentsManager?.getIncidents() || [];
        
        if (!this.dateRange.from || !this.dateRange.to) {
            return allIncidents;
        }

        return allIncidents.filter(incident => {
            const incidentDate = new Date(incident.date);
            const fromDate = new Date(this.dateRange.from);
            const toDate = new Date(this.dateRange.to);
            
            return incidentDate >= fromDate && incidentDate <= toDate;
        });
    }

    calculateHotspots(incidents) {
        // Algoritmo simple para identificar puntos calientes
        const gridSize = 0.005; // Tamaño de la cuadrícula en grados
        const grid = {};
        
        incidents.forEach(incident => {
            const gridX = Math.floor(incident.latitude / gridSize);
            const gridY = Math.floor(incident.longitude / gridSize);
            const key = `${gridX},${gridY}`;
            
            if (!grid[key]) {
                grid[key] = {
                    count: 0,
                    incidents: [],
                    centerLat: gridX * gridSize + gridSize / 2,
                    centerLng: gridY * gridSize + gridSize / 2
                };
            }
            
            grid[key].count++;
            grid[key].incidents.push(incident);
        });
        
        // Filtrar celdas con 3 o más incidentes
        return Object.values(grid)
            .filter(cell => cell.count >= 3)
            .sort((a, b) => b.count - a.count);
    }

    updateCharts(incidents) {
        this.updateIncidentTypeChart(incidents);
        this.updateMonthlyTrendChart(incidents);
        this.updateHourlyDistributionChart(incidents);
        this.updateWeeklyDistributionChart(incidents);
    }

    updateIncidentTypeChart(incidents) {
        const ctx = document.getElementById('incidentTypeChart');
        if (!ctx) return;

        const robberies = incidents.filter(i => i.type === 'robo').length;
        const thefts = incidents.filter(i => i.type === 'hurto').length;

        // Destruir gráfico existente si existe
        if (this.incidentTypeChart) {
            this.incidentTypeChart.destroy();
        }

        this.incidentTypeChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Robos', 'Hurtos'],
                datasets: [{
                    data: [robberies, thefts],
                    backgroundColor: ['#e74c3c', '#f39c12'],
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const total = robberies + thefts;
                                const percentage = total > 0 ? ((context.parsed / total) * 100).toFixed(1) : 0;
                                return `${context.label}: ${context.parsed} (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });
    }

    updateMonthlyTrendChart(incidents) {
        const ctx = document.getElementById('monthlyTrendChart');
        if (!ctx) return;

        // Agrupar incidentes por mes
        const monthlyData = this.groupIncidentsByMonth(incidents);
        
        // Destruir gráfico existente si existe
        if (this.monthlyTrendChart) {
            this.monthlyTrendChart.destroy();
        }

        this.monthlyTrendChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: monthlyData.labels,
                datasets: [
                    {
                        label: 'Robos',
                        data: monthlyData.robberies,
                        borderColor: '#e74c3c',
                        backgroundColor: 'rgba(231, 76, 60, 0.1)',
                        tension: 0.4,
                        fill: true
                    },
                    {
                        label: 'Hurtos',
                        data: monthlyData.thefts,
                        borderColor: '#f39c12',
                        backgroundColor: 'rgba(243, 156, 18, 0.1)',
                        tension: 0.4,
                        fill: true
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    }

    updateHourlyDistributionChart(incidents) {
        const ctx = document.getElementById('hourlyDistributionChart');
        if (!ctx) return;

        const hourlyData = this.groupIncidentsByHour(incidents);
        
        if (this.hourlyDistributionChart) {
            this.hourlyDistributionChart.destroy();
        }

        this.hourlyDistributionChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: hourlyData.labels,
                datasets: [{
                    label: 'Incidentes por Hora',
                    data: hourlyData.counts,
                    backgroundColor: 'rgba(52, 152, 219, 0.8)',
                    borderColor: '#3498db',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Hora del Día'
                        }
                    }
                }
            }
        });
    }

    updateWeeklyDistributionChart(incidents) {
        const ctx = document.getElementById('weeklyDistributionChart');
        if (!ctx) return;

        const weeklyData = this.groupIncidentsByDayOfWeek(incidents);
        
        if (this.weeklyDistributionChart) {
            this.weeklyDistributionChart.destroy();
        }

        this.weeklyDistributionChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: weeklyData.labels,
                datasets: [{
                    label: 'Incidentes por Día',
                    data: weeklyData.counts,
                    backgroundColor: 'rgba(155, 89, 182, 0.8)',
                    borderColor: '#9b59b6',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    }

    groupIncidentsByMonth(incidents) {
        const months = {};
        const monthNames = [
            'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
            'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'
        ];

        // Inicializar últimos 6 meses
        for (let i = 5; i >= 0; i--) {
            const date = new Date();
            date.setMonth(date.getMonth() - i);
            const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            months[key] = { robberies: 0, thefts: 0, label: monthNames[date.getMonth()] };
        }

        incidents.forEach(incident => {
            const date = new Date(incident.date);
            const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            
            if (months[key]) {
                if (incident.type === 'robo') {
                    months[key].robberies++;
                } else if (incident.type === 'hurto') {
                    months[key].thefts++;
                }
            }
        });

        const sortedMonths = Object.keys(months).sort();
        
        return {
            labels: sortedMonths.map(key => months[key].label),
            robberies: sortedMonths.map(key => months[key].robberies),
            thefts: sortedMonths.map(key => months[key].thefts)
        };
    }

    groupIncidentsByHour(incidents) {
        const hours = Array.from({ length: 24 }, (_, i) => ({
            hour: i,
            count: 0,
            label: `${String(i).padStart(2, '0')}:00`
        }));

        incidents.forEach(incident => {
            const hour = parseInt(incident.time.split(':')[0]);
            if (hour >= 0 && hour < 24) {
                hours[hour].count++;
            }
        });

        return {
            labels: hours.map(h => h.label),
            counts: hours.map(h => h.count)
        };
    }

    groupIncidentsByDayOfWeek(incidents) {
        const days = [
            { name: 'Domingo', count: 0 },
            { name: 'Lunes', count: 0 },
            { name: 'Martes', count: 0 },
            { name: 'Miércoles', count: 0 },
            { name: 'Jueves', count: 0 },
            { name: 'Viernes', count: 0 },
            { name: 'Sábado', count: 0 }
        ];

        incidents.forEach(incident => {
            const date = new Date(incident.date);
            const dayOfWeek = date.getDay();
            days[dayOfWeek].count++;
        });

        return {
            labels: days.map(d => d.name),
            counts: days.map(d => d.count)
        };
    }

    loadRecentActivity() {
        // Cargar actividad reciente del sistema
        const recentLogs = window.authManager?.getUserLogs(10) || [];
        this.displayRecentActivity(recentLogs);
    }

    displayRecentActivity(logs) {
        // Esta función podría mostrar actividad reciente en una sección del dashboard
        // Por ahora, solo registramos en consola para desarrollo
        console.log('Actividad reciente:', logs);
    }

    generateSummaryReport() {
        const incidents = this.getFilteredIncidents();
        const robberies = incidents.filter(i => i.type === 'robo').length;
        const thefts = incidents.filter(i => i.type === 'hurto').length;
        const hotspots = this.calculateHotspots(incidents);

        // Análisis de patrones temporales
        const hourlyData = this.groupIncidentsByHour(incidents);
        const peakHour = hourlyData.labels[hourlyData.counts.indexOf(Math.max(...hourlyData.counts))];
        
        const weeklyData = this.groupIncidentsByDayOfWeek(incidents);
        const peakDay = weeklyData.labels[weeklyData.counts.indexOf(Math.max(...weeklyData.counts))];

        const report = {
            period: {
                from: this.dateRange.from,
                to: this.dateRange.to
            },
            summary: {
                totalIncidents: incidents.length,
                robberies: robberies,
                thefts: thefts,
                hotspots: hotspots.length
            },
            patterns: {
                peakHour: peakHour,
                peakDay: peakDay,
                mostCommonType: robberies > thefts ? 'robo' : 'hurto'
            },
            recommendations: this.generateRecommendations(incidents, hotspots)
        };

        return report;
    }

    generateRecommendations(incidents, hotspots) {
        const recommendations = [];

        // Recomendaciones basadas en puntos calientes
        if (hotspots.length > 0) {
            recommendations.push({
                type: 'patrol',
                priority: 'high',
                description: `Incrementar patrullaje en ${hotspots.length} puntos calientes identificados`,
                locations: hotspots.slice(0, 3).map(h => `${h.centerLat.toFixed(4)}, ${h.centerLng.toFixed(4)}`)
            });
        }

        // Recomendaciones basadas en horarios
        const hourlyData = this.groupIncidentsByHour(incidents);
        const peakHours = hourlyData.counts
            .map((count, index) => ({ hour: index, count }))
            .filter(h => h.count > 0)
            .sort((a, b) => b.count - a.count)
            .slice(0, 3);

        if (peakHours.length > 0) {
            recommendations.push({
                type: 'schedule',
                priority: 'medium',
                description: `Reforzar vigilancia en horarios de mayor incidencia`,
                hours: peakHours.map(h => `${String(h.hour).padStart(2, '0')}:00`)
            });
        }

        // Recomendaciones basadas en tipos de delito
        const robberies = incidents.filter(i => i.type === 'robo').length;
        const thefts = incidents.filter(i => i.type === 'hurto').length;

        if (robberies > thefts * 1.5) {
            recommendations.push({
                type: 'prevention',
                priority: 'high',
                description: 'Implementar medidas preventivas contra robos (mayor prevalencia)',
                actions: ['Aumentar iluminación', 'Instalar cámaras de seguridad', 'Patrullaje motorizado']
            });
        } else if (thefts > robberies * 1.5) {
            recommendations.push({
                type: 'prevention',
                priority: 'medium',
                description: 'Implementar medidas preventivas contra hurtos',
                actions: ['Campañas de concientización', 'Vigilancia en transporte público', 'Señalización preventiva']
            });
        }

        return recommendations;
    }

    exportDashboardReport() {
        const report = this.generateSummaryReport();
        const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `reporte_dashboard_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);

        window.authManager?.showNotification('Reporte exportado correctamente', 'success');
        window.authManager?.logUserAction('export_dashboard_report', 'Reporte de dashboard exportado');
    }

    // Método para refrescar todos los componentes del dashboard
    refresh() {
        this.updateStats();
        this.loadRecentActivity();
    }
}

// Inicializar el gestor de dashboard
let dashboardManager;

document.addEventListener('DOMContentLoaded', () => {
    dashboardManager = new DashboardManager();
    window.dashboardManager = dashboardManager;
});

// Exportar para uso en otros módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DashboardManager;
}
