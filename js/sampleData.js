/**
 * Sample Data Module
 * Provides realistic pre-built datasets and synthetic data generation tools.
 */

const SampleData = (function () {
  const REGIONS = ['North America', 'Europe', 'Asia Pacific', 'Latin America', 'Middle East & Africa'];
  
  const CATEGORIES = {
    'Electronics': ['Laptops & PCs', 'Smartphones', 'Audio & Headphones', 'Wearables', 'Monitors & Displays'],
    'Software & SaaS': ['Cloud Enterprise Plan', 'Security Suite Pro', 'Analytics Platform', 'AI Copilot License', 'API Gateway'],
    'Fashion & Apparel': ['Men\'s Apparel', 'Women\'s Fashion', 'Athletic Footwear', 'Luxury Accessories', 'Outerwear'],
    'Home & Office': ['Ergonomic Chairs', 'Standing Desks', 'Smart Lighting', 'Coffee Systems', 'Air Purifiers'],
    'Professional Services': ['Implementation & Onboarding', 'Strategy Consulting', 'Custom Integration', 'Annual Maintenance']
  };

  const PRODUCTS = {
    'Laptops & PCs': [
      { name: 'UltraBook Pro 15"', price: 1499, cost: 950 },
      { name: 'Workstation Extreme X1', price: 2899, cost: 1800 },
      { name: 'Developer Laptop 14"', price: 1299, cost: 820 }
    ],
    'Smartphones': [
      { name: 'Nexus Flagship Phone', price: 999, cost: 550 },
      { name: 'Compact Smart 5G', price: 699, cost: 380 }
    ],
    'Audio & Headphones': [
      { name: 'Studio Noise-Canceling ANC', price: 349, cost: 140 },
      { name: 'Wireless Earbuds Pro', price: 199, cost: 75 }
    ],
    'Wearables': [
      { name: 'Fitness & Health Watch v4', price: 279, cost: 110 }
    ],
    'Monitors & Displays': [
      { name: '4K Curved OLED 34"', price: 899, cost: 520 },
      { name: 'Dual Monitor Hub 27"', price: 449, cost: 240 }
    ],
    'Cloud Enterprise Plan': [
      { name: 'Cloud SaaS Enterprise Tier', price: 4999, cost: 1200 },
      { name: 'Cloud Business Pro Pack', price: 1499, cost: 350 }
    ],
    'Security Suite Pro': [
      { name: 'Zero-Trust Cyber Defense', price: 2999, cost: 600 }
    ],
    'Analytics Platform': [
      { name: 'Enterprise BI & ML Analytics', price: 3500, cost: 700 }
    ],
    'AI Copilot License': [
      { name: 'AI Assistant Seats (50 Pk)', price: 2500, cost: 400 }
    ],
    'API Gateway': [
      { name: 'High-Volume API Suite', price: 1800, cost: 300 }
    ],
    'Men\'s Apparel': [
      { name: 'Tailored Blazer Jacket', price: 249, cost: 90 },
      { name: 'Merino Wool Sweater', price: 129, cost: 40 }
    ],
    'Women\'s Fashion': [
      { name: 'Designer Silk Trench', price: 399, cost: 140 },
      { name: 'Cashmere Cardigan', price: 189, cost: 60 }
    ],
    'Athletic Footwear': [
      { name: 'Marathon Carbon Runner', price: 210, cost: 70 }
    ],
    'Luxury Accessories': [
      { name: 'Italian Leather Briefcase', price: 450, cost: 160 }
    ],
    'Outerwear': [
      { name: 'All-Weather Tech Parka', price: 320, cost: 110 }
    ],
    'Ergonomic Chairs': [
      { name: 'ErgoMaster Mesh Executive', price: 699, cost: 320 }
    ],
    'Standing Desks': [
      { name: 'Dual-Motor Oak Standing Desk', price: 849, cost: 410 }
    ],
    'Smart Lighting': [
      { name: 'Office Ambient Light Bar System', price: 179, cost: 65 }
    ],
    'Coffee Systems': [
      { name: 'Commercial Espresso Center', price: 1499, cost: 700 }
    ],
    'Air Purifiers': [
      { name: 'HEPA 13 Office Purifier Pro', price: 399, cost: 170 }
    ],
    'Implementation & Onboarding': [
      { name: 'Enterprise Onboarding FastTrack', price: 5000, cost: 2000 }
    ],
    'Strategy Consulting': [
      { name: 'Quarterly Revenue Audit', price: 7500, cost: 3000 }
    ],
    'Custom Integration': [
      { name: 'ERP Custom Pipeline Sync', price: 6200, cost: 2200 }
    ],
    'Annual Maintenance': [
      { name: '24/7 SLA Premium Care', price: 3600, cost: 900 }
    ]
  };

  const CHANNELS = ['Direct Sales', 'Online Store', 'Retail Partner', 'Wholesale', 'Affiliate / Referral'];
  const SEGMENTS = ['Enterprise', 'SMB', 'Consumer', 'Government / Edu'];
  const REPS = ['Sarah Jenkins', 'David Chen', 'Elena Rostova', 'Marcus Vance', 'Aisha Patel', 'Alex Morgan', 'Carlos Gomez'];
  const STATUSES = ['Completed', 'Completed', 'Completed', 'Completed', 'Pending', 'Processing', 'Refunded'];

  // Helper random functions
  function randomChoice(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function randomDate(start, end) {
    return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  }

  // Generate dataset
  function generateDataset(count = 250, startDateStr = '2025-01-01', endDateStr = '2026-07-31') {
    const startDate = new Date(startDateStr);
    const endDate = new Date(endDateStr);
    const dataset = [];

    const categoryKeys = Object.keys(CATEGORIES);

    for (let i = 1; i <= count; i++) {
      const date = randomDate(startDate, endDate);
      const category = randomChoice(categoryKeys);
      const subcategory = randomChoice(CATEGORIES[category]);
      const productList = PRODUCTS[subcategory] || [{ name: 'Standard Product', price: 100, cost: 50 }];
      const productObj = randomChoice(productList);

      const qty = (category === 'Software & SaaS' || category === 'Professional Services') ? randomInt(1, 10) : randomInt(1, 25);
      const unitPrice = productObj.price;
      const unitCost = productObj.cost;

      const grossRevenue = unitPrice * qty;
      const discountPct = Math.random() < 0.35 ? randomChoice([0.05, 0.10, 0.15, 0.20]) : 0;
      const discountAmount = Math.round(grossRevenue * discountPct * 100) / 100;
      const netRevenue = Math.round((grossRevenue - discountAmount) * 100) / 100;

      const totalCost = unitCost * qty;
      const profit = Math.round((netRevenue - totalCost) * 100) / 100;
      const profitMarginPct = Math.round((profit / netRevenue) * 1000) / 10;

      const orderId = `ORD-${date.getFullYear()}${(date.getMonth() + 1).toString().padStart(2, '0')}-${(1000 + i)}`;

      dataset.push({
        id: i,
        orderId: orderId,
        date: date.toISOString().split('T')[0],
        timestamp: date.getTime(),
        customerName: `Client ${randomInt(100, 999)} Corp`,
        region: randomChoice(REGIONS),
        category: category,
        subcategory: subcategory,
        productName: productObj.name,
        quantity: qty,
        unitPrice: unitPrice,
        unitCost: unitCost,
        grossRevenue: grossRevenue,
        discount: discountAmount,
        netRevenue: netRevenue,
        profit: profit,
        profitMarginPct: profitMarginPct,
        salesRep: randomChoice(REPS),
        channel: randomChoice(CHANNELS),
        segment: randomChoice(SEGMENTS),
        status: randomChoice(STATUSES)
      });
    }

    // Sort by date ascending
    return dataset.sort((a, b) => a.timestamp - b.timestamp);
  }

  // Pre-cooked Enterprise E-Commerce dataset
  const enterpriseECommerce = generateDataset(320, '2025-01-01', '2026-08-01');

  return {
    generateDataset: generateDataset,
    getEnterpriseDataset: function () {
      return [...enterpriseECommerce];
    },
    REGIONS,
    CATEGORIES,
    CHANNELS,
    SEGMENTS
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = SampleData;
}
