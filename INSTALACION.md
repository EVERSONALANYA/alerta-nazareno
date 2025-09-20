# Guía de Instalación y Configuración

## Sistema de Análisis Geoespacial - Jesús Nazareno

### Requisitos del Sistema

#### Navegadores Compatibles
- **Google Chrome**: Versión 80 o superior (Recomendado)
- **Mozilla Firefox**: Versión 75 o superior
- **Microsoft Edge**: Versión 80 o superior
- **Safari**: Versión 13 o superior

#### Especificaciones Técnicas
- **RAM**: Mínimo 4GB (Recomendado 8GB)
- **Resolución**: Mínimo 1024x768 (Recomendado 1920x1080)
- **Conexión a Internet**: Requerida para cargar mapas y librerías

### Instalación

#### Opción 1: Uso Directo (Recomendado para pruebas)
1. Descargar todos los archivos del proyecto
2. Abrir `index.html` directamente en el navegador
3. El sistema funcionará inmediatamente

#### Opción 2: Servidor Web Local
1. Instalar un servidor web local:
   - **Python**: `python -m http.server 8000`
   - **Node.js**: `npx http-server`
   - **PHP**: `php -S localhost:8000`
   - **XAMPP/WAMP**: Copiar archivos a la carpeta web

2. Acceder a `http://localhost:8000`

### Configuración Inicial

#### 1. Verificar Archivos
Asegúrese de que todos los archivos estén presentes:
```
AnalisisGeoespacialJesusNazareno/
├── index.html
├── config.js
├── README.md
├── INSTALACION.md
├── styles/
│   └── main.css
└── js/
    ├── auth.js
    ├── map.js
    ├── incidents.js
    ├── dashboard.js
    ├── charts.js
    └── main.js
```

#### 2. Usuarios por Defecto
El sistema incluye usuarios predefinidos:

**Administrador:**
- Usuario: `admin`
- Contraseña: `admin123`
- Permisos: Acceso completo

**Operadores:**
- Usuario: `operador1` / Contraseña: `operador123`
- Usuario: `operador2` / Contraseña: `operador456`
- Permisos: Gestión de incidentes y reportes

### Primer Uso

#### 1. Acceso al Sistema
1. Abrir la aplicación en el navegador
2. Usar las credenciales de administrador:
   - Usuario: `admin`
   - Contraseña: `admin123`
3. El sistema mostrará el dashboard principal

#### 2. Explorar Funcionalidades
1. **Dashboard**: Vista general de estadísticas
2. **Mapa**: Visualización geoespacial de incidentes
3. **Incidentes**: Gestión de registros
4. **Análisis**: Patrones y tendencias
5. **Reportes**: Exportación de datos

#### 3. Datos de Ejemplo
El sistema genera automáticamente 50 incidentes de ejemplo para demostración.

### Configuración Avanzada

#### Personalizar Ubicación
Editar `config.js`:
```javascript
geography: {
    coordinates: {
        center: [-13.1631, -74.2236], // Coordenadas del centro
        bounds: {
            southwest: [-13.1800, -74.2400],
            northeast: [-13.1400, -74.2000]
        }
    }
}
```

#### Modificar Tipos de Incidentes
En `config.js`:
```javascript
incidents: {
    types: [
        {
            id: 'robo',
            name: 'Robo',
            icon: 'fa-mask',
            color: '#e74c3c'
        },
        // Agregar nuevos tipos aquí
    ]
}
```

#### Cambiar Configuración de Mapas
```javascript
maps: {
    providers: {
        default: 'OpenStreetMap',
        satellite: 'Esri World Imagery'
    },
    zoom: {
        default: 14,
        min: 12,
        max: 18
    }
}
```

### Integración con Base de Datos

#### Para Producción
1. **Backend API**: Crear servicio REST (Node.js, PHP, Python)
2. **Base de Datos**: PostgreSQL con PostGIS (recomendado)
3. **Modificar Módulos**: Actualizar funciones de almacenamiento
4. **Autenticación**: Implementar JWT o similar

#### Ejemplo de Estructura de Base de Datos
```sql
-- Tabla de usuarios
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL,
    full_name VARCHAR(100),
    email VARCHAR(100),
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de incidentes
CREATE TABLE incidents (
    id SERIAL PRIMARY KEY,
    type VARCHAR(20) NOT NULL,
    date DATE NOT NULL,
    time TIME NOT NULL,
    location POINT NOT NULL,
    address TEXT,
    description TEXT,
    status VARCHAR(20) DEFAULT 'reportado',
    reported_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices geoespaciales
CREATE INDEX idx_incidents_location ON incidents USING GIST(location);
CREATE INDEX idx_incidents_date ON incidents(date);
CREATE INDEX idx_incidents_type ON incidents(type);
```

### Solución de Problemas Comunes

#### El mapa no se carga
**Síntomas**: Área gris en lugar del mapa
**Soluciones**:
1. Verificar conexión a internet
2. Comprobar consola del navegador (F12)
3. Verificar que Leaflet.js se cargue correctamente
4. Probar con otro proveedor de mapas

#### Los gráficos no aparecen
**Síntomas**: Espacios vacíos donde deberían estar los gráficos
**Soluciones**:
1. Verificar que Chart.js se cargue
2. Comprobar que hay datos de incidentes
3. Revisar errores en consola
4. Actualizar navegador

#### Problemas de autenticación
**Síntomas**: No puede iniciar sesión
**Soluciones**:
1. Verificar credenciales por defecto
2. Limpiar localStorage del navegador
3. Comprobar que JavaScript esté habilitado
4. Probar en modo incógnito

#### Datos no se guardan
**Síntomas**: Los cambios se pierden al recargar
**Soluciones**:
1. Verificar que localStorage esté habilitado
2. Comprobar espacio disponible en navegador
3. Revisar permisos de almacenamiento
4. Probar en otro navegador

### Optimización de Rendimiento

#### Para Grandes Volúmenes de Datos
1. **Paginación**: Implementar carga por páginas
2. **Clustering**: Usar agrupación en el mapa
3. **Lazy Loading**: Cargar datos bajo demanda
4. **Caché**: Implementar sistema de caché
5. **Índices**: Optimizar consultas de base de datos

#### Configuración de Rendimiento
En `config.js`:
```javascript
performance: {
    maxIncidentsOnMap: 1000,
    clusteringThreshold: 100,
    lazyLoading: true,
    caching: {
        enabled: true,
        duration: 5 * 60 * 1000 // 5 minutos
    }
}
```

### Seguridad

#### Recomendaciones de Producción
1. **HTTPS**: Usar certificado SSL
2. **Autenticación**: Implementar autenticación robusta
3. **Validación**: Validar todos los datos de entrada
4. **Logs**: Registrar todas las acciones
5. **Backups**: Implementar respaldos automáticos
6. **Firewall**: Configurar reglas de acceso

#### Configuración de Seguridad
```javascript
users: {
    session: {
        timeout: 30 * 60 * 1000, // 30 minutos
        maxLoginAttempts: 3,
        lockoutDuration: 15 * 60 * 1000 // 15 minutos
    },
    password: {
        minLength: 8,
        requireNumbers: true,
        requireSpecialChars: true,
        requireUppercase: true
    }
}
```

### Mantenimiento

#### Tareas Regulares
1. **Respaldos**: Exportar datos regularmente
2. **Logs**: Revisar registros de actividad
3. **Actualizaciones**: Mantener librerías actualizadas
4. **Limpieza**: Eliminar datos obsoletos
5. **Monitoreo**: Verificar rendimiento

#### Comandos Útiles
```javascript
// Exportar todos los datos
mainController.exportSystemData();

// Limpiar datos de ejemplo
localStorage.removeItem('incidents');

// Reiniciar configuración
localStorage.clear();
```

### Soporte y Contacto

Para asistencia técnica o consultas sobre el sistema:
- **Email**: soporte@jesusnazereno.gob.pe
- **Teléfono**: (066) 123-456
- **Horario**: Lunes a Viernes, 8:00 AM - 5:00 PM

### Actualizaciones

#### Historial de Versiones
- **v1.0.0** (2025-01-19): Versión inicial
  - Módulos básicos implementados
  - Interfaz responsive
  - Datos de ejemplo incluidos

#### Próximas Funcionalidades
- Módulo de monitoreo en tiempo real
- Integración con GPS de patrullas
- Alertas automáticas por SMS/Email
- Aplicación móvil nativa
- Análisis predictivo con IA

---

**Nota**: Esta guía se actualiza regularmente. Consulte la versión más reciente en el repositorio del proyecto.
