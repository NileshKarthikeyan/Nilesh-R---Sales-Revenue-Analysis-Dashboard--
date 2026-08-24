/**
 * Chart Manager Module
 * Encapsulates Chart.js instances, custom gradients, animations, and dynamic updates.
 */

const ChartManager = (function () {
  let charts = {};

  // Color Palette Definitions
  const COLORS = {
    primary: '#6366f1',
    primaryAlpha: 'rgba(99, 102, 241, 0.25)',
    accentPurple: '#8b5cf6',
    accentCyan: '#06b6d4',
    success: '#10b981',
    successAlpha: 'rgba(16, 185, 129, 0.25)',
    warning: '#f59e0b',
    danger: '#ef4444',
    info: '#3b82f6',
    donut: [
      '#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b',
      '#ec4899', '#3b82f6', '#14b8a6', '#f97316', '#a855f7'
    ]
  };

  function getThemeFontColor() {
    const isLight = document.body.getAttribute('data-theme') === 'light';
    return isLight ? '#475569' : '#94a3b8';
  }

  function getThemeGridColor() {
    const isLight = document.body.getAttribute('data-theme') === 'light';
    return isLight ? 'rgba(0, 0, 0, 0.06)' : 'rgba(255, 255, 255, 0.06)';
  }

  function isMobileView() {
    return window.innerWidth <= 768;
  }

  function getLegendPosition() {
    return isMobileView() ? 'bottom' : 'right';
  }

  /**
   * Helper to create canvas linear gradient
   */
  function createGradient(ctx, color1, color2) {
    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, color1);
    gradient.addColorStop(1, color2);
    return gradient;
  }

  /**
   * Initialize Revenue & Profit Trend Chart
   */
  function initRevenueTrendChart(canvasId, monthlyData) {
    const ctx = document.getElementById(canvasId).getContext('2d');
    if (charts[canvasId]) charts[canvasId].destroy();

    const revGradient = createGradient(ctx, 'rgba(99, 102, 241, 0.4)', 'rgba(99, 102, 241, 0.0)');
    const profGradient = createGradient(ctx, 'rgba(16, 185, 129, 0.3)', 'rgba(16, 185, 129, 0.0)');

    charts[canvasId] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: monthlyData.labels,
        datasets: [
          {
            label: 'Net Revenue',
            data: monthlyData.revenue,
            borderColor: COLORS.primary,
            backgroundColor: revGradient,
            fill: true,
            tension: 0.4,
            borderWidth: 3,
            pointRadius: isMobileView() ? 2 : 4,
            pointHoverRadius: 6,
            pointBackgroundColor: COLORS.primary
          },
          {
            label: 'Net Profit',
            data: monthlyData.profit,
            borderColor: COLORS.success,
            backgroundColor: profGradient,
            fill: true,
            tension: 0.4,
            borderWidth: 2,
            borderDash: [4, 4],
            pointRadius: isMobileView() ? 2 : 3,
            pointHoverRadius: 5,
            pointBackgroundColor: COLORS.success
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: { color: getThemeFontColor(), font: { family: 'Plus Jakarta Sans', weight: '600', size: isMobileView() ? 10 : 12 }, usePointStyle: true }
          },
          tooltip: {
            mode: 'index',
            intersect: false,
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            titleColor: '#fff',
            bodyColor: '#cbd5e1',
            borderColor: COLORS.primary,
            borderWidth: 1,
            padding: 10,
            callbacks: {
              label: function (context) {
                return `${context.dataset.label}: ${AnalyticsEngine.formatCurrency(context.parsed.y)}`;
              }
            }
          }
        },
        scales: {
          x: {
            grid: { color: getThemeGridColor() },
            ticks: { color: getThemeFontColor(), font: { family: 'Plus Jakarta Sans', size: isMobileView() ? 9 : 11 } }
          },
          y: {
            grid: { color: getThemeGridColor() },
            ticks: {
              color: getThemeFontColor(),
              font: { family: 'Plus Jakarta Sans', size: isMobileView() ? 9 : 11 },
              callback: function (val) {
                return AnalyticsEngine.formatCurrency(val);
              }
            }
          }
        }
      }
    });
  }

  /**
   * Initialize Top 10 Products Chart (Horizontal Bar)
   */
  function initTopProductsChart(canvasId, productsData) {
    const ctx = document.getElementById(canvasId).getContext('2d');
    if (charts[canvasId]) charts[canvasId].destroy();

    const barGradient = createGradient(ctx, COLORS.primary, COLORS.accentPurple);

    charts[canvasId] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: productsData.labels,
        datasets: [{
          label: 'Revenue',
          data: productsData.revenue,
          backgroundColor: barGradient,
          borderRadius: 6,
          borderSkipped: false
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            padding: 10,
            callbacks: {
              label: function (ctx) {
                return `Revenue: ${AnalyticsEngine.formatCurrency(ctx.parsed.x)}`;
              }
            }
          }
        },
        scales: {
          x: {
            grid: { color: getThemeGridColor() },
            ticks: {
              color: getThemeFontColor(),
              font: { family: 'Plus Jakarta Sans', size: isMobileView() ? 9 : 11 },
              callback: function (v) { return AnalyticsEngine.formatCurrency(v); }
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: getThemeFontColor(), font: { family: 'Plus Jakarta Sans', size: isMobileView() ? 9 : 11 } }
          }
        }
      }
    });
  }

  /**
   * Initialize Category Share Donut Chart
   */
  function initCategoryChart(canvasId, categoryData) {
    const ctx = document.getElementById(canvasId).getContext('2d');
    if (charts[canvasId]) charts[canvasId].destroy();

    charts[canvasId] = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: categoryData.labels,
        datasets: [{
          data: categoryData.revenue,
          backgroundColor: COLORS.donut,
          borderWidth: 2,
          borderColor: 'transparent',
          hoverOffset: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: isMobileView() ? '60%' : '70%',
        plugins: {
          legend: {
            position: getLegendPosition(),
            labels: { color: getThemeFontColor(), font: { family: 'Plus Jakarta Sans', size: isMobileView() ? 10 : 11 }, usePointStyle: true, padding: isMobileView() ? 6 : 10 }
          },
          tooltip: {
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            padding: 10,
            callbacks: {
              label: function (ctx) {
                const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                const pct = total > 0 ? ((ctx.parsed / total) * 100).toFixed(1) : 0;
                return `${ctx.label}: ${AnalyticsEngine.formatCurrency(ctx.parsed)} (${pct}%)`;
              }
            }
          }
        }
      }
    });
  }

  /**
   * Initialize Regional Bar Chart
   */
  function initRegionChart(canvasId, regionData) {
    const ctx = document.getElementById(canvasId).getContext('2d');
    if (charts[canvasId]) charts[canvasId].destroy();

    charts[canvasId] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: regionData.labels,
        datasets: [
          {
            label: 'Revenue',
            data: regionData.revenue,
            backgroundColor: COLORS.accentCyan,
            borderRadius: 6
          },
          {
            label: 'Profit',
            data: regionData.profit,
            backgroundColor: COLORS.success,
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: { color: getThemeFontColor(), font: { family: 'Plus Jakarta Sans', size: isMobileView() ? 10 : 11 }, usePointStyle: true }
          },
          tooltip: {
            callbacks: {
              label: function (c) {
                return `${c.dataset.label}: ${AnalyticsEngine.formatCurrency(c.parsed.y)}`;
              }
            }
          }
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: getThemeFontColor(), font: { family: 'Plus Jakarta Sans', size: isMobileView() ? 9 : 11 } } },
          y: {
            grid: { color: getThemeGridColor() },
            ticks: {
              color: getThemeFontColor(),
              font: { family: 'Plus Jakarta Sans', size: isMobileView() ? 9 : 11 },
              callback: function (v) { return AnalyticsEngine.formatCurrency(v); }
            }
          }
        }
      }
    });
  }

  /**
   * Initialize Channel Distribution Chart
   */
  function initChannelChart(canvasId, channelData) {
    const ctx = document.getElementById(canvasId).getContext('2d');
    if (charts[canvasId]) charts[canvasId].destroy();

    charts[canvasId] = new Chart(ctx, {
      type: 'polarArea',
      data: {
        labels: channelData.labels,
        datasets: [{
          data: channelData.revenue,
          backgroundColor: COLORS.donut.map(c => c + 'AA')
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: getLegendPosition(), labels: { color: getThemeFontColor(), font: { family: 'Plus Jakarta Sans', size: isMobileView() ? 10 : 11 }, padding: isMobileView() ? 6 : 10 } },
          tooltip: {
            callbacks: {
              label: function (c) {
                return `${c.label}: ${AnalyticsEngine.formatCurrency(c.parsed)}`;
              }
            }
          }
        },
        scales: {
          r: {
            grid: { color: getThemeGridColor() },
            ticks: { display: false }
          }
        }
      }
    });
  }

  /**
   * Update theme colors on all active charts
   */
  function updateTheme() {
    const mobile = isMobileView();
    Object.values(charts).forEach(chart => {
      if (chart.options.scales) {
        if (chart.options.scales.x) {
          if (chart.options.scales.x.grid) chart.options.scales.x.grid.color = getThemeGridColor();
          if (chart.options.scales.x.ticks) chart.options.scales.x.ticks.color = getThemeFontColor();
        }
        if (chart.options.scales.y) {
          if (chart.options.scales.y.grid) chart.options.scales.y.grid.color = getThemeGridColor();
          if (chart.options.scales.y.ticks) chart.options.scales.y.ticks.color = getThemeFontColor();
        }
      }
      if (chart.options.plugins && chart.options.plugins.legend) {
        chart.options.plugins.legend.labels.color = getThemeFontColor();
        if (chart.config.type === 'doughnut' || chart.config.type === 'polarArea') {
          chart.options.plugins.legend.position = mobile ? 'bottom' : 'right';
        }
      }
      chart.update();
    });
  }

  return {
    initRevenueTrendChart,
    initTopProductsChart,
    initCategoryChart,
    initRegionChart,
    initChannelChart,
    updateTheme
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = ChartManager;
}
