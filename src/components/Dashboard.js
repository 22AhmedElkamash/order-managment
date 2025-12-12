import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalOrders: 0,
    activeSenders: 0,
    activeDelivery: 0,
    pendingOrders: 0,
    totalCash: 0,
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get('http://localhost:3001/api/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  return (
    <div className="dashboard">
      <h1>لوحة التحكم</h1>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📦</div>
          <div className="stat-info">
            <h3>إجمالي الطلبات</h3>
            <p className="stat-value">{stats.totalOrders}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">👤</div>
          <div className="stat-info">
            <h3>الراسلين النشطين</h3>
            <p className="stat-value">{stats.activeSenders}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🚚</div>
          <div className="stat-info">
            <h3>المندوبين النشطين</h3>
            <p className="stat-value">{stats.activeDelivery}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⏳</div>
          <div className="stat-info">
            <h3>الطلبات المعلقة</h3>
            <p className="stat-value">{stats.pendingOrders}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-info">
            <h3>إجمالي النقدية</h3>
            <p className="stat-value">{stats.totalCash.toFixed(2)} ج.م</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;


