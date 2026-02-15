import React, { useMemo, useCallback, useRef, useState } from 'react';
import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-quartz.css';
import './Dashboard.css';
import { employeeData } from '../data/assessmentData'; // Import from assessmentData.js

const Dashboard = ({ theme = 'ag-theme-quartz' }) => {
  const gridRef = useRef(null);
  const [quickFilterText, setQuickFilterText] = useState('');
  const [rowData] = useState(employeeData); // Using imported employeeData
  const [selectedCount, setSelectedCount] = useState(0); // This is defined
  const [activeFilters, setActiveFilters] = useState(false);
  const [filteredCount, setFilteredCount] = useState(employeeData.length);

  // Icons as SVG components
  const SearchIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="8"></circle>
      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
    </svg>
  );

  const XIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  );

  const FilterIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polygon points="22 3 2 3 10 13 10 21 14 18 14 13 22 3"></polygon>
    </svg>
  );

  const DownloadIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
      <polyline points="7 10 12 15 17 10"></polyline>
      <line x1="12" y1="15" x2="12" y2="3"></line>
    </svg>
  );

  const UsersIcon = () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
      <circle cx="9" cy="7" r="4"></circle>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
      <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
    </svg>
  );

  const CheckIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
      <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
  );

  const AlertIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10"></circle>
      <line x1="12" y1="8" x2="12" y2="12"></line>
      <circle cx="12" cy="16" r="1"></circle>
    </svg>
  );

  // Check if any filters are active
  const checkActiveFilters = useCallback(() => {
    if (gridRef.current?.api) {
      const filterModel = gridRef.current.api.getFilterModel();
      const hasFilters = Object.keys(filterModel).length > 0;
      const hasQuickFilter = quickFilterText?.length > 0;
      setActiveFilters(hasFilters || hasQuickFilter);
      
      const displayedRows = gridRef.current.api.getDisplayedRowCount();
      setFilteredCount(displayedRows);
    }
  }, [quickFilterText]);

  // Formatters for display
  const currencyFormatter = useCallback((params) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(params.value);
  }, []);

  // Date formatter for display in grid
  const dateFormatter = useCallback((params) => {
    if (!params.value) return '';
    const date = new Date(params.value);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  }, []);

  // Custom search highlighter
  const textWithHighlight = (text, searchText) => {
    if (!searchText || !text) return text;
    
    const textStr = text.toString();
    const searchStr = searchText.toString().toLowerCase();
    const lowerText = textStr.toLowerCase();
    
    if (!lowerText.includes(searchStr)) return textStr;
    
    const index = lowerText.indexOf(searchStr);
    const before = textStr.substring(0, index);
    const match = textStr.substring(index, index + searchStr.length);
    const after = textStr.substring(index + searchStr.length);
    
    return (
      <span>
        {before}
        <span className="search-highlight">{match}</span>
        {after}
      </span>
    );
  };

  // Text cell renderer
  const textCellRenderer = useCallback((params) => {
    if (!params.value) return '';
    return textWithHighlight(params.value, quickFilterText);
  }, [quickFilterText]);

  // ID cell renderer
  const idCellRenderer = useCallback((params) => {
    const id = params.value?.toString() || '';
    return (
      <span className="id-cell-content">
        {textWithHighlight(id, quickFilterText)}
      </span>
    );
  }, [quickFilterText]);

  // Email cell renderer
  const emailCellRenderer = useCallback((params) => {
    if (!params.value) return '';
    return (
      <span className="email-cell-content">
        {textWithHighlight(params.value, quickFilterText)}
      </span>
    );
  }, [quickFilterText]);

  // Performance renderer
  const performanceRenderer = useCallback((params) => {
    if (!params.value) return '';
    const rating = params.value;
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    
    return (
      <div className="performance-cell">
        <span className="rating-value">{rating.toFixed(1)}</span>
        <div className="stars-container">
          {[...Array(5)].map((_, i) => (
            <span key={i} className={`star ${i < fullStars ? 'filled' : (hasHalfStar && i === fullStars) ? 'half' : ''}`}>
              {i < fullStars ? '★' : (hasHalfStar && i === fullStars) ? '½' : '☆'}
            </span>
          ))}
        </div>
      </div>
    );
  }, []);

  // Status badge renderer
  const statusRenderer = useCallback((params) => {
    const isActive = params.value;
    return (
      <span className={`status-badge ${isActive ? 'active' : 'inactive'}`}>
        {isActive ? <CheckIcon /> : <AlertIcon />}
        <span>{isActive ? 'Active' : 'Inactive'}</span>
      </span>
    );
  }, []);

  // Department pill renderer
  const departmentRenderer = useCallback((params) => {
    const department = params.value;
    
    const departmentStyles = {
      'Engineering': { 
        background: 'linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)',
      },
      'Marketing': { 
        background: 'linear-gradient(135deg, #7e22ce 0%, #9333ea 100%)',
      },
      'Sales': { 
        background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
      },
      'HR': { 
        background: 'linear-gradient(135deg, #b45309 0%, #d97706 100%)',
      },
      'Finance': { 
        background: 'linear-gradient(135deg, #1e40af 0%, #2563eb 100%)',
      }
    };
    
    const style = departmentStyles[department] || { 
      background: 'linear-gradient(135deg, #64748b 0%, #94a3b8 100%)',
    };
    
    return (
      <span 
        className="department-pill"
        style={style}
      >
        {textWithHighlight(department, quickFilterText)}
      </span>
    );
  }, [quickFilterText]);

  // Column definitions
  const columnDefs = useMemo(() => [
    {
      field: "id",
      headerName: "ID",
      width: 100,
      checkboxSelection: true,
      headerCheckboxSelection: true,
      headerCheckboxSelectionFilteredOnly: true,
      pinned: 'left',
      cellClass: 'id-cell',
      cellRenderer: idCellRenderer,
      filter: 'agNumberColumnFilter',
    },
    {
      field: "firstName",
      headerName: "FIRST NAME",
      width: 130,
      cellRenderer: textCellRenderer,
      filter: 'agTextColumnFilter',
      headerClass: 'uppercase-header',
    },
    {
      field: "lastName",
      headerName: "LAST NAME",
      width: 130,
      cellRenderer: textCellRenderer,
      filter: 'agTextColumnFilter',
      headerClass: 'uppercase-header',
    },
    {
      field: "email",
      headerName: "EMAIL",
      width: 240,
      cellRenderer: emailCellRenderer,
      cellClass: 'email-cell',
      filter: 'agTextColumnFilter',
      headerClass: 'uppercase-header',
    },
    {
      field: "department",
      headerName: "DEPARTMENT",
      width: 150,
      cellRenderer: departmentRenderer,
      filter: 'agTextColumnFilter',
      headerClass: 'uppercase-header',
    },
    {
      field: "position",
      headerName: "POSITION",
      width: 180,
      cellRenderer: textCellRenderer,
      filter: 'agTextColumnFilter',
      headerClass: 'uppercase-header',
    },
    {
      field: "salary",
      headerName: "SALARY",
      width: 130,
      valueFormatter: currencyFormatter,
      filter: 'agNumberColumnFilter',
      cellClass: 'salary-cell',
      type: 'rightAligned',
      headerClass: 'uppercase-header',
    },
    {
      field: "hireDate",
      headerName: "HIRE DATE",
      width: 150,
      valueFormatter: dateFormatter,
      filter: 'agDateColumnFilter',
      headerClass: 'uppercase-header',
      cellStyle: { textAlign: 'center' }
    },
    {
      field: "performanceRating",
      headerName: "PERFORMANCE",
      width: 150,
      cellRenderer: performanceRenderer,
      filter: 'agNumberColumnFilter',
      headerClass: 'uppercase-header',
    },
    {
      field: "isActive",
      headerName: "STATUS",
      width: 150,
      cellRenderer: statusRenderer,
      filter: 'agTextColumnFilter',
      headerClass: 'uppercase-header',
    },
    {
      field: "location",
      headerName: "LOCATION",
      width: 130,
      cellRenderer: textCellRenderer,
      filter: 'agTextColumnFilter',
      headerClass: 'uppercase-header',
    },
  ], [textCellRenderer, idCellRenderer, emailCellRenderer, departmentRenderer, performanceRenderer, statusRenderer, currencyFormatter, dateFormatter]);

  const defaultColDef = useMemo(() => ({
    sortable: true,
    filter: true,
    resizable: true,
    floatingFilter: true,
    floatingFilterComponentParams: { suppressFilterButton: true },
    suppressMenu: true,
  }), []);

  // EXPORT FUNCTIONS - FIXED FOR EXCEL
  const onBtnExport = useCallback(() => {
    if (gridRef.current?.api) {
      const params = {
        fileName: `all-employees-${new Date().toISOString().split('T')[0]}.csv`,
        allColumns: true,
        columnKeys: ['id', 'firstName', 'lastName', 'email', 'department', 'position', 'salary', 'hireDate', 'performanceRating', 'isActive', 'location'],
        processCellCallback: (params) => {
          // Handle different column types for Excel
          if (params.column.getColId() === 'isActive') {
            return params.value ? 'Active' : 'Inactive';
          }
          if (params.column.getColId() === 'salary') {
            return params.value; // Export as raw number, not formatted
          }
          if (params.column.getColId() === 'hireDate') {
            // Format date for Excel - use YYYY-MM-DD format that Excel recognizes
            const date = new Date(params.value);
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`; // Excel will recognize this as a date
          }
          return params.value;
        }
      };
      gridRef.current.api.exportDataAsCsv(params);
      showToast('All employees exported successfully');
    }
  }, []);

  const onBtnExportSelected = useCallback(() => {
    if (gridRef.current?.api) {
      const selectedRows = gridRef.current.api.getSelectedRows();
      if (selectedRows.length === 0) {
        showToast('Please select at least one employee to export', 'warning');
        return;
      }
      
      const params = {
        fileName: `selected-employees-${new Date().toISOString().split('T')[0]}.csv`,
        allColumns: true,
        onlySelected: true,
        columnKeys: ['id', 'firstName', 'lastName', 'email', 'department', 'position', 'salary', 'hireDate', 'performanceRating', 'isActive', 'location'],
        processCellCallback: (params) => {
          // Handle different column types for Excel
          if (params.column.getColId() === 'isActive') {
            return params.value ? 'Active' : 'Inactive';
          }
          if (params.column.getColId() === 'salary') {
            return params.value; // Export as raw number, not formatted
          }
          if (params.column.getColId() === 'hireDate') {
            // Format date for Excel - use YYYY-MM-DD format that Excel recognizes
            const date = new Date(params.value);
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`; // Excel will recognize this as a date
          }
          return params.value;
        }
      };
      gridRef.current.api.exportDataAsCsv(params);
      showToast(`Exported ${selectedRows.length} selected employees`);
    }
  }, []);

  const clearAllFilters = useCallback(() => {
    if (gridRef.current?.api) {
      gridRef.current.api.setFilterModel(null);
      setQuickFilterText('');
      gridRef.current.api.setQuickFilter('');
      gridRef.current.api.deselectAll();
      setSelectedCount(0);
      setActiveFilters(false);
      showToast('All filters cleared');
    }
  }, []);

  const clearSearch = useCallback(() => {
    setQuickFilterText('');
    if (gridRef.current?.api) {
      gridRef.current.api.setQuickFilter('');
    }
  }, []);

  const clearSelection = useCallback(() => {
    if (gridRef.current?.api) {
      gridRef.current.api.deselectAll();
      setSelectedCount(0);
    }
  }, []);

  const showToast = (message, type = 'success') => {
    const toast = document.createElement('div');
    toast.className = `toast-notification ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  };

  const onQuickFilterChanged = useCallback((e) => {
    const value = e.target.value;
    setQuickFilterText(value);
    if (gridRef.current?.api) {
      gridRef.current.api.setQuickFilter(value);
      gridRef.current.api.redrawRows();
    }
  }, []);

  const onSelectionChanged = useCallback(() => {
    if (gridRef.current?.api) {
      const selectedNodes = gridRef.current.api.getSelectedNodes();
      const count = selectedNodes.length;
      setSelectedCount(count);
    }
  }, []);

  const onFilterChanged = useCallback(() => {
    checkActiveFilters();
  }, [checkActiveFilters]);

  const onGridReady = useCallback((params) => {
    gridRef.current = params;
    checkActiveFilters();
  }, [checkActiveFilters]);

  return (
    <div className="dashboard-content">
      {/* Header with Title */}
      <h2 className="grid-title">
        <UsersIcon />
        Employee Directory
      </h2>

      {/* Toolbar - All in one row */}
      <div className="grid-toolbar">
        <div className="search-wrapper">
          <div className="search-box">
            <span className="search-icon">
              <SearchIcon />
            </span>
            <input
              type="text"
              placeholder="Search employees..."
              value={quickFilterText}
              onChange={onQuickFilterChanged}
            />
            {quickFilterText && (
              <button className="search-clear" onClick={clearSearch} title="Clear search">
                <XIcon />
              </button>
            )}
          </div>
        </div>

        {/* Selection chip appears here - between search and buttons */}
        {selectedCount > 0 && (
          <div className="selection-chip">
            <span>{selectedCount} selected</span>
            <button onClick={clearSelection} className="chip-clear" title="Clear selection">
              <XIcon />
            </button>
          </div>
        )}

        <div className="action-buttons">
          <button 
            onClick={clearAllFilters} 
            className={`action-btn clear-all ${activeFilters ? 'active' : ''}`}
            title="Clear all filters and selections"
          >
            <FilterIcon />
            <span>Clear</span>
            {activeFilters && <span className="active-dot"></span>}
          </button>

          <div className="export-group">
            <button onClick={onBtnExport} className="action-btn export">
              <DownloadIcon />
              <span>Export All</span>
            </button>
            <button onClick={onBtnExportSelected} className="action-btn export-selected">
              <DownloadIcon />
              <span>Export Selected</span>
            </button>
          </div>
        </div>
      </div>

      {/* AG Grid */}
      <div className="ag-grid-wrapper">
        <div className={`${theme} grid-container`}>
          <AgGridReact
            ref={gridRef}
            rowData={rowData}
            columnDefs={columnDefs}
            defaultColDef={defaultColDef}
            pagination={true}
            paginationPageSize={10}
            paginationPageSizeSelector={[5, 10, 20, 50]}
            rowSelection="multiple"
            animateRows={true}
            rowHeight={58}
            headerHeight={68}
            onGridReady={onGridReady}
            onSelectionChanged={onSelectionChanged}
            onFilterChanged={onFilterChanged}
            domLayout="normal"
            enableCellTextSelection={true}
            ensureDomOrder={true}
            rowClass="ag-row-animation"
            overlayLoadingTemplate='<span class="ag-overlay-loading-center">Loading employees...</span>'
            overlayNoRowsTemplate='<span class="ag-overlay-loading-center">No employees found</span>'
          />
        </div>
      </div>

      {/* Footer Stats */}
      <div className="grid-footer">
        <div className="footer-stats">
          <div className="stat-item">
            <span className="stat-label">TOTAL</span>
            <span className="stat-value">{rowData.length}</span>
          </div>
          <div className="stat-divider"></div>
          <div className="stat-item">
            <span className="stat-label">FILTERED</span>
            <span className="stat-value">{filteredCount}</span>
          </div>
          <div className="stat-divider"></div>
          <div className="stat-item">
            <span className="stat-label">ACTIVE</span>
            <span className="stat-value success">
              {rowData.filter(emp => emp.isActive).length}
            </span>
          </div>
          <div className="stat-divider"></div>
          <div className="stat-item">
            <span className="stat-label">SELECTED</span>
            <span className="stat-value">{selectedCount}</span>
          </div>
          {activeFilters && (
            <>
              <div className="stat-divider"></div>
              <div className="stat-item">
                <span className="filter-indicator">
                  <FilterIcon />
                  Filters active
                </span>
              </div>
            </>
          )}
        </div>
        
        <div className="footer-legend">
          <span className="legend-item">
            <span className="legend-dot active"></span>
            Active
          </span>
          <span className="legend-item">
            <span className="legend-dot inactive"></span>
            Inactive
          </span>
          <span className="legend-item">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#fbbf24" stroke="none">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
            </svg>
            Top Performer
          </span>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;