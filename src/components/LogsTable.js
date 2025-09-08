import React, { useState, useEffect } from 'react';
import api from '../config/api';
import * as XLSX from 'xlsx';
import './LogsTable.css';

const LogsTable = () => {
  const [logs, setLogs] = useState([]);
  const [filteredLogs, setFilteredLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [useTestData, setUseTestData] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    serviceType: ''
  });

  const serviceTypes = ['pincode', 'ifsc', 'gstin', 'air-quality', 'holidays'];

  useEffect(() => {
    if (useTestData) {
      loadTestLogs();
    } else {
      fetchLogs();
    }
  }, [useTestData, pagination.page, pagination.limit]);
  
  useEffect(() => {
    if (!useTestData) {
      // Reset to page 1 when filters change
      setPagination(prev => ({ ...prev, page: 1 }));
      fetchLogs();
    } else {
      // For test data, apply filters immediately when they change
      applyFilters();
    }
  }, [filters]);

  useEffect(() => {
    if (useTestData) {
      applyFilters();
    } else {
      // For real API data, apply client-side filtering as fallback
      // in case server-side filtering doesn't work properly
      applyClientSideFiltering();
    }
  }, [logs, filters, useTestData]);

  const loadTestLogs = () => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
    const twoDaysAgo = new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000);
    const threeDaysAgo = new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000);
    const lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    const testLogs = [
      {
        _id: '1',
        createdAt: new Date(today.getTime() + 2 * 60 * 60 * 1000).toISOString(), // Today 2 hours ago
        serviceType: 'pincode',
        inputValue: '110001',
        status: 'success',
        responseTime: 234,
        user: { name: 'John Doe', email: 'john@example.com' }
      },
      {
        _id: '2',
        createdAt: new Date(today.getTime() + 1 * 60 * 60 * 1000).toISOString(), // Today 1 hour ago
        serviceType: 'ifsc',
        inputValue: 'SBIN0000123',
        status: 'success',
        responseTime: 189,
        user: { name: 'Jane Smith', email: 'jane@example.com' }
      },
      {
        _id: '3',
        createdAt: yesterday.toISOString(), // Yesterday
        serviceType: 'gstin',
        inputValue: '29ABCDE1234F1Z5',
        status: 'error',
        responseTime: 456,
        user: { name: 'Mike Johnson', email: 'mike@example.com' }
      },
      {
        _id: '4',
        createdAt: new Date(yesterday.getTime() + 12 * 60 * 60 * 1000).toISOString(), // Yesterday afternoon
        serviceType: 'air-quality',
        inputValue: 'Delhi',
        status: 'success',
        responseTime: 312,
        user: { name: 'Sarah Wilson', email: 'sarah@example.com' }
      },
      {
        _id: '5',
        createdAt: twoDaysAgo.toISOString(), // 2 days ago
        serviceType: 'holidays',
        inputValue: '2024',
        status: 'success',
        responseTime: 167,
        user: { name: 'David Brown', email: 'david@example.com' }
      },
      {
        _id: '6',
        createdAt: threeDaysAgo.toISOString(), // 3 days ago
        serviceType: 'pincode',
        inputValue: '400001',
        status: 'success',
        responseTime: 298,
        user: { name: 'Lisa Davis', email: 'lisa@example.com' }
      },
      {
        _id: '7',
        createdAt: lastWeek.toISOString(), // Last week
        serviceType: 'ifsc',
        inputValue: 'HDFC0000456',
        status: 'error',
        responseTime: 523,
        user: { name: 'Tom Anderson', email: 'tom@example.com' }
      },
      {
        _id: '8',
        createdAt: new Date(lastWeek.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
        serviceType: 'gstin',
        inputValue: '27PQRST5678G1H9',
        status: 'success',
        responseTime: 201,
        user: { name: 'Emma Wilson', email: 'emma@example.com' }
      },
      {
        _id: '9',
        createdAt: new Date(lastWeek.getTime() + 4 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago evening
        serviceType: 'air-quality',
        inputValue: 'Mumbai',
        status: 'success',
        responseTime: 278,
        user: { name: 'Alex Chen', email: 'alex@example.com' }
      },
      {
        _id: '10',
        createdAt: new Date(today.getTime() + 30 * 60 * 1000).toISOString(), // Today 30 minutes ago
        serviceType: 'pincode',
        inputValue: '560001',
        status: 'success',
        responseTime: 156,
        user: { name: 'Priya Sharma', email: 'priya@example.com' }
      }
    ];
    
    setLogs(testLogs);
    setLoading(false);
    setError('');
  };

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        ...filters
      };
      
      // Remove empty filter values
      Object.keys(params).forEach(key => {
        if (params[key] === '' || params[key] === null || params[key] === undefined) {
          delete params[key];
        }
      });
      
      console.log('Fetching logs with params:', params);
      const response = await api.get('/logs', { params });
      
      console.log('Logs API response:', response.data);
      
      if (response.data.success) {
        setLogs(response.data.data || []);
        setPagination({
          page: response.data.pagination.page,
          limit: response.data.pagination.limit,
          total: response.data.total,
          pages: response.data.pagination.pages
        });
        setError('');
      } else {
        throw new Error(response.data.message || 'Failed to fetch logs');
      }
    } catch (error) {
      console.error('Failed to fetch logs:', error);
      setError('Failed to fetch logs from server');
      // If API fails, show test data
      setUseTestData(true);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    // Only apply client-side filtering for test data
    if (!useTestData) return;
    
    let filtered = [...logs];

    if (filters.startDate) {
      const startDate = new Date(filters.startDate);
      startDate.setHours(0, 0, 0, 0); // Start of day
      filtered = filtered.filter(log => 
        new Date(log.createdAt || log.timestamp) >= startDate
      );
    }

    if (filters.endDate) {
      const endDate = new Date(filters.endDate);
      endDate.setHours(23, 59, 59, 999); // End of day
      filtered = filtered.filter(log => 
        new Date(log.createdAt || log.timestamp) <= endDate
      );
    }

    if (filters.serviceType) {
      filtered = filtered.filter(log => 
        log.serviceType === filters.serviceType
      );
    }

    // Sort by creation date (newest first)
    filtered.sort((a, b) => new Date(b.createdAt || b.timestamp) - new Date(a.createdAt || a.timestamp));

    setFilteredLogs(filtered);
  };

  const applyClientSideFiltering = () => {
    // Apply client-side filtering for real API data as fallback
    let filtered = [...logs];

    if (filters.startDate) {
      const startDate = new Date(filters.startDate);
      startDate.setHours(0, 0, 0, 0);
      filtered = filtered.filter(log => 
        new Date(log.createdAt || log.timestamp) >= startDate
      );
    }

    if (filters.endDate) {
      const endDate = new Date(filters.endDate);
      endDate.setHours(23, 59, 59, 999);
      filtered = filtered.filter(log => 
        new Date(log.createdAt || log.timestamp) <= endDate
      );
    }

    if (filters.serviceType) {
      filtered = filtered.filter(log => {
        const serviceType = log.serviceType || extractServiceFromEndpoint(log.endpoint);
        return serviceType === filters.serviceType;
      });
    }

    // Sort by creation date (newest first)
    filtered.sort((a, b) => new Date(b.createdAt || b.timestamp) - new Date(a.createdAt || a.timestamp));

    setFilteredLogs(filtered);
  };

  const extractServiceFromEndpoint = (endpoint) => {
    if (!endpoint) return 'unknown';
    if (endpoint.includes('/pincode')) return 'pincode';
    if (endpoint.includes('/ifsc')) return 'ifsc';
    if (endpoint.includes('/gstin')) return 'gstin';
    if (endpoint.includes('/air-quality')) return 'air-quality';
    if (endpoint.includes('/holidays')) return 'holidays';
    return 'other';
  };

  const handleFilterChange = (e) => {
    const newFilters = {
      ...filters,
      [e.target.name]: e.target.value
    };
    setFilters(newFilters);
  };

  const clearFilters = () => {
    setFilters({
      startDate: '',
      endDate: '',
      serviceType: ''
    });
  };

  const exportToExcel = async () => {
    try {
      const response = await api.get('/logs/export/excel', {
        responseType: 'blob',
        params: filters
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `service-logs-${new Date().toISOString().split('T')[0]}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Export to Excel failed:', error);
    }
  };

  const exportToCSV = async () => {
    try {
      const response = await api.get('/logs/export/csv', {
        responseType: 'blob',
        params: filters
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `service-logs-${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Export to CSV failed:', error);
    }
  };

  const exportClientSide = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredLogs);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Service Logs');
    XLSX.writeFile(workbook, `service-logs-${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };
  
  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };
  
  const getDisplayData = () => {
    return filteredLogs;
  };

  const getStatusBadge = (status) => {
    const statusClass = status === 'success' ? 'success' : 'error';
    return <span className={`status-badge ${statusClass}`}>{status}</span>;
  };

  if (loading) {
    return (
      <div className="logs-table">
        <div className="loading">Loading logs...</div>
      </div>
    );
  }

  return (
    <div className="logs-table">
      <div className="logs-header">
        <h2>Service Logs</h2>
        <div className="logs-actions">
          <button 
            onClick={() => setUseTestData(!useTestData)}
            className={`test-btn ${useTestData ? 'active' : ''}`}
            style={{ marginRight: '10px' }}
          >
            {useTestData ? '📊 Using Test Data' : '🧪 Load Test Data'}
          </button>
          <button onClick={exportToCSV} className="export-btn csv">
            📄 Download CSV
          </button>
        </div>
      </div>

      <div className="filters-section">
        <div className="filters-row">
          <div className="filter-group">
            <label>Start Date</label>
            <input
              type="date"
              name="startDate"
              value={filters.startDate}
              onChange={handleFilterChange}
            />
          </div>
          
          <div className="filter-group">
            <label>End Date</label>
            <input
              type="date"
              name="endDate"
              value={filters.endDate}
              onChange={handleFilterChange}
            />
          </div>
          
          <div className="filter-group">
            <label>Service Type</label>
            <select
              name="serviceType"
              value={filters.serviceType}
              onChange={handleFilterChange}
            >
              <option value="">All Services</option>
              {serviceTypes.map(type => (
                <option key={type} value={type}>
                  {type.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
          
          <div className="filter-group">
            <button onClick={clearFilters} className="clear-filters-btn">
              Clear Filters
            </button>
          </div>
          
          <div className="filter-group">
            <span className="filter-info">
              {useTestData 
                ? `Showing ${filteredLogs.length} of ${logs.length} logs`
                : `Showing ${logs.length} of ${pagination.total} logs (Page ${pagination.page} of ${pagination.pages})`
              }
            </span>
          </div>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="table-container">
        <table className="logs-table-content">
          <thead>
            <tr>
              <th>Date & Time</th>
              <th>Service Type</th>
              <th>Input Value</th>
              <th>Status</th>
              <th>Response Time</th>
              <th>User</th>
            </tr>
          </thead>
          <tbody>
            {getDisplayData().length === 0 ? (
              <tr>
                <td colSpan="6" className="no-data">
                  No logs found matching the current filters
                </td>
              </tr>
            ) : (
              getDisplayData().map((log, index) => (
                <tr key={log._id || index}>
                  <td>{formatDate(log.createdAt || log.timestamp)}</td>
                  <td>
                    <span className="service-type-badge">
                      {(log.serviceType || extractServiceFromEndpoint(log.endpoint))?.toUpperCase()}
                    </span>
                  </td>
                  <td>{log.inputValue || log.requestBody || 'N/A'}</td>
                  <td>{getStatusBadge(log.status || (log.statusCode >= 200 && log.statusCode < 300 ? 'success' : 'error'))}</td>
                  <td>{log.responseTime ? `${log.responseTime}ms` : 'N/A'}</td>
                  <td>{log.user?.name || log.user?.email || log.userId || 'Unknown'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="table-footer">
        {useTestData ? (
          <p>Showing {filteredLogs.length} of {logs.length} total logs</p>
        ) : (
          <div className="pagination-controls">
            <button 
              onClick={() => handlePageChange(pagination.page - 1)}
              disabled={pagination.page <= 1}
              className="pagination-btn"
            >
              Previous
            </button>
            <span className="pagination-info">
              Page {pagination.page} of {pagination.pages} ({pagination.total} total logs)
            </span>
            <button 
              onClick={() => handlePageChange(pagination.page + 1)}
              disabled={pagination.page >= pagination.pages}
              className="pagination-btn"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default LogsTable;
