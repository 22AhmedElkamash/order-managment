import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import Navigation from './components/Navigation';
import Dashboard from './components/Dashboard';
import OrderEntry from './components/OrderEntry';
import SenderAccounts from './components/SenderAccounts';
import DeliverySheets from './components/DeliverySheets';
import CashRegister from './components/CashRegister';
import Archive from './components/Archive';
import DailyLog from './components/DailyLog';

function App() {
  const [isNavCollapsed, setIsNavCollapsed] = useState(false);

  const toggleNav = () => {
    setIsNavCollapsed(prev => !prev);
  };

  return (
    <Router>
      <div className={`App ${isNavCollapsed ? 'nav-collapsed' : ''}`}>
        <Navigation isCollapsed={isNavCollapsed} onToggleCollapse={toggleNav} />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/orders" element={<OrderEntry />} />
            <Route path="/senders" element={<SenderAccounts />} />
            <Route path="/delivery" element={<DeliverySheets />} />
            <Route path="/cash" element={<CashRegister />} />
            <Route path="/archive" element={<Archive />} />
            <Route path="/daily" element={<DailyLog />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;


