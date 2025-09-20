# Sistema de Análisis Geoespacial - Jesús Nazareno

## Descripción

Sistema web para el análisis geoespacial de robos y hurtos en el distrito de Jesús Nazareno, Huamanga, Ayacucho. Diseñado para optimizar el patrullaje y mejorar la seguridad ciudadana mediante la visualización de datos, análisis de patrones y generación de reportes.

## Características Principales

### 🔐 Módulo de Autenticación y Seguridad
- Sistema de login con roles (Administrador/Operador)
- Gestión de usuarios y permisos
- Registro de actividades (logs de auditoría)
- Sesiones con timeout por inactividad
- Encriptación de contraseñas

### 🗺️ Módulo de Visualización Geoespacial
- Mapa interactivo del distrito de Jesús Nazareno
- Visualización de incidentes con marcadores personalizados
- Mapa de calor para identificar zonas críticas
- Agrupación de incidentes (clustering)
- Filtros por fecha, tipo de delito y hora
- Identificación automática de puntos calientes

### 📊 Módulo de Gestión de Incidentes
- Registro de nuevos incidentes con ubicación GPS
- Edición y eliminación de registros
- Importación masiva desde archivos JSON/CSV
- Exportación de datos
- Estados de seguimiento (Reportado/Investigando/Resuelto)
- Validación de datos y geocodificación

### 📈 Módulo de Análisis y Patrones
- Gráficos estadísticos interactivos
- Análisis temporal (por horas, días, meses)
- Identificación de patrones delictivos
- Comparación de períodos
- Distribución por zonas geográficas
- Correlaciones y tendencias

### 🚔 Módulo de Rutas de Patrullaje
- Cálculo de rutas óptimas basadas en puntos calientes
- Sugerencias de horarios de patrullaje
- Visualización de rutas en el mapa
- Optimización por recursos disponibles

### 👁️ Módulo de Monitoreo y Alertas
- Definición de geocercas de interés
- Alertas automáticas por nuevos incidentes
- Monitoreo en tiempo real
- Panel de control de alertas

### 📱 Diseño Responsivo
- Interfaz adaptable a dispositivos móviles
- Acceso desde tablets y smartphones
- Optimizado para uso en campo

## Tecnologías Utilizadas

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Mapas**: Leaflet.js con plugins
- **Gráficos**: Chart.js
- **Almacenamiento**: LocalStorage (demo) / Base de datos (producción)
- **Estilos**: CSS Grid, Flexbox, Responsive Design
- **Iconos**: Font Awesome

## Instalación y Configuración

### Requisitos Previos
- Navegador web moderno (Chrome, Firefox, Edge, Safari)
- Servidor web local (opcional para desarrollo)

### Instalación
1. Descargar o clonar el proyecto
2. Abrir `index.html` en un navegador web
3. O servir desde un servidor web local

### Usuarios por Defecto
- **Administrador**: 
  - Usuario: `admin`
  - Contraseña: `admin123`
- **Operador 1**: 
  - Usuario: `operador1`
  - Contraseña: `operador123`
- **Operador 2**: 
  - Usuario: `operador2`
  - Contraseña: `operador456`

## Estructura del Proyecto

```
AnalisisGeoespacialJesusNazareno/
├── index.html                 # Página principal
├── styles/
│   └── main.css              # Estilos principales
├── js/
│   ├── auth.js               # Módulo de autenticación
│   ├── map.js                # Módulo de mapas
│   ├── incidents.js          # Gestión de incidentes
│   ├── dashboard.js          # Panel de control
│   ├── charts.js             # Gráficos y visualizaciones
│   └── main.js               # Controlador principal
└── README.md                 # Este archivo
```

## Uso del Sistema

### 1. Acceso al Sistema
1. Abrir la aplicación en el navegador
2. Introducir credenciales de usuario
3. El sistema redirigirá al dashboard principal

### 2. Dashboard
- Vista general de estadísticas
- Gráficos de tendencias
- Contadores de incidentes
- Filtros por fecha

### 3. Mapa Interactivo
- Visualizar incidentes en el mapa
- Aplicar filtros por tipo, fecha y hora
- Alternar entre vista normal y mapa de calor
- Hacer clic en marcadores para ver detalles

### 4. Gestión de Incidentes
- **Crear**: Botón "Nuevo Incidente" → Completar formulario → Seleccionar ubicación en mapa
- **Editar**: Clic en botón "Editar" en la tabla o popup del mapa
- **Eliminar**: Botón "Eliminar" (requiere confirmación)
- **Exportar**: Descargar datos en formato JSON

### 5. Análisis de Patrones
- Ver distribución por horas del día
- Analizar tendencias semanales
- Identificar patrones temporales
- Revisar recomendaciones automáticas

## Funcionalidades Avanzadas

### Filtros y Búsquedas
- Filtro por tipo de delito (robo/hurto)
- Filtro por rango de fechas
- Filtro por horarios del día
- Búsqueda por ubicación

### Exportación de Datos
- Exportar incidentes en formato JSON
- Exportar reportes de dashboard
- Exportar datos del mapa con filtros aplicados

### Análisis Geoespacial
- Identificación automática de hotspots
- Cálculo de densidad de incidentes
- Análisis de distribución espacial
- Recomendaciones de patrullaje

## Atajos de Teclado

- `Ctrl + 1`: Ir al Dashboard
- `Ctrl + 2`: Ir al Mapa
- `Ctrl + 3`: Ir a Incidentes
- `Ctrl + S`: Guardado rápido
- `Ctrl + F`: Enfocar búsqueda
- `Escape`: Cerrar modales

## Seguridad y Privacidad

- Contraseñas encriptadas
- Sesiones con timeout automático
- Registro de todas las acciones de usuario
- Validación de permisos por rol
- Protección contra acceso no autorizado

## Requerimientos del Sistema

### Navegadores Compatibles
- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

### Resoluciones Soportadas
- Desktop: 1024x768 mínimo
- Tablet: 768x1024
- Mobile: 375x667 mínimo

## Solución de Problemas

### El mapa no se carga
- Verificar conexión a internet
- Comprobar que JavaScript esté habilitado
- Revisar la consola del navegador para errores

### Los datos no se guardan
- Verificar que LocalStorage esté habilitado
- Comprobar espacio disponible en el navegador
- Revisar permisos de usuario

### Problemas de rendimiento
- Cerrar otras pestañas del navegador
- Actualizar la página
- Limpiar caché del navegador

## Desarrollo y Personalización

### Agregar Nuevos Tipos de Incidentes
1. Modificar el array `types` en `incidents.js`
2. Actualizar los estilos CSS para los nuevos tipos
3. Agregar iconos correspondientes

### Personalizar Colores y Estilos
- Modificar variables CSS en `main.css`
- Actualizar la paleta de colores en `charts.js`
- Cambiar iconos en Font Awesome

### Integrar Base de Datos Real
1. Crear API backend (Node.js, PHP, Python, etc.)
2. Modificar funciones de almacenamiento en cada módulo
3. Implementar autenticación del lado del servidor

## Licencia

Este proyecto está desarrollado para el distrito de Jesús Nazareno, Huamanga, Ayacucho.

## Soporte Técnico

Para soporte técnico o consultas sobre el sistema, contactar al equipo de desarrollo.

---

**Versión**: 1.0.0  
**Fecha**: 2025  
**Desarrollado para**: Distrito de Jesús Nazareno, Huamanga, Ayacucho
