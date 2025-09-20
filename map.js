/**
 * Módulo de Visualización Geoespacial
 * Sistema de Análisis Geoespacial - Jesús Nazareno
 */

class MapManager {
    constructor() {
        this.map = null;
        this.incidentLayers = {};
        this.heatmapLayer = null;
        this.patrolLayer = null;
        this.clusterGroup = null;
        this.isHeatmapVisible = false;
        this.currentFilters = {
            type: 'all',
            dateFrom: null,
            dateTo: null,
            timeRange: 'all'
        };
        
        // Coordenadas del distrito de Jesús Nazareno, Huamanga, Ayacucho
        this.centerCoords = [-13.1631, -74.2236];
        this.districtBounds = [
            [-13.1800, -74.2400], // Southwest
            [-13.1400, -74.2000]  // Northeast
        ];
        
        this.init();
    }

    init() {
        this.initializeMap();
        this.setupEventListeners();
        this.loadIncidentData();
        this.setupMapControls();
    }

    initializeMap() {
        // Inicializar el mapa con Leaflet
        this.map = L.map('map', {
            center: this.centerCoords,
            zoom: 14,
            zoomControl: true,
            attributionControl: true
        });

        // Agregar capa base de OpenStreetMap
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 18
        }).addTo(this.map);

        // Agregar capa satelital alternativa
        const satelliteLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
            attribution: 'Tiles © Esri'
        });

        // Control de capas
        const baseMaps = {
            "Mapa": L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OpenStreetMap contributors'
            }),
            "Satélite": satelliteLayer
        };

        L.control.layers(baseMaps).addTo(this.map);

        // Restringir vista al distrito
        this.map.setMaxBounds(this.districtBounds);
        this.map.setMinZoom(12);

        // Inicializar grupo de clusters para incidentes
        this.clusterGroup = L.markerClusterGroup({
            maxClusterRadius: 50,
            spiderfyOnMaxZoom: true,
            showCoverageOnHover: false,
            zoomToBoundsOnClick: true
        });

        this.map.addLayer(this.clusterGroup);

        // Agregar límites del distrito
        this.addDistrictBoundaries();
    }

    addDistrictBoundaries() {
        // Polígono aproximado del distrito de Jesús Nazareno
        const districtPolygon = [
            [-13.1750, -74.2350],
            [-13.1450, -74.2350],
            [-13.1450, -74.2100],
            [-13.1750, -74.2100],
            [-13.1750, -74.2350]
        ];

        L.polygon(districtPolygon, {
            color: '#3498db',
            weight: 3,
            opacity: 0.8,
            fillColor: '#3498db',
            fillOpacity: 0.1
        }).addTo(this.map).bindPopup('<b>Distrito de Jesús Nazareno</b><br>Huamanga, Ayacucho');
    }

    setupEventListeners() {
        // Filtros del mapa
        document.getElementById('applyFilters')?.addEventListener('click', () => {
            this.applyFilters();
        });

        document.getElementById('toggleHeatmap')?.addEventListener('click', () => {
            this.toggleHeatmap();
        });

        // Eventos de filtros
        const filterElements = [
            'crimeTypeFilter',
            'mapDateFrom',
            'mapDateTo',
            'timeFilter'
        ];

        filterElements.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.addEventListener('change', () => {
                    this.updateFilters();
                });
            }
        });

        // Click en el mapa para agregar incidentes
        this.map.on('click', (e) => {
            if (window.isAddingIncident) {
                this.selectLocationForIncident(e.latlng);
            }
        });
    }

    setupMapControls() {
        // Control personalizado para herramientas
        const toolsControl = L.control({ position: 'topleft' });
        
        toolsControl.onAdd = function(map) {
            const div = L.DomUtil.create('div', 'map-tools-control');
            div.innerHTML = `
                <div class="map-tools">
                    <button id="centerMapBtn" class="map-tool-btn" title="Centrar mapa">
                        <i class="fas fa-crosshairs"></i>
                    </button>
                    <button id="fullscreenBtn" class="map-tool-btn" title="Pantalla completa">
                        <i class="fas fa-expand"></i>
                    </button>
                    <button id="measureBtn" class="map-tool-btn" title="Medir distancia">
                        <i class="fas fa-ruler"></i>
                    </button>
                </div>
            `;
            return div;
        };

        toolsControl.addTo(this.map);

        // Event listeners para controles personalizados
        document.getElementById('centerMapBtn')?.addEventListener('click', () => {
            this.map.setView(this.centerCoords, 14);
        });

        document.getElementById('fullscreenBtn')?.addEventListener('click', () => {
            this.toggleFullscreen();
        });
    }

    loadIncidentData() {
        // Cargar datos de incidentes desde localStorage o generar datos de ejemplo
        let incidents = JSON.parse(localStorage.getItem('incidents') || '[]');
        
        if (incidents.length === 0) {
            incidents = this.generateSampleIncidents();
            localStorage.setItem('incidents', JSON.stringify(incidents));
        }

        this.displayIncidents(incidents);
    }

    generateSampleIncidents() {
        const sampleIncidents = [];
        const types = ['robo', 'hurto'];
        const statuses = ['reportado', 'investigando', 'resuelto'];
        
        // Generar 50 incidentes de ejemplo
        for (let i = 0; i < 50; i++) {
            const lat = -13.1631 + (Math.random() - 0.5) * 0.03;
            const lng = -74.2236 + (Math.random() - 0.5) * 0.03;
            const date = new Date();
            date.setDate(date.getDate() - Math.floor(Math.random() * 90)); // Últimos 90 días
            
            sampleIncidents.push({
                id: i + 1,
                type: types[Math.floor(Math.random() * types.length)],
                date: date.toISOString().split('T')[0],
                time: `${String(Math.floor(Math.random() * 24)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`,
                latitude: lat,
                longitude: lng,
                location: `Calle ${i + 1}, Jesús Nazareno`,
                description: `Incidente ${i + 1} - Descripción detallada del evento`,
                status: statuses[Math.floor(Math.random() * statuses.length)],
                reportedBy: 'Sistema',
                createdAt: date.toISOString()
            });
        }
        
        return sampleIncidents;
    }

    displayIncidents(incidents) {
        // Limpiar capas existentes
        this.clusterGroup.clearLayers();
        
        if (this.heatmapLayer) {
            this.map.removeLayer(this.heatmapLayer);
        }

        const filteredIncidents = this.filterIncidents(incidents);
        
        // Crear marcadores para cada incidente
        filteredIncidents.forEach(incident => {
            const marker = this.createIncidentMarker(incident);
            this.clusterGroup.addLayer(marker);
        });

        // Preparar datos para mapa de calor
        const heatmapData = filteredIncidents.map(incident => [
            incident.latitude,
            incident.longitude,
            1 // Intensidad
        ]);

        this.heatmapLayer = L.heatLayer(heatmapData, {
            radius: 25,
            blur: 15,
            maxZoom: 17,
            gradient: {
                0.0: 'blue',
                0.5: 'yellow',
                1.0: 'red'
            }
        });

        // Actualizar estadísticas
        this.updateMapStatistics(filteredIncidents);
    }

    createIncidentMarker(incident) {
        const iconClass = incident.type === 'robo' ? 'fa-mask' : 'fa-hand-paper';
        const iconColor = incident.type === 'robo' ? '#e74c3c' : '#f39c12';
        
        const icon = L.divIcon({
            html: `<i class="fas ${iconClass}" style="color: ${iconColor}; font-size: 16px;"></i>`,
            iconSize: [30, 30],
            className: 'custom-incident-marker'
        });

        const marker = L.marker([incident.latitude, incident.longitude], { icon });
        
        const popupContent = `
            <div class="incident-popup">
                <h4><i class="fas ${iconClass}"></i> ${incident.type.toUpperCase()}</h4>
                <p><strong>Fecha:</strong> ${incident.date}</p>
                <p><strong>Hora:</strong> ${incident.time}</p>
                <p><strong>Ubicación:</strong> ${incident.location}</p>
                <p><strong>Estado:</strong> <span class="status-badge ${incident.status}">${incident.status}</span></p>
                <p><strong>Descripción:</strong> ${incident.description}</p>
                <div class="popup-actions">
                    <button onclick="editIncident(${incident.id})" class="btn-edit">
                        <i class="fas fa-edit"></i> Editar
                    </button>
                    <button onclick="viewIncidentDetails(${incident.id})" class="btn-primary">
                        <i class="fas fa-eye"></i> Ver Detalles
                    </button>
                </div>
            </div>
        `;
        
        marker.bindPopup(popupContent);
        marker.incidentData = incident;
        
        return marker;
    }

    filterIncidents(incidents) {
        return incidents.filter(incident => {
            // Filtro por tipo
            if (this.currentFilters.type !== 'all' && incident.type !== this.currentFilters.type) {
                return false;
            }

            // Filtro por fecha
            if (this.currentFilters.dateFrom) {
                if (incident.date < this.currentFilters.dateFrom) {
                    return false;
                }
            }

            if (this.currentFilters.dateTo) {
                if (incident.date > this.currentFilters.dateTo) {
                    return false;
                }
            }

            // Filtro por hora
            if (this.currentFilters.timeRange !== 'all') {
                const hour = parseInt(incident.time.split(':')[0]);
                switch (this.currentFilters.timeRange) {
                    case 'morning':
                        if (hour < 6 || hour >= 12) return false;
                        break;
                    case 'afternoon':
                        if (hour < 12 || hour >= 18) return false;
                        break;
                    case 'evening':
                        if (hour < 18 || hour >= 24) return false;
                        break;
                    case 'dawn':
                        if (hour >= 6) return false;
                        break;
                }
            }

            return true;
        });
    }

    updateFilters() {
        this.currentFilters = {
            type: document.getElementById('crimeTypeFilter')?.value || 'all',
            dateFrom: document.getElementById('mapDateFrom')?.value || null,
            dateTo: document.getElementById('mapDateTo')?.value || null,
            timeRange: document.getElementById('timeFilter')?.value || 'all'
        };
    }

    applyFilters() {
        this.updateFilters();
        this.loadIncidentData();
        
        // Mostrar notificación
        const filteredCount = this.clusterGroup.getLayers().length;
        authManager.showNotification(`Filtros aplicados. ${filteredCount} incidentes mostrados.`, 'success');
    }

    toggleHeatmap() {
        const button = document.getElementById('toggleHeatmap');
        
        if (this.isHeatmapVisible) {
            this.map.removeLayer(this.heatmapLayer);
            this.map.addLayer(this.clusterGroup);
            button.textContent = 'Mapa de Calor';
            button.className = 'btn-secondary';
            this.isHeatmapVisible = false;
        } else {
            this.map.removeLayer(this.clusterGroup);
            this.map.addLayer(this.heatmapLayer);
            button.textContent = 'Vista Normal';
            button.className = 'btn-primary';
            this.isHeatmapVisible = true;
        }
    }

    updateMapStatistics(incidents) {
        const robberies = incidents.filter(i => i.type === 'robo').length;
        const thefts = incidents.filter(i => i.type === 'hurto').length;
        
        // Actualizar contadores en el dashboard si están disponibles
        const totalRobberiesEl = document.getElementById('totalRobberies');
        const totalTheftsEl = document.getElementById('totalThefts');
        
        if (totalRobberiesEl) totalRobberiesEl.textContent = robberies;
        if (totalTheftsEl) totalTheftsEl.textContent = thefts;
    }

    // Funciones para gestión de incidentes
    selectLocationForIncident(latlng) {
        // Actualizar campos del modal de incidente
        document.getElementById('incidentLat').value = latlng.lat.toFixed(6);
        document.getElementById('incidentLng').value = latlng.lng.toFixed(6);
        
        // Geocodificación inversa (simulada)
        const address = `Lat: ${latlng.lat.toFixed(4)}, Lng: ${latlng.lng.toFixed(4)}`;
        document.getElementById('incidentLocation').value = address;
        
        // Agregar marcador temporal
        if (this.tempMarker) {
            this.map.removeLayer(this.tempMarker);
        }
        
        this.tempMarker = L.marker([latlng.lat, latlng.lng], {
            icon: L.divIcon({
                html: '<i class="fas fa-map-pin" style="color: #e74c3c; font-size: 20px;"></i>',
                iconSize: [30, 30],
                className: 'temp-marker'
            })
        }).addTo(this.map);
        
        window.isAddingIncident = false;
        this.map.getContainer().style.cursor = '';
        
        authManager.showNotification('Ubicación seleccionada', 'success');
    }

    enableLocationSelection() {
        window.isAddingIncident = true;
        this.map.getContainer().style.cursor = 'crosshair';
        authManager.showNotification('Haga clic en el mapa para seleccionar la ubicación', 'info');
    }

    clearTempMarker() {
        if (this.tempMarker) {
            this.map.removeLayer(this.tempMarker);
            this.tempMarker = null;
        }
    }

    // Análisis geoespacial
    identifyHotspots(incidents) {
        // Algoritmo simple para identificar puntos calientes
        const gridSize = 0.005; // Tamaño de la cuadrícula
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
        
        // Identificar celdas con alta concentración
        const hotspots = Object.values(grid)
            .filter(cell => cell.count >= 3)
            .sort((a, b) => b.count - a.count)
            .slice(0, 10);
        
        return hotspots;
    }

    displayHotspots(hotspots) {
        // Limpiar hotspots anteriores
        if (this.hotspotsLayer) {
            this.map.removeLayer(this.hotspotsLayer);
        }
        
        this.hotspotsLayer = L.layerGroup();
        
        hotspots.forEach((hotspot, index) => {
            const circle = L.circle([hotspot.centerLat, hotspot.centerLng], {
                color: '#ff6b6b',
                fillColor: '#ff6b6b',
                fillOpacity: 0.3,
                radius: 100 + (hotspot.count * 20)
            });
            
            circle.bindPopup(`
                <div class="hotspot-popup">
                    <h4><i class="fas fa-fire"></i> Punto Caliente #${index + 1}</h4>
                    <p><strong>Incidentes:</strong> ${hotspot.count}</p>
                    <p><strong>Tipos:</strong></p>
                    <ul>
                        <li>Robos: ${hotspot.incidents.filter(i => i.type === 'robo').length}</li>
                        <li>Hurtos: ${hotspot.incidents.filter(i => i.type === 'hurto').length}</li>
                    </ul>
                </div>
            `);
            
            this.hotspotsLayer.addLayer(circle);
        });
        
        this.map.addLayer(this.hotspotsLayer);
        
        // Actualizar contador de hotspots
        const hotspotsEl = document.getElementById('hotspots');
        if (hotspotsEl) hotspotsEl.textContent = hotspots.length;
    }

    toggleFullscreen() {
        const mapContainer = document.querySelector('.map-container');
        
        if (!document.fullscreenElement) {
            mapContainer.requestFullscreen().then(() => {
                setTimeout(() => this.map.invalidateSize(), 100);
            });
        } else {
            document.exitFullscreen().then(() => {
                setTimeout(() => this.map.invalidateSize(), 100);
            });
        }
    }

    // Funciones de utilidad
    getVisibleIncidents() {
        return this.clusterGroup.getLayers().map(layer => layer.incidentData);
    }

    exportMapData() {
        const incidents = this.getVisibleIncidents();
        const data = {
            incidents: incidents,
            filters: this.currentFilters,
            exportDate: new Date().toISOString(),
            bounds: this.map.getBounds()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `incidentes_mapa_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }

    // Método para refrescar el mapa
    refresh() {
        this.loadIncidentData();
        this.map.invalidateSize();
    }
}

// Variables globales para funciones del popup
function editIncident(id) {
    if (window.incidentsManager) {
        window.incidentsManager.editIncident(id);
    }
}

function viewIncidentDetails(id) {
    if (window.incidentsManager) {
        window.incidentsManager.viewIncidentDetails(id);
    }
}

// Inicializar el gestor de mapas
let mapManager;

document.addEventListener('DOMContentLoaded', () => {
    // Esperar a que el elemento del mapa esté disponible
    const checkMapElement = () => {
        if (document.getElementById('map')) {
            mapManager = new MapManager();
            window.mapManager = mapManager;
        } else {
            setTimeout(checkMapElement, 100);
        }
    };
    
    checkMapElement();
});

// Exportar para uso en otros módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MapManager;
}
