/**
 * Configuración del Sistema de Análisis Geoespacial
 * Jesús Nazareno - Huamanga - Ayacucho
 */

const CONFIG = {
    // Información del sistema
    system: {
        name: 'Sistema de Análisis Geoespacial',
        version: '1.0.0',
        description: 'Análisis Geoespacial de Robos y Hurtos - Jesús Nazareno',
        author: 'Equipo de Desarrollo',
        lastUpdate: '2025-01-19'
    },

    // Configuración geográfica
    geography: {
        district: {
            name: 'Jesús Nazareno',
            province: 'Huamanga',
            region: 'Ayacucho',
            country: 'Perú'
        },
        coordinates: {
            center: [-13.1631, -74.2236],
            bounds: {
                southwest: [-13.1800, -74.2400],
                northeast: [-13.1400, -74.2000]
            }
        },
        zoom: {
            default: 14,
            min: 12,
            max: 18
        }
    },

    // Configuración de mapas
    maps: {
        providers: {
            default: 'OpenStreetMap',
            satellite: 'Esri World Imagery',
            terrain: 'OpenTopoMap'
        },
        layers: {
            incidents: true,
            heatmap: true,
            clusters: true,
            boundaries: true,
            patrols: true
        },
        clustering: {
            maxRadius: 50,
            spiderfyOnMaxZoom: true,
            showCoverageOnHover: false
        },
        heatmap: {
            radius: 25,
            blur: 15,
            maxZoom: 17,
            gradient: {
                0.0: 'blue',
                0.5: 'yellow',
                1.0: 'red'
            }
        }
    },

    // Configuración de incidentes
    incidents: {
        types: [
            {
                id: 'robo',
                name: 'Robo',
                icon: 'fa-mask',
                color: '#e74c3c',
                description: 'Sustracción de bienes mediante violencia o amenaza'
            },
            {
                id: 'hurto',
                name: 'Hurto',
                icon: 'fa-hand-paper',
                color: '#f39c12',
                description: 'Sustracción de bienes sin violencia'
            }
        ],
        statuses: [
            {
                id: 'reportado',
                name: 'Reportado',
                color: '#f39c12',
                description: 'Incidente reportado, pendiente de investigación'
            },
            {
                id: 'investigando',
                name: 'En Investigación',
                color: '#3498db',
                description: 'Incidente en proceso de investigación'
            },
            {
                id: 'resuelto',
                name: 'Resuelto',
                color: '#27ae60',
                description: 'Incidente resuelto o cerrado'
            }
        ],
        validation: {
            maxDescriptionLength: 500,
            requiredFields: ['type', 'date', 'time', 'latitude', 'longitude'],
            dateRange: {
                maxPastDays: 365,
                allowFuture: false
            }
        }
    },

    // Configuración de usuarios
    users: {
        roles: [
            {
                id: 'administrador',
                name: 'Administrador',
                permissions: ['all'],
                description: 'Acceso completo al sistema'
            },
            {
                id: 'operador',
                name: 'Operador',
                permissions: [
                    'view_incidents',
                    'create_incidents',
                    'edit_incidents',
                    'view_reports',
                    'export_data'
                ],
                description: 'Gestión de incidentes y reportes'
            },
            {
                id: 'consultor',
                name: 'Consultor',
                permissions: [
                    'view_incidents',
                    'view_reports'
                ],
                description: 'Solo lectura de datos'
            }
        ],
        session: {
            timeout: 30 * 60 * 1000, // 30 minutos
            maxLoginAttempts: 3,
            lockoutDuration: 15 * 60 * 1000 // 15 minutos
        },
        password: {
            minLength: 6,
            requireNumbers: false,
            requireSpecialChars: false,
            requireUppercase: false
        }
    },

    // Configuración de análisis
    analysis: {
        hotspots: {
            gridSize: 0.005, // Tamaño de cuadrícula en grados
            minIncidents: 3, // Mínimo de incidentes para considerar hotspot
            maxHotspots: 10 // Máximo número de hotspots a mostrar
        },
        patterns: {
            timeWindows: {
                morning: { start: 6, end: 12 },
                afternoon: { start: 12, end: 18 },
                evening: { start: 18, end: 24 },
                dawn: { start: 0, end: 6 }
            },
            movingAverageWindow: 7, // días
            trendAnalysisPeriod: 30 // días
        }
    },

    // Configuración de reportes
    reports: {
        formats: ['json', 'csv', 'pdf'],
        defaultPeriod: 30, // días
        maxRecords: 10000,
        charts: {
            colors: [
                '#3498db', '#e74c3c', '#f39c12', '#27ae60',
                '#9b59b6', '#1abc9c', '#34495e', '#e67e22'
            ],
            animations: true,
            responsive: true
        }
    },

    // Configuración de notificaciones
    notifications: {
        duration: 5000, // milisegundos
        position: 'top-right',
        types: {
            success: { color: '#27ae60', icon: 'fa-check-circle' },
            error: { color: '#e74c3c', icon: 'fa-exclamation-circle' },
            warning: { color: '#f39c12', icon: 'fa-exclamation-triangle' },
            info: { color: '#3498db', icon: 'fa-info-circle' }
        }
    },

    // Configuración de almacenamiento
    storage: {
        type: 'localStorage', // localStorage, sessionStorage, indexedDB
        prefix: 'geospatial_',
        encryption: false,
        backup: {
            enabled: true,
            interval: 24 * 60 * 60 * 1000, // 24 horas
            maxBackups: 7
        }
    },

    // Configuración de rendimiento
    performance: {
        maxIncidentsOnMap: 1000,
        clusteringThreshold: 100,
        lazyLoading: true,
        caching: {
            enabled: true,
            duration: 5 * 60 * 1000 // 5 minutos
        }
    },

    // Configuración de API (para futuras integraciones)
    api: {
        baseUrl: '/api/v1',
        timeout: 10000,
        retryAttempts: 3,
        endpoints: {
            incidents: '/incidents',
            users: '/users',
            reports: '/reports',
            auth: '/auth'
        }
    },

    // Configuración de desarrollo
    development: {
        debug: true,
        mockData: true,
        logging: {
            level: 'info', // error, warn, info, debug
            console: true,
            storage: false
        }
    },

    // Configuración de accesibilidad
    accessibility: {
        highContrast: false,
        fontSize: 'normal', // small, normal, large
        keyboardNavigation: true,
        screenReader: true
    },

    // Configuración de internacionalización
    i18n: {
        defaultLanguage: 'es',
        supportedLanguages: ['es', 'qu'], // Español, Quechua
        dateFormat: 'DD/MM/YYYY',
        timeFormat: 'HH:mm',
        currency: 'PEN'
    },

    // URLs y recursos externos
    resources: {
        mapTiles: {
            osm: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
            satellite: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
        },
        fonts: {
            fontAwesome: 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css'
        },
        libraries: {
            leaflet: 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
            chartjs: 'https://cdn.jsdelivr.net/npm/chart.js',
            heatmap: 'https://unpkg.com/leaflet.heat@0.2.0/dist/leaflet-heat.js'
        }
    }
};

// Función para obtener configuración
function getConfig(path) {
    return path.split('.').reduce((obj, key) => obj && obj[key], CONFIG);
}

// Función para establecer configuración
function setConfig(path, value) {
    const keys = path.split('.');
    const lastKey = keys.pop();
    const target = keys.reduce((obj, key) => obj[key] = obj[key] || {}, CONFIG);
    target[lastKey] = value;
}

// Validar configuración al cargar
function validateConfig() {
    const required = [
        'geography.coordinates.center',
        'geography.coordinates.bounds',
        'incidents.types',
        'users.roles'
    ];

    const missing = required.filter(path => !getConfig(path));
    
    if (missing.length > 0) {
        console.warn('Configuración incompleta. Faltan:', missing);
    }

    return missing.length === 0;
}

// Exportar configuración
if (typeof window !== 'undefined') {
    window.CONFIG = CONFIG;
    window.getConfig = getConfig;
    window.setConfig = setConfig;
    window.validateConfig = validateConfig;
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CONFIG, getConfig, setConfig, validateConfig };
}
