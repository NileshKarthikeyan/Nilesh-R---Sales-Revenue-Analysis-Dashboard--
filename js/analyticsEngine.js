/**
 * Analytics Engine Module
 * High-performance data aggregation, statistical calculations, and multi-dimensional filtering.
 */

const AnalyticsEngine = (function () {

  let currencySymbol = '₹';
  let currencyRate = 83.5;

  const CURRENCIES = {
    'INR': { symbol: '₹', rate: 83.5 },
    'USD': { symbol: '$', rate: 1.0 },
    'EUR': { symbol: '€', rate: 0.92 },
    'GBP': { symbol: '£', rate: 0.79 },
    'JPY': { symbol: '¥', rate: 155.2 }
  };

  function setCurrency(code) {
    if (CURRENCIES[code]) {
      currencySymbol = CURRENCIES[code].symbol;
      currencyRate = CURRENCIES[code].rate;
    }
  }

  function formatCurrency(amount) {
    const val = amount * currencyRate;
    if (Math.abs(val) >= 1000000) {
      return `${currencySymbol}${(val / 1000000).toFixed(2)}M`;
    } else if (Math.abs(val) >= 1000) {
      return `${currencySymbol}${(val / 1000).toFixed(1)}k`;
    }
    return `${currencySymbol}${val.toFixed(2)}`;
  }

  function formatNumber(num) {
    return new Intl.NumberFormat().format(num);
  }

  function formatPercent(val) {
    const sign = val > 0 ? '+' : '';
    return `${sign}${val.toFixed(1)}%`;
  }

  /**
   * Filter dataset based on filter state
   */
  function filterData(dataset, filters) {
    if (!dataset || !Array.isArray(dataset)) return [];

    return dataset.filter(item => {
      // Date filter
      if (filters.startDate && new Date(item.date) < new Date(filters.startDate)) return false;
      if (filters.endDate && new Date(item.date) > new Date(filters.endDate)) return false;

      // Region filter
      if (filters.region && filters.region !== 'ALL' && item.region !== filters.region) return false;

      // Category filter
      if (filters.category && filters.category !== 'ALL' && item.category !== filters.category) return false;

      // Channel filter
      if (filters.channel && filters.channel !== 'ALL' && item.channel !== filters.channel) return false;

      // Segment filter
      if (filters.segment && filters.segment !== 'ALL' && item.segment !== filters.segment) return false;

      // Status filter
      if (filters.status && filters.status !== 'ALL' && item.status !== filters.status) return false;

      // Search term
      if (filters.search && filters.search.trim() !== '') {
        const query = filters.search.toLowerCase().trim();
        const searchTarget = `${item.orderId} ${item.customerName} ${item.productName} ${item.salesRep} ${item.region} ${item.category}`.toLowerCase();
        if (!searchTarget.includes(query)) return false;
      }

      return true;
    });
  }

  /**
   * Calculate summary KPIs for dataset
   */
  function calculateKPIs(dataset, allDataset = []) {
    if (!dataset || dataset.length === 0) {
      return {
        totalRevenue: 0,
        grossRevenue: 0,
        totalProfit: 0,
        profitMargin: 0,
        totalOrders: 0,
        totalUnits: 0,
        aov: 0,
        cac: 0,
        targetProgress: 0,
        revenueGrowth: 0,
        ordersGrowth: 0,
        profitGrowth: 0
      };
    }

    const totalRevenue = dataset.reduce((acc, row) => acc + (row.netRevenue || 0), 0);
    const grossRevenue = dataset.reduce((acc, row) => acc + (row.grossRevenue || 0), 0);
    const totalProfit = dataset.reduce((acc, row) => acc + (row.profit || 0), 0);
    const totalUnits = dataset.reduce((acc, row) => acc + (row.quantity || 0), 0);
    const totalOrders = dataset.length;

    const profitMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;
    const aov = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    // Simulated CAC based on total marketing allocation (~8% of revenue / orders)
    const estimatedMarketingSpend = totalRevenue * 0.08;
    const cac = totalOrders > 0 ? estimatedMarketingSpend / totalOrders : 0;

    // Target benchmark (e.g. quarterly goal = 1.25x revenue or fixed target)
    const targetRevenue = Math.max(totalRevenue * 1.15, 250000);
    const targetProgress = Math.min(Math.round((totalRevenue / targetRevenue) * 100), 100);

    // Calculate growth vs previous period
    let revenueGrowth = 12.4; // Default baseline growth
    let ordersGrowth = 8.1;
    let profitGrowth = 14.2;

    if (dataset.length > 10) {
      // Half split comparison
      const midPoint = Math.floor(dataset.length / 2);
      const prevHalf = dataset.slice(0, midPoint);
      const currHalf = dataset.slice(midPoint);

      const prevRev = prevHalf.reduce((acc, r) => acc + r.netRevenue, 0);
      const currRev = currHalf.reduce((acc, r) => acc + r.netRevenue, 0);
      if (prevRev > 0) {
        revenueGrowth = ((currRev - prevRev) / prevRev) * 100;
      }

      const prevProf = prevHalf.reduce((acc, r) => acc + r.profit, 0);
      const currProf = currHalf.reduce((acc, r) => acc + r.profit, 0);
      if (prevProf > 0) {
        profitGrowth = ((currProf - prevProf) / prevProf) * 100;
      }
    }

    return {
      totalRevenue,
      grossRevenue,
      totalProfit,
      profitMargin,
      totalOrders,
      totalUnits,
      aov,
      cac,
      targetProgress,
      revenueGrowth,
      ordersGrowth,
      profitGrowth
    };
  }

  /**
   * Aggregates revenue and profit by Month (YYYY-MM)
   */
  function aggregateByMonth(dataset) {
    const monthlyMap = {};

    dataset.forEach(row => {
      const monthKey = row.date.substring(0, 7); // 'YYYY-MM'
      if (!monthlyMap[monthKey]) {
        monthlyMap[monthKey] = {
          month: monthKey,
          revenue: 0,
          grossRevenue: 0,
          profit: 0,
          orders: 0
        };
      }
      monthlyMap[monthKey].revenue += row.netRevenue;
      monthlyMap[monthKey].grossRevenue += row.grossRevenue;
      monthlyMap[monthKey].profit += row.profit;
      monthlyMap[monthKey].orders += 1;
    });

    const months = Object.keys(monthlyMap).sort();
    return {
      labels: months.map(m => {
        const [year, month] = m.split('-');
        const dateObj = new Date(parseInt(year), parseInt(month) - 1, 1);
        return dateObj.toLocaleDateString('default', { month: 'short', year: '2-digit' });
      }),
      revenue: months.map(m => monthlyMap[m].revenue * currencyRate),
      profit: months.map(m => monthlyMap[m].profit * currencyRate),
      orders: months.map(m => monthlyMap[m].orders),
      rawKeys: months
    };
  }

  /**
   * Aggregates by Category
   */
  function aggregateByCategory(dataset) {
    const categoryMap = {};

    dataset.forEach(row => {
      const cat = row.category || 'Other';
      if (!categoryMap[cat]) {
        categoryMap[cat] = { revenue: 0, profit: 0, orders: 0 };
      }
      categoryMap[cat].revenue += row.netRevenue;
      categoryMap[cat].profit += row.profit;
      categoryMap[cat].orders += 1;
    });

    const sortedCats = Object.keys(categoryMap).sort((a, b) => categoryMap[b].revenue - categoryMap[a].revenue);

    return {
      labels: sortedCats,
      revenue: sortedCats.map(c => categoryMap[c].revenue * currencyRate),
      profit: sortedCats.map(c => categoryMap[c].profit * currencyRate),
      orders: sortedCats.map(c => categoryMap[c].orders)
    };
  }

  /**
   * Aggregates Top N Products
   */
  function aggregateTopProducts(dataset, topN = 10) {
    const productMap = {};

    dataset.forEach(row => {
      const prod = row.productName || 'Unknown';
      if (!productMap[prod]) {
        productMap[prod] = { revenue: 0, quantity: 0, profit: 0, category: row.category };
      }
      productMap[prod].revenue += row.netRevenue;
      productMap[prod].quantity += row.quantity;
      productMap[prod].profit += row.profit;
    });

    const sorted = Object.keys(productMap)
      .map(name => ({ name, ...productMap[name] }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, topN);

    return {
      labels: sorted.map(p => p.name),
      revenue: sorted.map(p => p.revenue * currencyRate),
      quantity: sorted.map(p => p.quantity),
      profit: sorted.map(p => p.profit * currencyRate)
    };
  }

  /**
   * Aggregates by Region
   */
  function aggregateByRegion(dataset) {
    const regionMap = {};

    dataset.forEach(row => {
      const reg = row.region || 'Other';
      if (!regionMap[reg]) {
        regionMap[reg] = { revenue: 0, profit: 0, orders: 0 };
      }
      regionMap[reg].revenue += row.netRevenue;
      regionMap[reg].profit += row.profit;
      regionMap[reg].orders += 1;
    });

    const regions = Object.keys(regionMap).sort((a, b) => regionMap[b].revenue - regionMap[a].revenue);

    return {
      labels: regions,
      revenue: regions.map(r => regionMap[r].revenue * currencyRate),
      profit: regions.map(r => regionMap[r].profit * currencyRate),
      margin: regions.map(r => regionMap[r].revenue > 0 ? (regionMap[r].profit / regionMap[r].revenue) * 100 : 0)
    };
  }

  /**
   * Aggregates by Sales Channel
   */
  function aggregateByChannel(dataset) {
    const channelMap = {};

    dataset.forEach(row => {
      const ch = row.channel || 'Direct';
      if (!channelMap[ch]) {
        channelMap[ch] = 0;
      }
      channelMap[ch] += row.netRevenue;
    });

    const channels = Object.keys(channelMap);

    return {
      labels: channels,
      revenue: channels.map(c => channelMap[c] * currencyRate)
    };
  }

  return {
    setCurrency,
    formatCurrency,
    formatNumber,
    formatPercent,
    filterData,
    calculateKPIs,
    aggregateByMonth,
    aggregateByCategory,
    aggregateTopProducts,
    aggregateByRegion,
    aggregateByChannel
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = AnalyticsEngine;
}
