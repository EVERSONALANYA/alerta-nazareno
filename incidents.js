/**
 * Módulo de Gestión de Incidentes
 * Sistema de Análisis Geoespacial - Jesús Nazareno
 */

class IncidentsManager {
    constructor() {
        this.incidents = [];
        this.currentEditingId = null;
        this.init();
    }

    init() {
        this.loadIncidents();
        this.setupEventListeners();
        this.renderIncidentsTable();
    }

    setupEventListeners() {
        // Botón para agregar nuevo incidente
        document.getElementById('addIncidentBtn')?.addEventListener('click', () => {
            this.showIncidentModal();
        });

        // Formulario de incidente
        document.getElementById('incidentForm')?.addEventListener('submit', (e) => {
            this.handleIncidentSubmit(e);
        });

        // Botones del modal
        document.getElementById('cancelBtn')?.addEventListener('click', () => {
            this.hideIncidentModal();
        });

        // Cerrar modal con X
        document.querySelector('.modal .close')?.addEventListener('click', () => {
            this.hideIncidentModal();
        });

        // Cerrar modal al hacer clic fuera
        document.getElementById('incidentModal')?.addEventListener('click', (e) => {
            if (e.target.id === 'incidentModal') {
                this.hideIncidentModal();
            }
        });

        // Botón para seleccionar ubicación en el mapa
        document.getElementById('incidentLocation')?.addEventListener('click', () => {
            if (window.mapManager) {
                this.hideIncidentModal();
                window.mapManager.enableLocationSelection();
                
                // Mostrar modal nuevamente después de seleccionar ubicación
                setTimeout(() => {
                    this.showIncidentModal(this.currentEditingId);
                }, 500);
            }
        });
    }

    loadIncidents() {
        this.incidents = JSON.parse(localStorage.getItem('incidents') || '[]');
        
        // Si no hay incidentes, generar datos de ejemplo
        if (this.incidents.length === 0) {
            this.incidents = this.generateSampleIncidents();
            this.saveIncidents();
        }
    }

    saveIncidents() {
        localStorage.setItem('incidents', JSON.stringify(this.incidents));
        
        // Actualizar el mapa si está disponible
        if (window.mapManager) {
            window.mapManager.refresh();
        }
        
        // Actualizar dashboard si está disponible
        if (window.dashboardManager) {
            window.dashboardManager.updateStats();
        }
    }

    generateSampleIncidents() {
        const sampleIncidents = [];
        const types = ['robo', 'hurto'];
        const statuses = ['reportado', 'investigando', 'resuelto'];
        const locations = [
            'Av. Mariscal Cáceres',
            'Jr. San Martín',
            'Plaza de Armas',
            'Av. Independencia',
            'Jr. Bellido',
            'Av. Centenario',
            'Jr. Carlos F. Vivanco',
            'Av. Arenales',
            'Jr. Asamblea',
            'Av. Venezuela'
        ];
        
        for (let i = 0; i < 50; i++) {
            const lat = -13.1631 + (Math.random() - 0.5) * 0.03;
            const lng = -74.2236 + (Math.random() - 0.5) * 0.03;
            const date = new Date();
            date.setDate(date.getDate() - Math.floor(Math.random() * 90));
            
            const hour = Math.floor(Math.random() * 24);
            const minute = Math.floor(Math.random() * 60);
            
            sampleIncidents.push({
                id: i + 1,
                type: types[Math.floor(Math.random() * types.length)],
                date: date.toISOString().split('T')[0],
                time: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
                latitude: lat,
                longitude: lng,
                location: locations[Math.floor(Math.random() * locations.length)] + ` ${Math.floor(Math.random() * 500) + 100}`,
                description: this.generateIncidentDescription(types[Math.floor(Math.random() * types.length)]),
                status: statuses[Math.floor(Math.random() * statuses.length)],
                reportedBy: window.authManager?.getCurrentUser()?.username || 'Sistema',
                createdAt: date.toISOString(),
                updatedAt: date.toISOString()
            });
        }
        
        return sampleIncidents;
    }

    generateIncidentDescription(type) {
        const descriptions = {
            robo: [
                'Robo a mano armada en vía pública. Víctima despojada de celular y dinero.',
                'Asalto con arma blanca. Sustrajeron cartera y documentos personales.',
                'Robo de vehículo menor (motocicleta) en horario nocturno.',
                'Asalto a transeúnte. Sustrajeron billetera con dinero y tarjetas.',
                'Robo en establecimiento comercial. Sustrajeron dinero de caja registradora.'
            ],
            hurto: [
                'Hurto de celular en transporte público. Víctima no se percató del hecho.',
                'Sustracción de cartera en aglomeración de personas.',
                'Hurto de bicicleta estacionada en vía pública.',
                'Sustracción de prendas de vestir en mercado.',
                'Hurto de accesorios de vehículo (espejos, llantas).'
            ]
        };
        
        const typeDescriptions = descriptions[type] || descriptions.robo;
        return typeDescriptions[Math.floor(Math.random() * typeDescriptions.length)];
    }

    showIncidentModal(incidentId = null) {
        const modal = document.getElementById('incidentModal');
        const modalTitle = document.getElementById('modalTitle');
        const form = document.getElementById('incidentForm');
        
        if (!modal || !form) return;

        this.currentEditingId = incidentId;
        
        if (incidentId) {
            // Modo edición
            const incident = this.incidents.find(i => i.id === incidentId);
            if (!incident) return;
            
            modalTitle.textContent = 'Editar Incidente';
            this.populateForm(incident);
        } else {
            // Modo creación
            modalTitle.textContent = 'Nuevo Incidente';
            form.reset();
            
            // Establecer fecha y hora actual
            const now = new Date();
            document.getElementById('incidentDate').value = now.toISOString().split('T')[0];
            document.getElementById('incidentTime').value = now.toTimeString().slice(0, 5);
        }
        
        modal.style.display = 'block';
        
        // Limpiar marcador temporal si existe
        if (window.mapManager) {
            window.mapManager.clearTempMarker();
        }
    }

    hideIncidentModal() {
        const modal = document.getElementById('incidentModal');
        if (modal) {
            modal.style.display = 'none';
        }
        
        this.currentEditingId = null;
        
        // Limpiar marcador temporal
        if (window.mapManager) {
            window.mapManager.clearTempMarker();
        }
    }

    populateForm(incident) {
        document.getElementById('incidentType').value = incident.type;
        document.getElementById('incidentDate').value = incident.date;
        document.getElementById('incidentTime').value = incident.time;
        document.getElementById('incidentStatus').value = incident.status;
        document.getElementById('incidentLocation').value = incident.location;
        document.getElementById('incidentLat').value = incident.latitude;
        document.getElementById('incidentLng').value = incident.longitude;
        document.getElementById('incidentDescription').value = incident.description;
    }

    handleIncidentSubmit(event) {
        event.preventDefault();
        
        if (!window.authManager?.hasPermission('create_incidents') && !this.currentEditingId) {
            window.authManager?.showNotification('No tiene permisos para crear incidentes', 'error');
            return;
        }
        
        if (!window.authManager?.hasPermission('edit_incidents') && this.currentEditingId) {
            window.authManager?.showNotification('No tiene permisos para editar incidentes', 'error');
            return;
        }

        const formData = new FormData(event.target);
        const incidentData = {
            type: formData.get('type'),
            date: formData.get('date'),
            time: formData.get('time'),
            status: formData.get('status'),
            location: formData.get('location') || document.getElementById('incidentLocation').value,
            latitude: parseFloat(document.getElementById('incidentLat').value),
            longitude: parseFloat(document.getElementById('incidentLng').value),
            description: formData.get('description')
        };

        // Validaciones
        if (!this.validateIncidentData(incidentData)) {
            return;
        }

        if (this.currentEditingId) {
            this.updateIncident(this.currentEditingId, incidentData);
        } else {
            this.createIncident(incidentData);
        }
    }

    validateIncidentData(data) {
        if (!data.type) {
            window.authManager?.showNotification('Debe seleccionar el tipo de incidente', 'error');
            return false;
        }

        if (!data.date) {
            window.authManager?.showNotification('Debe especificar la fecha del incidente', 'error');
            return false;
        }

        if (!data.time) {
            window.authManager?.showNotification('Debe especificar la hora del incidente', 'error');
            return false;
        }

        if (!data.latitude || !data.longitude) {
            window.authManager?.showNotification('Debe seleccionar la ubicación en el mapa', 'error');
            return false;
        }

        if (isNaN(data.latitude) || isNaN(data.longitude)) {
            window.authManager?.showNotification('Coordenadas de ubicación inválidas', 'error');
            return false;
        }

        // Validar que la fecha no sea futura
        const incidentDate = new Date(data.date);
        const today = new Date();
        today.setHours(23, 59, 59, 999);
        
        if (incidentDate > today) {
            window.authManager?.showNotification('La fecha del incidente no puede ser futura', 'error');
            return false;
        }

        return true;
    }

    createIncident(incidentData) {
        const newIncident = {
            id: Math.max(...this.incidents.map(i => i.id), 0) + 1,
            ...incidentData,
            reportedBy: window.authManager?.getCurrentUser()?.username || 'Sistema',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        this.incidents.push(newIncident);
        this.saveIncidents();
        this.renderIncidentsTable();
        this.hideIncidentModal();
        
        window.authManager?.showNotification('Incidente registrado correctamente', 'success');
        window.authManager?.logUserAction('create_incident', `Incidente ${newIncident.id} creado`);
    }

    updateIncident(id, incidentData) {
        const index = this.incidents.findIndex(i => i.id === id);
        if (index === -1) {
            window.authManager?.showNotification('Incidente no encontrado', 'error');
            return;
        }

        this.incidents[index] = {
            ...this.incidents[index],
            ...incidentData,
            updatedAt: new Date().toISOString()
        };

        this.saveIncidents();
        this.renderIncidentsTable();
        this.hideIncidentModal();
        
        window.authManager?.showNotification('Incidente actualizado correctamente', 'success');
        window.authManager?.logUserAction('update_incident', `Incidente ${id} actualizado`);
    }

    deleteIncident(id) {
        if (!window.authManager?.hasPermission('edit_incidents')) {
            window.authManager?.showNotification('No tiene permisos para eliminar incidentes', 'error');
            return;
        }

        if (!confirm('¿Está seguro de que desea eliminar este incidente?')) {
            return;
        }

        const index = this.incidents.findIndex(i => i.id === id);
        if (index === -1) {
            window.authManager?.showNotification('Incidente no encontrado', 'error');
            return;
        }

        this.incidents.splice(index, 1);
        this.saveIncidents();
        this.renderIncidentsTable();
        
        window.authManager?.showNotification('Incidente eliminado correctamente', 'success');
        window.authManager?.logUserAction('delete_incident', `Incidente ${id} eliminado`);
    }

    renderIncidentsTable() {
        const tableBody = document.getElementById('incidentsTableBody');
        if (!tableBody) return;

        tableBody.innerHTML = '';

        // Ordenar incidentes por fecha (más recientes primero)
        const sortedIncidents = [...this.incidents].sort((a, b) => {
            const dateA = new Date(`${a.date} ${a.time}`);
            const dateB = new Date(`${b.date} ${b.time}`);
            return dateB - dateA;
        });

        sortedIncidents.forEach(incident => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${incident.id}</td>
                <td>
                    <span class="incident-type ${incident.type}">
                        <i class="fas ${incident.type === 'robo' ? 'fa-mask' : 'fa-hand-paper'}"></i>
                        ${incident.type.toUpperCase()}
                    </span>
                </td>
                <td>${this.formatDate(incident.date)}</td>
                <td>${incident.time}</td>
                <td>${incident.location}</td>
                <td><span class="status-badge ${incident.status}">${incident.status}</span></td>
                <td class="actions-cell">
                    <button onclick="incidentsManager.editIncident(${incident.id})" class="btn-edit" title="Editar">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="incidentsManager.viewIncidentDetails(${incident.id})" class="btn-primary" title="Ver detalles">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button onclick="incidentsManager.deleteIncident(${incident.id})" class="btn-danger" title="Eliminar">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            tableBody.appendChild(row);
        });

        // Actualizar contador total
        this.updateIncidentStats();
    }

    editIncident(id) {
        this.showIncidentModal(id);
    }

    viewIncidentDetails(id) {
        const incident = this.incidents.find(i => i.id === id);
        if (!incident) return;

        // Crear modal de detalles
        const detailsModal = document.createElement('div');
        detailsModal.className = 'modal';
        detailsModal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3><i class="fas ${incident.type === 'robo' ? 'fa-mask' : 'fa-hand-paper'}"></i> Detalles del Incidente #${incident.id}</h3>
                    <span class="close">&times;</span>
                </div>
                <div class="incident-details">
                    <div class="detail-section">
                        <h4>Información General</h4>
                        <div class="detail-grid">
                            <div class="detail-item">
                                <label>Tipo:</label>
                                <span class="incident-type ${incident.type}">${incident.type.toUpperCase()}</span>
                            </div>
                            <div class="detail-item">
                                <label>Estado:</label>
                                <span class="status-badge ${incident.status}">${incident.status}</span>
                            </div>
                            <div class="detail-item">
                                <label>Fecha:</label>
                                <span>${this.formatDate(incident.date)}</span>
                            </div>
                            <div class="detail-item">
                                <label>Hora:</label>
                                <span>${incident.time}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="detail-section">
                        <h4>Ubicación</h4>
                        <div class="detail-grid">
                            <div class="detail-item">
                                <label>Dirección:</label>
                                <span>${incident.location}</span>
                            </div>
                            <div class="detail-item">
                                <label>Coordenadas:</label>
                                <span>${incident.latitude.toFixed(6)}, ${incident.longitude.toFixed(6)}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="detail-section">
                        <h4>Descripción</h4>
                        <p>${incident.description}</p>
                    </div>
                    
                    <div class="detail-section">
                        <h4>Información del Registro</h4>
                        <div class="detail-grid">
                            <div class="detail-item">
                                <label>Reportado por:</label>
                                <span>${incident.reportedBy}</span>
                            </div>
                            <div class="detail-item">
                                <label>Fecha de registro:</label>
                                <span>${this.formatDateTime(incident.createdAt)}</span>
                            </div>
                            <div class="detail-item">
                                <label>Última actualización:</label>
                                <span>${this.formatDateTime(incident.updatedAt)}</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="modal-actions">
                    <button onclick="incidentsManager.editIncident(${incident.id}); this.closest('.modal').remove();" class="btn-primary">
                        <i class="fas fa-edit"></i> Editar
                    </button>
                    <button onclick="this.closest('.modal').remove();" class="btn-secondary">Cerrar</button>
                </div>
            </div>
        `;

        document.body.appendChild(detailsModal);
        detailsModal.style.display = 'block';

        // Event listeners para cerrar modal
        detailsModal.querySelector('.close').addEventListener('click', () => {
            detailsModal.remove();
        });

        detailsModal.addEventListener('click', (e) => {
            if (e.target === detailsModal) {
                detailsModal.remove();
            }
        });

        // Mostrar ubicación en el mapa si está disponible
        if (window.mapManager && window.mapManager.map) {
            window.mapManager.map.setView([incident.latitude, incident.longitude], 16);
        }
    }

    updateIncidentStats() {
        const totalIncidents = this.incidents.length;
        const robberies = this.incidents.filter(i => i.type === 'robo').length;
        const thefts = this.incidents.filter(i => i.type === 'hurto').length;

        // Actualizar contadores en el dashboard
        const totalRobberiesEl = document.getElementById('totalRobberies');
        const totalTheftsEl = document.getElementById('totalThefts');

        if (totalRobberiesEl) totalRobberiesEl.textContent = robberies;
        if (totalTheftsEl) totalTheftsEl.textContent = thefts;
    }

    // Funciones de importación y exportación
    exportIncidents() {
        const data = {
            incidents: this.incidents,
            exportDate: new Date().toISOString(),
            exportedBy: window.authManager?.getCurrentUser()?.username || 'Sistema'
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `incidentes_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);

        window.authManager?.showNotification('Datos exportados correctamente', 'success');
        window.authManager?.logUserAction('export_incidents', 'Datos de incidentes exportados');
    }

    importIncidents(file) {
        if (!window.authManager?.hasPermission('create_incidents')) {
            window.authManager?.showNotification('No tiene permisos para importar incidentes', 'error');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                const importedIncidents = data.incidents || data;

                if (!Array.isArray(importedIncidents)) {
                    throw new Error('Formato de archivo inválido');
                }

                // Validar estructura de datos
                const validIncidents = importedIncidents.filter(incident => {
                    return incident.type && incident.date && incident.time && 
                           incident.latitude && incident.longitude;
                });

                if (validIncidents.length === 0) {
                    throw new Error('No se encontraron incidentes válidos en el archivo');
                }

                // Asignar nuevos IDs para evitar conflictos
                const maxId = Math.max(...this.incidents.map(i => i.id), 0);
                validIncidents.forEach((incident, index) => {
                    incident.id = maxId + index + 1;
                    incident.reportedBy = window.authManager?.getCurrentUser()?.username || 'Importación';
                    incident.createdAt = new Date().toISOString();
                    incident.updatedAt = new Date().toISOString();
                });

                this.incidents.push(...validIncidents);
                this.saveIncidents();
                this.renderIncidentsTable();

                window.authManager?.showNotification(
                    `${validIncidents.length} incidentes importados correctamente`, 
                    'success'
                );
                window.authManager?.logUserAction('import_incidents', 
                    `${validIncidents.length} incidentes importados`);

            } catch (error) {
                window.authManager?.showNotification(
                    `Error al importar archivo: ${error.message}`, 
                    'error'
                );
            }
        };

        reader.readAsText(file);
    }

    // Funciones de utilidad
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('es-PE', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        });
    }

    formatDateTime(dateTimeString) {
        const date = new Date(dateTimeString);
        return date.toLocaleString('es-PE', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    getIncidents() {
        return this.incidents;
    }

    getIncidentById(id) {
        return this.incidents.find(i => i.id === id);
    }

    getIncidentsByDateRange(startDate, endDate) {
        return this.incidents.filter(incident => {
            const incidentDate = new Date(incident.date);
            return incidentDate >= new Date(startDate) && incidentDate <= new Date(endDate);
        });
    }

    getIncidentsByType(type) {
        return this.incidents.filter(incident => incident.type === type);
    }

    getIncidentsByStatus(status) {
        return this.incidents.filter(incident => incident.status === status);
    }
}

// Inicializar el gestor de incidentes
let incidentsManager;

document.addEventListener('DOMContentLoaded', () => {
    incidentsManager = new IncidentsManager();
    window.incidentsManager = incidentsManager;
});

// Exportar para uso en otros módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = IncidentsManager;
}
