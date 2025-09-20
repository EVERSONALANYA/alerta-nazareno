/**
 * Módulo de Monitoreo y Alertas (Geocercas y Patrullas)
 */

class MonitoringManager {
    constructor(mapManager) {
        this.mapManager = mapManager;
        this.geofences = this.loadGeofences();
        this.geofenceLayer = L.layerGroup();
        this.patrolLayer = L.layerGroup();
        this.alerts = [];
        this.patrols = [];
        this.alertInterval = null;
        this.patrolInterval = null;
        this.init();
    }

    init() {
        if (!this.mapManager?.map) return;
        this.mapManager.map.addLayer(this.geofenceLayer);
        this.mapManager.map.addLayer(this.patrolLayer);
        this.renderGeofences();
        this.setupUI();
        this.startPatrolSimulation();
        this.startAlertWatcher();
    }

    setupUI() {
        // Botones y formularios en la sección de monitoreo
        const addCircleBtn = document.getElementById('addCircleGeofenceBtn');
        const clearAlertsBtn = document.getElementById('clearAlertsBtn');

        addCircleBtn?.addEventListener('click', () => this.enableAddCircleGeofence());
        clearAlertsBtn?.addEventListener('click', () => this.clearAlerts());

        // Render inicial de la lista
        this.renderGeofenceList();
        this.renderAlertsList();
    }

    // Geocercas
    enableAddCircleGeofence() {
        authManager.showNotification('Haga clic en el mapa para definir el centro de la geocerca', 'info');
        const onClick = (e) => {
            const center = e.latlng;
            this.mapManager.map.off('click', onClick);
            const radius = prompt('Ingrese el radio en metros (ej. 200):', '200');
            const r = parseInt(radius, 10);
            if (!r || r <= 0) {
                authManager.showNotification('Radio inválido', 'error');
                return;
            }
            const name = prompt('Nombre de la geocerca:', `Geocerca ${this.geofences.length + 1}`) || 'Geocerca';
            this.addGeofence({ type: 'circle', name, center, radius: r });
        };
        this.mapManager.map.on('click', onClick);
    }

    addGeofence(geofence) {
        const id = Date.now();
        const gf = { id, ...geofence };
        this.geofences.push(gf);
        this.saveGeofences();
        this.drawGeofence(gf);
        this.renderGeofenceList();
        authManager.showNotification('Geocerca creada', 'success');
    }

    deleteGeofence(id) {
        this.geofences = this.geofences.filter(g => g.id !== id);
        this.saveGeofences();
        this.renderGeofences();
        this.renderGeofenceList();
        authManager.showNotification('Geocerca eliminada', 'success');
    }

    drawGeofence(gf) {
        if (gf.type === 'circle') {
            const circle = L.circle([gf.center.lat, gf.center.lng], {
                radius: gf.radius,
                color: '#8e44ad',
                fillColor: '#8e44ad',
                fillOpacity: 0.2
            }).bindPopup(`<b>${gf.name}</b><br>Radio: ${gf.radius} m`);
            circle.geofenceId = gf.id;
            this.geofenceLayer.addLayer(circle);
        }
    }

    renderGeofences() {
        this.geofenceLayer.clearLayers();
        this.geofences.forEach(g => this.drawGeofence(g));
    }

    renderGeofenceList() {
        const listEl = document.getElementById('geofenceList');
        if (!listEl) return;
        listEl.innerHTML = '';
        if (this.geofences.length === 0) {
            listEl.innerHTML = '<li>No hay geocercas definidas</li>';
            return;
        }
        this.geofences.forEach(g => {
            const li = document.createElement('li');
            li.className = 'geofence-item';
            li.innerHTML = `
                <div>
                    <strong>${g.name}</strong>
                    <div class="small">Radio: ${g.radius} m</div>
                </div>
                <div>
                    <button class="btn-secondary" data-action="zoom" data-id="${g.id}">Zoom</button>
                    <button class="btn-danger" data-action="delete" data-id="${g.id}">Eliminar</button>
                </div>
            `;
            listEl.appendChild(li);
        });

        listEl.querySelectorAll('button').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.currentTarget.getAttribute('data-id'), 10);
                const action = e.currentTarget.getAttribute('data-action');
                const gf = this.geofences.find(x => x.id === id);
                if (!gf) return;
                if (action === 'zoom') {
                    this.mapManager.map.fitBounds(L.circle([gf.center.lat, gf.center.lng], { radius: gf.radius }).getBounds());
                } else if (action === 'delete') {
                    this.deleteGeofence(id);
                }
            });
        });
    }

    // Patrullas simuladas
    startPatrolSimulation() {
        // Crear 3 patrullas simuladas dentro de los límites del distrito
        const bounds = this.mapManager.map.getBounds();
        this.patrols = Array.from({ length: 3 }, (_, i) => ({
            id: i + 1,
            latlng: this.randomPointInBounds(bounds),
            speed: 0.0005 + Math.random() * 0.001, // velocidad simulada
            heading: Math.random() * Math.PI * 2
        }));
        this.renderPatrols();

        if (this.patrolInterval) clearInterval(this.patrolInterval);
        this.patrolInterval = setInterval(() => this.updatePatrols(), 2000);
    }

    updatePatrols() {
        const bounds = this.mapManager.map.getBounds();
        this.patrols.forEach(p => {
            // Movimiento simple con rebote en bordes
            p.latlng.lat += Math.cos(p.heading) * p.speed;
            p.latlng.lng += Math.sin(p.heading) * p.speed;
            if (!bounds.contains(p.latlng)) {
                p.heading += Math.PI / 2; // cambiar dirección
            }
        });
        this.renderPatrols();
    }

    renderPatrols() {
        this.patrolLayer.clearLayers();
        this.patrols.forEach(p => {
            const marker = L.marker([p.latlng.lat, p.latlng.lng], {
                icon: L.divIcon({
                    html: '<i class="fas fa-car" style="color:#27ae60;font-size:18px"></i>',
                    className: 'custom-incident-marker',
                    iconSize: [30, 30]
                })
            }).bindPopup(`<b>Patrulla #${p.id}</b>`);
            this.patrolLayer.addLayer(marker);
        });
    }

    // Alertas
    startAlertWatcher() {
        if (this.alertInterval) clearInterval(this.alertInterval);
        this.alertInterval = setInterval(() => this.checkAlerts(), 3000);
    }

    checkAlerts() {
        const incidents = window.incidentsManager?.getIncidents() || [];
        const activeAlerts = [];
        incidents.forEach(incident => {
            this.geofences.forEach(g => {
                if (g.type === 'circle') {
                    const d = this.mapManager.map.distance([g.center.lat, g.center.lng], [incident.latitude, incident.longitude]);
                    if (d <= g.radius) {
                        activeAlerts.push({ geofence: g, incident });
                    }
                }
            });
        });
        // Mostrar nuevas alertas (simples, sin duplicados sofisticados)
        activeAlerts.slice(0, 3).forEach(a => {
            const message = `Alerta: Incidente ${a.incident.type.toUpperCase()} (#${a.incident.id}) dentro de geocerca "${a.geofence.name}"`;
            this.addAlert(message);
        });
    }

    addAlert(message) {
        const alert = { id: Date.now() + Math.random(), message, time: new Date().toISOString() };
        this.alerts.unshift(alert);
        if (this.alerts.length > 50) this.alerts.pop();
        this.renderAlertsList();
        authManager.showNotification(message, 'warning');
    }

    clearAlerts() {
        this.alerts = [];
        this.renderAlertsList();
    }

    renderAlertsList() {
        const listEl = document.getElementById('alertsList');
        if (!listEl) return;
        listEl.innerHTML = '';
        if (this.alerts.length === 0) {
            listEl.innerHTML = '<li>No hay alertas</li>';
            return;
        }
        this.alerts.slice(0, 20).forEach(a => {
            const li = document.createElement('li');
            const date = new Date(a.time).toLocaleString('es-PE');
            li.textContent = `[${date}] ${a.message}`;
            listEl.appendChild(li);
        });
    }

    // Persistencia
    loadGeofences() {
        return JSON.parse(localStorage.getItem('geofences') || '[]');
    }

    saveGeofences() {
        localStorage.setItem('geofences', JSON.stringify(this.geofences));
    }

    randomPointInBounds(bounds) {
        const southWest = bounds.getSouthWest();
        const northEast = bounds.getNorthEast();
        const lat = southWest.lat + Math.random() * (northEast.lat - southWest.lat);
        const lng = southWest.lng + Math.random() * (northEast.lng - southWest.lng);
        return L.latLng(lat, lng);
    }
}

let monitoringManager;

document.addEventListener('DOMContentLoaded', () => {
    const init = () => {
        if (window.mapManager?.map) {
            monitoringManager = new MonitoringManager(window.mapManager);
            window.monitoringManager = monitoringManager;
        } else {
            setTimeout(init, 200);
        }
    };
    init();
});

if (typeof module !== 'undefined' && module.exports) {
    module.exports = MonitoringManager;
}
