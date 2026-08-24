/**
 * Data Importer Module
 * Parses CSV and Excel files, maps column names, and validates imported data records.
 */

const DataImporter = (function () {

  // Map header variations to standardized schema
  const FIELD_MAPPINGS = {
    date: ['date', 'order date', 'sale date', 'created_at', 'timestamp', 'transaction date'],
    orderId: ['order id', 'order_id', 'id', 'invoice', 'order #', 'transaction id'],
    customerName: ['customer name', 'client', 'customer', 'company', 'account name', 'buyer'],
    region: ['region', 'territory', 'location', 'country', 'area', 'zone'],
    category: ['category', 'product category', 'department', 'type', 'group'],
    subcategory: ['subcategory', 'sub-category', 'sub category', 'product type'],
    productName: ['product name', 'product', 'item', 'description', 'sku name'],
    quantity: ['quantity', 'qty', 'units', 'volume', 'amount_sold', 'count'],
    unitPrice: ['unit price', 'price', 'rate', 'item price'],
    netRevenue: ['net revenue', 'revenue', 'total revenue', 'total', 'sales', 'sale amount', 'net sales', 'total price', 'amount'],
    profit: ['profit', 'net profit', 'margin', 'earnings', 'income'],
    salesRep: ['sales rep', 'rep', 'agent', 'salesperson', 'account manager'],
    channel: ['channel', 'sales channel', 'source', 'platform'],
    segment: ['segment', 'customer segment', 'tier', 'market segment']
  };

  /**
   * Parse CSV File using PapaParse
   */
  function parseCSV(file) {
    return new Promise((resolve, reject) => {
      if (typeof Papa === 'undefined') {
        reject(new Error('PapaParse library is missing.'));
        return;
      }

      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        dynamicTyping: true,
        complete: function (results) {
          if (results.errors && results.errors.length > 0 && results.data.length === 0) {
            reject(new Error(results.errors[0].message));
            return;
          }
          const sanitized = processRows(results.data);
          resolve(sanitized);
        },
        error: function (err) {
          reject(err);
        }
      });
    });
  }

  /**
   * Parse Excel (.xlsx, .xls) File using SheetJS XLSX
   */
  function parseExcel(file) {
    return new Promise((resolve, reject) => {
      if (typeof XLSX === 'undefined') {
        reject(new Error('SheetJS XLSX library is missing.'));
        return;
      }

      const reader = new FileReader();
      reader.onload = function (e) {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const jsonRows = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
          
          const sanitized = processRows(jsonRows);
          resolve(sanitized);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = function (err) {
        reject(err);
      };
      reader.readAsArrayBuffer(file);
    });
  }

  /**
   * Map raw object keys to standard schema
   */
  function processRows(rawRows) {
    if (!rawRows || rawRows.length === 0) return [];

    const headers = Object.keys(rawRows[0]);
    const headerMap = {};

    // Auto-detect header column mappings
    Object.keys(FIELD_MAPPINGS).forEach(field => {
      const candidates = FIELD_MAPPINGS[field];
      const match = headers.find(h => candidates.includes(h.toLowerCase().trim()));
      if (match) {
        headerMap[field] = match;
      }
    });

    const sanitizedRows = [];
    const nowStr = new Date().toISOString().split('T')[0];

    rawRows.forEach((row, idx) => {
      const rawDate = headerMap.date ? row[headerMap.date] : nowStr;
      let parsedDate = new Date(rawDate);
      if (isNaN(parsedDate.getTime())) {
        parsedDate = new Date();
      }
      const dateStr = parsedDate.toISOString().split('T')[0];

      const qty = Math.max(1, parseInt(row[headerMap.quantity]) || 1);
      const unitPrice = parseFloat(row[headerMap.unitPrice]) || 100;
      let netRevenue = parseFloat(row[headerMap.netRevenue]);

      if (isNaN(netRevenue)) {
        netRevenue = qty * unitPrice;
      }

      let profit = parseFloat(row[headerMap.profit]);
      if (isNaN(profit)) {
        profit = netRevenue * 0.3; // Default 30% profit margin estimation
      }

      const orderId = row[headerMap.orderId] ? String(row[headerMap.orderId]) : `IMP-${1000 + idx}`;
      const customerName = row[headerMap.customerName] || `Client ${idx + 1}`;
      const region = row[headerMap.region] || 'North America';
      const category = row[headerMap.category] || 'General';
      const subcategory = row[headerMap.subcategory] || 'Standard';
      const productName = row[headerMap.productName] || 'Imported Product';
      const salesRep = row[headerMap.salesRep] || 'Unassigned';
      const channel = row[headerMap.channel] || 'Direct Sales';
      const segment = row[headerMap.segment] || 'Enterprise';

      sanitizedRows.push({
        id: idx + 1,
        orderId: orderId,
        date: dateStr,
        timestamp: parsedDate.getTime(),
        customerName: customerName,
        region: region,
        category: category,
        subcategory: subcategory,
        productName: productName,
        quantity: qty,
        unitPrice: unitPrice,
        grossRevenue: netRevenue,
        discount: 0,
        netRevenue: netRevenue,
        profit: profit,
        profitMarginPct: netRevenue > 0 ? (profit / netRevenue) * 100 : 0,
        salesRep: salesRep,
        channel: channel,
        segment: segment,
        status: 'Completed'
      });
    });

    return sanitizedRows.sort((a, b) => a.timestamp - b.timestamp);
  }

  return {
    parseCSV,
    parseExcel,
    processRows
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = DataImporter;
}
