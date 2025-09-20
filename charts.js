/**
 * Módulo de Gráficos y Visualizaciones
 * Sistema de Análisis Geoespacial - Jesús Nazareno
 */

class ChartsManager {
    constructor() {
        this.charts = {};
        this.defaultColors = {
            primary: '#3498db',
            secondary: '#2ecc71',
            danger: '#e74c3c',
            warning: '#f39c12',
            info: '#17a2b8',
            success: '#28a745',
            dark: '#343a40'
        };
        this.init();
    }

    init() {
        // Configuración global de Chart.js
        Chart.defaults.font.family = "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
        Chart.defaults.font.size = 12;
        Chart.defaults.color = '#333';
        Chart.defaults.plugins.legend.labels.usePointStyle = true;
        Chart.defaults.plugins.legend.labels.padding = 20;
    }

    // Gráfico de distribución de incidentes por zona
    createZoneDistributionChart(canvasId, data) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return null;

        this.destroyChart(canvasId);

        this.charts[canvasId] = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: data.zones,
                datasets: [{
                    label: 'Incidentes por Zona',
                    data: data.counts,
                    backgroundColor: this.generateGradientColors(data.counts.length),
                    borderColor: this.defaultColors.primary,
                    borderWidth: 1,
                    borderRadius: 4,
                    borderSkipped: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Distribución de Incidentes por Zona',
                        font: { size: 16, weight: 'bold' }
                    },
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const total = data.counts.reduce((a, b) => a + b, 0);
                                const percentage = ((context.parsed.y / total) * 100).toFixed(1);
                                return `${context.parsed.y} incidentes (${percentage}%)`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        },
                        title: {
                            display: true,
                            text: 'Número de Incidentes'
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Zonas'
                        }
                    }
                }
            }
        });

        return this.charts[canvasId];
    }

    // Gráfico de tendencia temporal avanzado
    createAdvancedTrendChart(canvasId, data) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return null;

        this.destroyChart(canvasId);

        this.charts[canvasId] = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.labels,
                datasets: [
                    {
                        label: 'Robos',
                        data: data.robberies,
                        borderColor: this.defaultColors.danger,
                        backgroundColor: this.hexToRgba(this.defaultColors.danger, 0.1),
                        tension: 0.4,
                        fill: true,
                        pointBackgroundColor: this.defaultColors.danger,
                        pointBorderColor: '#fff',
                        pointBorderWidth: 2,
                        pointRadius: 4
                    },
                    {
                        label: 'Hurtos',
                        data: data.thefts,
                        borderColor: this.defaultColors.warning,
                        backgroundColor: this.hexToRgba(this.defaultColors.warning, 0.1),
                        tension: 0.4,
                        fill: true,
                        pointBackgroundColor: this.defaultColors.warning,
                        pointBorderColor: '#fff',
                        pointBorderWidth: 2,
                        pointRadius: 4
                    },
                    {
                        label: 'Promedio Móvil',
                        data: this.calculateMovingAverage([...data.robberies, ...data.thefts], 3),
                        borderColor: this.defaultColors.dark,
                        backgroundColor: 'transparent',
                        borderDash: [5, 5],
                        tension: 0.4,
                        pointRadius: 0,
                        borderWidth: 2
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    intersect: false,
                    mode: 'index'
                },
                plugins: {
                    title: {
                        display: true,
                        text: 'Tendencia Temporal de Incidentes',
                        font: { size: 16, weight: 'bold' }
                    },
                    legend: {
                        position: 'top'
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: '#ddd',
                        borderWidth: 1
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        },
                        title: {
                            display: true,
                            text: 'Número de Incidentes'
                        },
                        grid: {
                            color: 'rgba(0, 0, 0, 0.1)'
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Período'
                        },
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });

        return this.charts[canvasId];
    }

    // Gráfico de mapa de calor por horas y días
    createHeatmapChart(canvasId, data) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return null;

        // Para este tipo de gráfico, usaremos una implementación personalizada
        // ya que Chart.js no tiene soporte nativo para heatmaps
        this.createCustomHeatmap(ctx, data);
    }

    createCustomHeatmap(canvas, data) {
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;

        // Limpiar canvas
        ctx.clearRect(0, 0, width, height);

        const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
        const hours = Array.from({ length: 24 }, (_, i) => i);

        const cellWidth = width / 24;
        const cellHeight = height / 7;

        // Encontrar el valor máximo para normalizar colores
        const maxValue = Math.max(...data.flat());

        // Dibujar celdas
        for (let day = 0; day < 7; day++) {
            for (let hour = 0; hour < 24; hour++) {
                const value = data[day][hour] || 0;
                const intensity = value / maxValue;
                
                // Color basado en intensidad
                const red = Math.floor(255 * intensity);
                const blue = Math.floor(255 * (1 - intensity));
                const green = 100;

                ctx.fillStyle = `rgb(${red}, ${green}, ${blue})`;
                ctx.fillRect(hour * cellWidth, day * cellHeight, cellWidth, cellHeight);

                // Borde de celda
                ctx.strokeStyle = '#fff';
                ctx.lineWidth = 1;
                ctx.strokeRect(hour * cellWidth, day * cellHeight, cellWidth, cellHeight);

                // Texto con el valor
                if (value > 0) {
                    ctx.fillStyle = intensity > 0.5 ? '#fff' : '#000';
                    ctx.font = '10px Arial';
                    ctx.textAlign = 'center';
                    ctx.fillText(
                        value.toString(),
                        hour * cellWidth + cellWidth / 2,
                        day * cellHeight + cellHeight / 2 + 3
                    );
                }
            }
        }

        // Etiquetas de días
        ctx.fillStyle = '#333';
        ctx.font = '12px Arial';
        ctx.textAlign = 'right';
        for (let day = 0; day < 7; day++) {
            ctx.fillText(
                days[day],
                -5,
                day * cellHeight + cellHeight / 2 + 4
            );
        }

        // Etiquetas de horas
        ctx.textAlign = 'center';
        for (let hour = 0; hour < 24; hour += 2) {
            ctx.fillText(
                hour.toString(),
                hour * cellWidth + cellWidth / 2,
                height + 15
            );
        }
    }

    // Gráfico de comparación de períodos
    createPeriodComparisonChart(canvasId, currentData, previousData) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return null;

        this.destroyChart(canvasId);

        this.charts[canvasId] = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Robos', 'Hurtos', 'Total'],
                datasets: [
                    {
                        label: 'Período Actual',
                        data: [
                            currentData.robberies,
                            currentData.thefts,
                            currentData.robberies + currentData.thefts
                        ],
                        backgroundColor: this.defaultColors.primary,
                        borderColor: this.defaultColors.primary,
                        borderWidth: 1
                    },
                    {
                        label: 'Período Anterior',
                        data: [
                            previousData.robberies,
                            previousData.thefts,
                            previousData.robberies + previousData.thefts
                        ],
                        backgroundColor: this.defaultColors.secondary,
                        borderColor: this.defaultColors.secondary,
                        borderWidth: 1
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Comparación de Períodos',
                        font: { size: 16, weight: 'bold' }
                    },
                    legend: {
                        position: 'top'
                    },
                    tooltip: {
                        callbacks: {
                            afterLabel: function(context) {
                                const current = currentData.robberies + currentData.thefts;
                                const previous = previousData.robberies + previousData.thefts;
                                const change = current - previous;
                                const percentage = previous > 0 ? ((change / previous) * 100).toFixed(1) : 0;
                                
                                if (context.datasetIndex === 0 && context.dataIndex === 2) {
                                    return `Cambio: ${change > 0 ? '+' : ''}${change} (${percentage}%)`;
                                }
                                return '';
                            }
                        }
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

        return this.charts[canvasId];
    }

    // Gráfico radial de distribución por sectores
    createRadialChart(canvasId, data) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return null;

        this.destroyChart(canvasId);

        this.charts[canvasId] = new Chart(ctx, {
            type: 'polarArea',
            data: {
                labels: data.sectors,
                datasets: [{
                    data: data.values,
                    backgroundColor: this.generateGradientColors(data.values.length, 0.7),
                    borderColor: this.generateGradientColors(data.values.length, 1),
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Distribución por Sectores',
                        font: { size: 16, weight: 'bold' }
                    },
                    legend: {
                        position: 'right'
                    }
                },
                scales: {
                    r: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });

        return this.charts[canvasId];
    }

    // Gráfico de análisis de correlación
    createCorrelationChart(canvasId, data) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return null;

        this.destroyChart(canvasId);

        this.charts[canvasId] = new Chart(ctx, {
            type: 'scatter',
            data: {
                datasets: [{
                    label: 'Correlación Temporal',
                    data: data.points,
                    backgroundColor: this.hexToRgba(this.defaultColors.primary, 0.6),
                    borderColor: this.defaultColors.primary,
                    borderWidth: 1,
                    pointRadius: 5
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Análisis de Correlación',
                        font: { size: 16, weight: 'bold' }
                    },
                    legend: {
                        display: false
                    }
                },
                scales: {
                    x: {
                        type: 'linear',
                        position: 'bottom',
                        title: {
                            display: true,
                            text: data.xLabel || 'Variable X'
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: data.yLabel || 'Variable Y'
                        }
                    }
                }
            }
        });

        return this.charts[canvasId];
    }

    // Funciones de utilidad
    destroyChart(canvasId) {
        if (this.charts[canvasId]) {
            this.charts[canvasId].destroy();
            delete this.charts[canvasId];
        }
    }

    destroyAllCharts() {
        Object.keys(this.charts).forEach(canvasId => {
            this.destroyChart(canvasId);
        });
    }

    generateGradientColors(count, alpha = 1) {
        const colors = [];
        const baseColors = [
            this.defaultColors.primary,
            this.defaultColors.secondary,
            this.defaultColors.danger,
            this.defaultColors.warning,
            this.defaultColors.info,
            this.defaultColors.success
        ];

        for (let i = 0; i < count; i++) {
            const baseColor = baseColors[i % baseColors.length];
            colors.push(this.hexToRgba(baseColor, alpha));
        }

        return colors;
    }

    hexToRgba(hex, alpha) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    calculateMovingAverage(data, windowSize) {
        const result = [];
        for (let i = 0; i < data.length; i++) {
            const start = Math.max(0, i - Math.floor(windowSize / 2));
            const end = Math.min(data.length, i + Math.ceil(windowSize / 2));
            const window = data.slice(start, end);
            const average = window.reduce((sum, val) => sum + val, 0) / window.length;
            result.push(Math.round(average * 100) / 100);
        }
        return result;
    }

    // Exportar gráfico como imagen
    exportChart(canvasId, filename) {
        const chart = this.charts[canvasId];
        if (!chart) {
            console.error(`Gráfico ${canvasId} no encontrado`);
            return;
        }

        const url = chart.toBase64Image();
        const link = document.createElement('a');
        link.download = filename || `grafico_${canvasId}_${new Date().toISOString().split('T')[0]}.png`;
        link.href = url;
        link.click();
    }

    // Actualizar datos de un gráfico existente
    updateChartData(canvasId, newData) {
        const chart = this.charts[canvasId];
        if (!chart) return;

        chart.data = newData;
        chart.update('active');
    }

    // Cambiar tipo de gráfico
    changeChartType(canvasId, newType) {
        const chart = this.charts[canvasId];
        if (!chart) return;

        chart.config.type = newType;
        chart.update('active');
    }

    // Obtener estadísticas de un gráfico
    getChartStats(canvasId) {
        const chart = this.charts[canvasId];
        if (!chart) return null;

        const data = chart.data.datasets[0].data;
        const total = data.reduce((sum, val) => sum + val, 0);
        const average = total / data.length;
        const max = Math.max(...data);
        const min = Math.min(...data);

        return {
            total,
            average: Math.round(average * 100) / 100,
            max,
            min,
            count: data.length
        };
    }

    // Crear gráfico personalizado basado en configuración
    createCustomChart(canvasId, config) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return null;

        this.destroyChart(canvasId);

        // Aplicar configuración por defecto
        const defaultConfig = {
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top'
                    }
                }
            }
        };

        const mergedConfig = this.deepMerge(defaultConfig, config);
        this.charts[canvasId] = new Chart(ctx, mergedConfig);

        return this.charts[canvasId];
    }

    deepMerge(target, source) {
        const output = Object.assign({}, target);
        if (this.isObject(target) && this.isObject(source)) {
            Object.keys(source).forEach(key => {
                if (this.isObject(source[key])) {
                    if (!(key in target))
                        Object.assign(output, { [key]: source[key] });
                    else
                        output[key] = this.deepMerge(target[key], source[key]);
                } else {
                    Object.assign(output, { [key]: source[key] });
                }
            });
        }
        return output;
    }

    isObject(item) {
        return item && typeof item === 'object' && !Array.isArray(item);
    }
}

// Inicializar el gestor de gráficos
let chartsManager;

document.addEventListener('DOMContentLoaded', () => {
    chartsManager = new ChartsManager();
    window.chartsManager = chartsManager;
});

// Exportar para uso en otros módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ChartsManager;
}
