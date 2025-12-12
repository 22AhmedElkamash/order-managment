import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Navigation.css';

const Navigation = ({ isCollapsed, onToggleCollapse }) => {
  const location = useLocation();

  const menuItems = [
    { path: '/', icon: '📊', label: 'لوحة التحكم' },
    { path: '/orders', icon: '📝', label: 'إدخال الطلبات' },
    { path: '/senders', icon: '👤', label: 'حسابات الراسلين' },
    { path: '/delivery', icon: '🚚', label: 'شيتات المندوبين' },
    { path: '/cash', icon: '💰', label: 'الخزنة' },
    { path: '/daily', icon: '📅', label: 'اليومية' },
    { path: '/archive', icon: '📦', label: 'الأرشيف' },
  ];

  return (
    <nav className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <h2 className={isCollapsed ? 'hidden' : ''}>نظام إدارة الطلبات</h2>
        <button className="toggle-btn" onClick={onToggleCollapse}>
          {isCollapsed ? '→' : '←'}
        </button>
      </div>
      <ul className="menu">
        {menuItems.map((item) => (
          <li key={item.path}>
            <Link
              to={item.path}
              className={`menu-item ${location.pathname === item.path ? 'active' : ''}`}
            >
              <span className="icon">{item.icon}</span>
              {!isCollapsed && <span className="label">{item.label}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default Navigation;


