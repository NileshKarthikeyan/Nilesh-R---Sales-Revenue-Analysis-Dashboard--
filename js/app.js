/**
 * App Module - Main Controller
 * Orchestrates user events, filter updates, dashboard rendering, table pagination, and modals.
 */

document.addEventListener('DOMContentLoaded', function () {
  
  // State Storage
  let rawDataset = [];
  let filteredDataset = [];

  let filters = {
    startDate: '',
    endDate: '',
    region: 'ALL',
    category: 'ALL',
    channel: 'ALL',
    segment: 'ALL',
    status: 'ALL',
    search: ''
  };

  let pagination = {
    currentPage: 1,
    pageSize: 10,
    sortColumn: 'date',
    sortDirection: 'desc'
  };

  // DOM Elements
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const currencySelect = document.getElementById('currencySelect');
  const datePresetPills = document.querySelectorAll('.preset-pill');
  const startDateInput = document.getElementById('startDateInput');
  const endDateInput = document.getElementById('endDateInput');
  
  const regionSelect = document.getElementById('regionSelect');
  const categorySelect = document.getElementById('categorySelect');
  const channelSelect = document.getElementById('channelSelect');
  const segmentSelect = document.getElementById('segmentSelect');
  const statusSelect = document.getElementById('statusSelect');
  const resetFiltersBtn = document.getElementById('resetFiltersBtn');
  const toggleFiltersBtn = document.getElementById('toggleFiltersBtn');
  const filterGrid = document.querySelector('.filter-grid');

  const mobileNavToggle = document.getElementById('mobileNavToggle');
  const navActions = document.getElementById('navActions');
  const navBackdrop = document.getElementById('navBackdrop');

  const tableSearchInput = document.getElementById('tableSearchInput');
  const pageSizeSelect = document.getElementById('pageSizeSelect');
  const tableBody = document.getElementById('tableBody');
  const paginationInfo = document.getElementById('paginationInfo');
  const prevPageBtn = document.getElementById('prevPageBtn');
  const nextPageBtn = document.getElementById('nextPageBtn');

  // Modals & Buttons
  const importModalBtn = document.getElementById('importModalBtn');
  const sampleDataBtn = document.getElementById('sampleDataBtn');
  const dbSimulatorBtn = document.getElementById('dbSimulatorBtn');
  const exportCsvBtn = document.getElementById('exportCsvBtn');
  const exportExcelBtn = document.getElementById('exportExcelBtn');
  const exportPdfBtn = document.getElementById('exportPdfBtn');

  const fileModal = document.getElementById('fileModal');
  const closeFileModal = document.getElementById('closeFileModal');
  const dropzone = document.getElementById('dropzone');
  const fileInput = document.getElementById('fileInput');

  const dbModal = document.getElementById('dbModal');
  const closeDbModal = document.getElementById('closeDbModal');
  const runQueryBtn = document.getElementById('runQueryBtn');

  function closeMobileNav() {
    if (navActions) navActions.classList.remove('active');
    if (navBackdrop) navBackdrop.classList.remove('active');
  }

  /**
   * Initialize App
   */
  function init() {
    // Sync initial currency
    if (currencySelect) {
      AnalyticsEngine.setCurrency(currencySelect.value);
    }

    // Load initial sample dataset (Enterprise E-Commerce)
    rawDataset = SampleData.getEnterpriseDataset();
    
    populateFilterDropdowns();
    setupEventListeners();
    applyFiltersAndRender();

    showToast('Dashboard initialized with 320 sample enterprise sales records!', 'info');
  }

  /**
   * Populate Filter Dropdowns dynamically
   */
  function populateFilterDropdowns() {
    // Populate Region
    regionSelect.innerHTML = '<option value="ALL">All Regions</option>' + 
      SampleData.REGIONS.map(r => `<option value="${r}">${r}</option>`).join('');

    // Populate Category
    const categories = Object.keys(SampleData.CATEGORIES);
    categorySelect.innerHTML = '<option value="ALL">All Categories</option>' + 
      categories.map(c => `<option value="${c}">${c}</option>`).join('');

    // Populate Channel
    channelSelect.innerHTML = '<option value="ALL">All Sales Channels</option>' + 
      SampleData.CHANNELS.map(ch => `<option value="${ch}">${ch}</option>`).join('');

    // Populate Segment
    segmentSelect.innerHTML = '<option value="ALL">All Customer Segments</option>' + 
      SampleData.SEGMENTS.map(s => `<option value="${s}">${s}</option>`).join('');
  }

  /**
   * Setup Event Handlers
   */
  function setupEventListeners() {
    // Mobile Nav Drawer Toggle
    if (mobileNavToggle) {
      mobileNavToggle.addEventListener('click', function (e) {
        e.stopPropagation();
        navActions.classList.toggle('active');
        navBackdrop.classList.toggle('active');
      });
    }

    if (navBackdrop) {
      navBackdrop.addEventListener('click', closeMobileNav);
    }

    // Filter Panel Collapse/Expand Toggle
    if (toggleFiltersBtn && filterGrid) {
      toggleFiltersBtn.addEventListener('click', function () {
        filterGrid.classList.toggle('collapsed');
        const icon = toggleFiltersBtn.querySelector('i');
        if (filterGrid.classList.contains('collapsed')) {
          icon.className = 'fas fa-chevron-down';
        } else {
          icon.className = 'fas fa-chevron-up';
        }
      });
    }

    // Window Resize / Orientation Change Handler
    let resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (window.innerWidth > 992) {
          closeMobileNav();
        }
        applyFiltersAndRender();
      }, 250);
    });

    // Theme Toggle
    themeToggleBtn.addEventListener('click', function () {
      const currentTheme = document.body.getAttribute('data-theme') || 'dark';
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      document.body.setAttribute('data-theme', newTheme);
      
      const icon = themeToggleBtn.querySelector('i');
      if (newTheme === 'light') {
        icon.className = 'fas fa-sun';
      } else {
        icon.className = 'fas fa-moon';
      }
      ChartManager.updateTheme();
      closeMobileNav();
      showToast(`Switched to ${newTheme.toUpperCase()} theme`, 'info');
    });

    // Currency Change
    currencySelect.addEventListener('change', function () {
      AnalyticsEngine.setCurrency(this.value);
      applyFiltersAndRender();
    });

    // Date Preset Pills
    datePresetPills.forEach(pill => {
      pill.addEventListener('click', function () {
        datePresetPills.forEach(p => p.classList.remove('active'));
        this.classList.add('active');

        const preset = this.dataset.preset;
        const now = new Date('2026-08-01'); // Fixed baseline for sample data

        if (preset === 'ALL') {
          startDateInput.value = '';
          endDateInput.value = '';
        } else if (preset === '30D') {
          const start = new Date(now);
          start.setDate(now.getDate() - 30);
          startDateInput.value = start.toISOString().split('T')[0];
          endDateInput.value = now.toISOString().split('T')[0];
        } else if (preset === '90D') {
          const start = new Date(now);
          start.setDate(now.getDate() - 90);
          startDateInput.value = start.toISOString().split('T')[0];
          endDateInput.value = now.toISOString().split('T')[0];
        } else if (preset === 'YTD') {
          startDateInput.value = '2026-01-01';
          endDateInput.value = now.toISOString().split('T')[0];
        }
        updateFilterState();
      });
    });

    // Inputs & Selects
    [startDateInput, endDateInput, regionSelect, categorySelect, channelSelect, segmentSelect, statusSelect].forEach(elem => {
      elem.addEventListener('change', updateFilterState);
    });

    resetFiltersBtn.addEventListener('click', function () {
      startDateInput.value = '';
      endDateInput.value = '';
      regionSelect.value = 'ALL';
      categorySelect.value = 'ALL';
      channelSelect.value = 'ALL';
      segmentSelect.value = 'ALL';
      statusSelect.value = 'ALL';
      tableSearchInput.value = '';

      datePresetPills.forEach(p => p.classList.remove('active'));
      document.querySelector('[data-preset="ALL"]').classList.add('active');

      updateFilterState();
      showToast('Filters reset to default', 'info');
    });

    // Table Search & Pagination
    tableSearchInput.addEventListener('input', function () {
      filters.search = this.value;
      pagination.currentPage = 1;
      applyFiltersAndRender();
    });

    pageSizeSelect.addEventListener('change', function () {
      pagination.pageSize = parseInt(this.value);
      pagination.currentPage = 1;
      renderTable();
    });

    prevPageBtn.addEventListener('click', function () {
      if (pagination.currentPage > 1) {
        pagination.currentPage--;
        renderTable();
      }
    });

    nextPageBtn.addEventListener('click', function () {
      const maxPage = Math.ceil(filteredDataset.length / pagination.pageSize);
      if (pagination.currentPage < maxPage) {
        pagination.currentPage++;
        renderTable();
      }
    });

    // Table Header Sorting
    document.querySelectorAll('.data-table th[data-sort]').forEach(th => {
      th.addEventListener('click', function () {
        const col = this.dataset.sort;
        if (pagination.sortColumn === col) {
          pagination.sortDirection = pagination.sortDirection === 'asc' ? 'desc' : 'asc';
        } else {
          pagination.sortColumn = col;
          pagination.sortDirection = 'desc';
        }
        renderTable();
      });
    });

    // Modal Triggers
    importModalBtn.addEventListener('click', () => {
      closeMobileNav();
      fileModal.classList.add('active');
    });
    closeFileModal.addEventListener('click', () => fileModal.classList.remove('active'));

    dbSimulatorBtn.addEventListener('click', () => {
      closeMobileNav();
      dbModal.classList.add('active');
    });
    closeDbModal.addEventListener('click', () => dbModal.classList.remove('active'));

    // Sample Data Generator Trigger
    sampleDataBtn.addEventListener('click', function () {
      closeMobileNav();
      rawDataset = SampleData.generateDataset(400, '2025-01-01', '2026-08-01');
      applyFiltersAndRender();
      showToast('Generated 400 fresh synthetic transactions!', 'success');
    });

    // File Upload Dropzone
    dropzone.addEventListener('click', () => fileInput.click());

    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    });

    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));

    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      if (e.dataTransfer.files.length > 0) {
        handleFileUpload(e.dataTransfer.files[0]);
      }
    });

    fileInput.addEventListener('change', function () {
      if (this.files.length > 0) {
        handleFileUpload(this.files[0]);
      }
    });

    // Simulated Database Query Execution
    runQueryBtn.addEventListener('click', function () {
      rawDataset = SampleData.generateDataset(500, '2025-06-01', '2026-08-01');
      dbModal.classList.remove('active');
      applyFiltersAndRender();
      showToast('Executed SQL query! Loaded 500 records from mock DB.', 'success');
    });

    // Exports
    exportCsvBtn.addEventListener('click', () => {
      closeMobileNav();
      ExportManager.exportToCSV(filteredDataset);
      showToast('Exported filtered data to CSV!', 'success');
    });

    exportExcelBtn.addEventListener('click', () => {
      closeMobileNav();
      ExportManager.exportToExcel(filteredDataset);
      showToast('Exported filtered data to Excel (.xlsx)!', 'success');
    });

    exportPdfBtn.addEventListener('click', () => {
      closeMobileNav();
      ExportManager.exportToPDF();
    });
  }

  /**
   * File Upload Handler
   */
  function handleFileUpload(file) {
    const ext = file.name.split('.').pop().toLowerCase();
    
    let parsePromise;
    if (ext === 'csv') {
      parsePromise = DataImporter.parseCSV(file);
    } else if (ext === 'xlsx' || ext === 'xls') {
      parsePromise = DataImporter.parseExcel(file);
    } else {
      showToast('Unsupported file type. Please upload CSV or Excel (.xlsx)', 'warning');
      return;
    }

    parsePromise.then(rows => {
      if (rows.length === 0) {
        showToast('Uploaded file contains no rows or invalid headers.', 'warning');
        return;
      }
      rawDataset = rows;
      fileModal.classList.remove('active');
      applyFiltersAndRender();
      showToast(`Successfully imported ${rows.length} rows from ${file.name}!`, 'success');
    }).catch(err => {
      showToast(`Error parsing file: ${err.message}`, 'danger');
    });
  }

  /**
   * Sync Filter UI to filter state
   */
  function updateFilterState() {
    filters.startDate = startDateInput.value;
    filters.endDate = endDateInput.value;
    filters.region = regionSelect.value;
    filters.category = categorySelect.value;
    filters.channel = channelSelect.value;
    filters.segment = segmentSelect.value;
    filters.status = statusSelect.value;

    pagination.currentPage = 1;
    applyFiltersAndRender();
  }

  /**
   * Main Render Pipeline
   */
  function applyFiltersAndRender() {
    // 1. Filter raw data
    filteredDataset = AnalyticsEngine.filterData(rawDataset, filters);

    // 2. Compute KPIs
    const kpis = AnalyticsEngine.calculateKPIs(filteredDataset, rawDataset);

    // 3. Render KPI Cards
    renderKPICards(kpis);

    // 4. Aggregate & Render Charts
    const monthlyData = AnalyticsEngine.aggregateByMonth(filteredDataset);
    ChartManager.initRevenueTrendChart('revenueTrendChart', monthlyData);

    const topProdData = AnalyticsEngine.aggregateTopProducts(filteredDataset, 10);
    ChartManager.initTopProductsChart('topProductsChart', topProdData);

    const catData = AnalyticsEngine.aggregateByCategory(filteredDataset);
    ChartManager.initCategoryChart('categoryChart', catData);

    const regData = AnalyticsEngine.aggregateByRegion(filteredDataset);
    ChartManager.initRegionChart('regionChart', regData);

    const channelData = AnalyticsEngine.aggregateByChannel(filteredDataset);
    ChartManager.initChannelChart('channelChart', channelData);

    // 5. Render AI Insights
    const insights = AIInsights.generateInsights(filteredDataset, kpis);
    AIInsights.renderInsightsUI('aiInsightsContainer', insights);

    // 6. Render Data Table
    renderTable();
  }

  /**
   * Render KPI Cards UI
   */
  function renderKPICards(kpis) {
    document.getElementById('kpiTotalRevenue').innerText = AnalyticsEngine.formatCurrency(kpis.totalRevenue);
    document.getElementById('kpiRevenueGrowth').innerText = AnalyticsEngine.formatPercent(kpis.revenueGrowth);
    
    document.getElementById('kpiNetProfit').innerText = AnalyticsEngine.formatCurrency(kpis.totalProfit);
    document.getElementById('kpiProfitMargin').innerText = `${kpis.profitMargin.toFixed(1)}% Margin`;

    document.getElementById('kpiTotalOrders').innerText = AnalyticsEngine.formatNumber(kpis.totalOrders);
    document.getElementById('kpiTotalUnits').innerText = `${AnalyticsEngine.formatNumber(kpis.totalUnits)} Units Sold`;

    document.getElementById('kpiAov').innerText = AnalyticsEngine.formatCurrency(kpis.aov);
    document.getElementById('kpiCac').innerText = `Est. CAC: ${AnalyticsEngine.formatCurrency(kpis.cac)}`;

    document.getElementById('kpiTargetProgressText').innerText = `${kpis.targetProgress}%`;
    document.getElementById('kpiTargetProgressBar').style.width = `${kpis.targetProgress}%`;
  }

  /**
   * Render Table with sorting and pagination
   */
  function renderTable() {
    // Sort filtered dataset
    const sorted = [...filteredDataset].sort((a, b) => {
      let valA = a[pagination.sortColumn];
      let valB = b[pagination.sortColumn];

      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();

      if (valA < valB) return pagination.sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return pagination.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    // Paginate
    const totalRows = sorted.length;
    const startIndex = (pagination.currentPage - 1) * pagination.pageSize;
    const paginatedRows = sorted.slice(startIndex, startIndex + pagination.pageSize);

    let tbodyHtml = '';
    if (paginatedRows.length === 0) {
      tbodyHtml = `<tr><td colspan="9" style="text-align: center; padding: 2rem; color: var(--text-muted);">No transaction records match your filters.</td></tr>`;
    } else {
      paginatedRows.forEach(row => {
        let badgeClass = 'badge-completed';
        if (row.status === 'Pending') badgeClass = 'badge-pending';
        if (row.status === 'Refunded') badgeClass = 'badge-refunded';
        if (row.status === 'Processing') badgeClass = 'badge-processing';

        tbodyHtml += `
          <tr>
            <td><strong>${row.orderId}</strong></td>
            <td>${row.date}</td>
            <td>${row.customerName}</td>
            <td><span class="badge" style="background: var(--bg-surface-elevated); color: var(--text-primary);">${row.region}</span></td>
            <td>${row.category}</td>
            <td>${row.productName}</td>
            <td>${row.quantity}</td>
            <td><strong>${AnalyticsEngine.formatCurrency(row.netRevenue)}</strong></td>
            <td><span class="badge ${badgeClass}">${row.status}</span></td>
          </tr>
        `;
      });
    }

    tableBody.innerHTML = tbodyHtml;

    // Update Pagination Info
    const endRow = Math.min(startIndex + pagination.pageSize, totalRows);
    paginationInfo.innerText = totalRows > 0 ? `Showing ${startIndex + 1} - ${endRow} of ${totalRows} orders` : 'Showing 0 orders';

    prevPageBtn.disabled = pagination.currentPage === 1;
    nextPageBtn.disabled = endRow >= totalRows;
  }

  /**
   * Helper Toast Notification
   */
  function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<i class="fas fa-info-circle"></i> <span>${message}</span>`;

    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }

  // Run Init
  init();
});
