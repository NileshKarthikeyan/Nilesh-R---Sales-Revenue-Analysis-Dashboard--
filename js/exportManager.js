/**
 * Export Manager Module
 * Export analytics views and datasets to CSV, Excel, and PDF formats.
 */

const ExportManager = (function () {

  /**
   * Export dataset array to CSV file download
   */
  function exportToCSV(dataset, filename = 'sales_analysis_report.csv') {
    if (!dataset || dataset.length === 0) return;

    // Convert dataset array of objects to CSV string
    const fields = [
      'orderId', 'date', 'customerName', 'region', 'category', 
      'productName', 'quantity', 'unitPrice', 'netRevenue', 'profit', 
      'salesRep', 'channel', 'segment', 'status'
    ];

    let csvContent = fields.join(',') + '\n';

    dataset.forEach(row => {
      const values = fields.map(field => {
        let val = row[field] !== undefined ? row[field] : '';
        // Escape quotes
        if (typeof val === 'string') {
          val = `"${val.replace(/"/g, '""')}"`;
        }
        return val;
      });
      csvContent += values.join(',') + '\n';
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  /**
   * Export dataset to Excel (.xlsx) using SheetJS XLSX
   */
  function exportToExcel(dataset, filename = 'sales_analysis_report.xlsx') {
    if (!dataset || dataset.length === 0) return;

    if (typeof XLSX === 'undefined') {
      alert('SheetJS XLSX library is not loaded. Exporting to CSV instead.');
      exportToCSV(dataset, filename.replace('.xlsx', '.csv'));
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(dataset);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sales Data');

    XLSX.writeFile(workbook, filename);
  }

  /**
   * Export Dashboard Executive PDF Report
   */
  function exportToPDF() {
    window.print();
  }

  return {
    exportToCSV,
    exportToExcel,
    exportToPDF
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = ExportManager;
}
