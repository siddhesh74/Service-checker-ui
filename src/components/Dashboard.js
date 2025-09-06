import React, { useState, useEffect } from 'react';
import api from '../config/api';
import ServiceCheck from './ServiceCheck';
import LogsTable from './LogsTable';
import './Dashboard.css';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    totalServiceChecks: 0,
    successfulChecks: 0,
    failedChecks: 0,
    avgResponseTime: 0
  });
  const [loading, setLoading] = useState(true);
  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch recent logs for dashboard stats
      const response = await api.get('/logs?limit=50');
      const logs = response.data.logs || [];
      
      // Calculate stats from logs
      const totalChecks = logs.length;
      const successful = logs.filter(log => log.status === 'success').length;
      const failed = logs.filter(log => log.status === 'error').length;
      const avgTime = logs.reduce((acc, log) => acc + (log.responseTime || 0), 0) / totalChecks || 0;
      
      setStats({
        totalServiceChecks: totalChecks,
        successfulChecks: successful,
        failedChecks: failed,
        avgResponseTime: Math.round(avgTime)
      });
      
      // Set recent activity from logs
      const recentLogs = logs.slice(0, 5).map(log => ({
        id: log._id,
        action: `${log.serviceType?.toUpperCase()} check: ${log.inputValue}`,
        time: new Date(log.createdAt).toLocaleString(),
        type: log.status,
        serviceType: log.serviceType
      }));
      
      setRecentActivity(recentLogs);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Dashboard</h1>
        <p>Welcome back! Here's what's happening with your business today.</p>
        <div className="dashboard-tabs">
          <button 
            onClick={() => setActiveTab('overview')}
            className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          >
            📊 Overview
          </button>
          <button 
            onClick={() => setActiveTab('service-check')}
            className={`tab-btn ${activeTab === 'service-check' ? 'active' : ''}`}
          >
            🔍 Service Check
          </button>
          <button 
            onClick={() => setActiveTab('logs')}
            className={`tab-btn ${activeTab === 'logs' ? 'active' : ''}`}
          >
            📋 Logs
          </button>
        </div>
      </header>

      {activeTab === 'overview' && (
        <>
          <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon total">🔍</div>
          <div className="stat-content">
            <h3>Total Service Checks</h3>
            <p className="stat-number">{stats.totalServiceChecks.toLocaleString()}</p>
            <span className="stat-label">All time</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon success">✅</div>
          <div className="stat-content">
            <h3>Successful Checks</h3>
            <p className="stat-number">{stats.successfulChecks.toLocaleString()}</p>
            <span className="stat-change positive">
              {stats.totalServiceChecks > 0 
                ? `${Math.round((stats.successfulChecks / stats.totalServiceChecks) * 100)}%` 
                : '0%'}
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon failed">❌</div>
          <div className="stat-content">
            <h3>Failed Checks</h3>
            <p className="stat-number">{stats.failedChecks.toLocaleString()}</p>
            <span className="stat-change negative">
              {stats.totalServiceChecks > 0 
                ? `${Math.round((stats.failedChecks / stats.totalServiceChecks) * 100)}%` 
                : '0%'}
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon response">⚡</div>
          <div className="stat-content">
            <h3>Avg Response Time</h3>
            <p className="stat-number">{stats.avgResponseTime}ms</p>
            <span className="stat-label">Average</span>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="recent-activity">
          <h2>Recent Service Checks</h2>
          {loading ? (
            <div className="loading">Loading recent activity...</div>
          ) : (
            <div className="activity-list">
              {recentActivity.length === 0 ? (
                <div className="no-activity">
                  <p>No recent service checks found</p>
                  <p>Start by performing a service check!</p>
                </div>
              ) : (
                recentActivity.map(activity => (
                  <div key={activity.id} className={`activity-item ${activity.type}`}>
                    <div className="activity-icon">
                      {activity.serviceType === 'pincode' && '📍'}
                      {activity.serviceType === 'ifsc' && '🏦'}
                      {activity.serviceType === 'gstin' && '📄'}
                      {activity.serviceType === 'air-quality' && '🌬️'}
                      {activity.serviceType === 'holidays' && '📅'}
                      {!activity.serviceType && (activity.type === 'success' ? '✅' : '❌')}
                    </div>
                    <div className="activity-content">
                      <p>{activity.action}</p>
                      <span className="activity-time">{activity.time}</span>
                    </div>
                    <div className={`activity-status ${activity.type}`}>
                      {activity.type === 'success' ? '✓' : '✗'}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <div className="quick-actions">
          <h2>Available Services</h2>
          <div className="service-grid">
            <div className="service-card">
              <div className="service-icon">📍</div>
              <h4>Pincode Lookup</h4>
              <p>Get location details by pincode</p>
            </div>
            <div className="service-card">
              <div className="service-icon">🏦</div>
              <h4>IFSC Code</h4>
              <p>Bank branch information lookup</p>
            </div>
            <div className="service-card">
              <div className="service-icon">📄</div>
              <h4>GSTIN Validation</h4>
              <p>Validate GST identification numbers</p>
            </div>
            <div className="service-card">
              <div className="service-icon">🌬️</div>
              <h4>Air Quality</h4>
              <p>Check air quality index by city</p>
            </div>
            <div className="service-card">
              <div className="service-icon">📅</div>
              <h4>Public Holidays</h4>
              <p>Get holiday information by year</p>
            </div>
          </div>
        </div>
      </div>
        </>
      )}

      {activeTab === 'service-check' && <ServiceCheck />}
      
      {activeTab === 'logs' && <LogsTable />}
    </div>
  );
};

export default Dashboard;
