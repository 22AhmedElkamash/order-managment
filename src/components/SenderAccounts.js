import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './SenderAccounts.css';

const SenderAccounts = () => {
  const [senders, setSenders] = useState([]);
  const [selectedSender, setSelectedSender] = useState(null);
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchSenders();
  }, []);

  useEffect(() => {
    if (selectedSender) {
      fetchSenderOrders(selectedSender);
    }
  }, [selectedSender, filter]);

  const fetchSenders = async () => {
    try {
      const response = await axios.get('http://localhost:3001/api/senders');
      setSenders(response.data);
    } catch (error) {
      console.error('Error fetching senders:', error);
    }
  };

  const fetchSenderOrders = async (senderName) => {
    try {
      const response = await axios.get(
        `http://localhost:3001/api/senders/${encodeURIComponent(senderName)}/orders?status=${filter}`
      );
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching sender orders:', error);
    }
  };

  const updateOrderPrice = async (orderId, newPrice) => {
    try {
      await axios.put(`http://localhost:3001/api/orders/${orderId}`, {
        price: newPrice,
        priceModified: true,
      });
      fetchSenderOrders(selectedSender);
      alert('تم تعديل السعر بنجاح!');
    } catch (error) {
      console.error('Error updating price:', error);
      alert('حدث خطأ أثناء تعديل السعر');
    }
  };

  const closeAccount = async () => {
    if (!selectedSender) return;
    
    if (window.confirm(`هل أنت متأكد من إغلاق حساب ${selectedSender}؟`)) {
      try {
        await axios.post(`http://localhost:3001/api/senders/${encodeURIComponent(selectedSender)}/close`);
        alert('تم إغلاق الحساب ونقله للأرشيف!');
        setSelectedSender(null);
        setOrders([]);
        fetchSenders();
      } catch (error) {
        console.error('Error closing account:', error);
        alert('حدث خطأ أثناء إغلاق الحساب');
      }
    }
  };

  const getTotalAmount = () => {
    return orders.reduce((sum, order) => sum + parseFloat(order.price || 0), 0);
  };

  return (
    <div className="sender-accounts">
      <h1>حسابات الراسلين</h1>

      <div className="senders-grid">
        {senders.map((sender) => (
          <div
            key={sender.name}
            className={`sender-card ${selectedSender === sender.name ? 'active' : ''}`}
            onClick={() => setSelectedSender(sender.name)}
          >
            <h3>{sender.name}</h3>
            <div className="sender-stats">
              <div className="stat">
                <span className="label">الطلبات:</span>
                <span className="value">{sender.orderCount || 0}</span>
              </div>
              <div className="stat">
                <span className="label">الإجمالي:</span>
                <span className="value">{sender.totalAmount || 0} ج.م</span>
              </div>
            </div>
            <div className={`status-indicator ${sender.isActive ? 'active' : 'closed'}`}>
              {sender.isActive ? 'نشط' : 'مغلق'}
            </div>
          </div>
        ))}
      </div>

      {selectedSender && (
        <div className="sender-details">
          <div className="details-header">
            <h2>حساب: {selectedSender}</h2>
            <div className="header-actions">
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="filter-select"
              >
                <option value="all">الكل</option>
                <option value="جاري">جاري</option>
                <option value="تم التسليم">تم التسليم</option>
                <option value="ملغي">ملغي</option>
                <option value="مؤجل">مؤجل</option>
                <option value="رجع">رجع</option>
                <option value="تعديل سعر">تعديل سعر</option>
              </select>
              <button onClick={closeAccount} className="btn-close">
                إغلاق الحساب
              </button>
            </div>
          </div>

          <div className="orders-summary">
            <div className="summary-card">
              <span>عدد الطلبات:</span>
              <strong>{orders.length}</strong>
            </div>
            <div className="summary-card">
              <span>الإجمالي:</span>
              <strong>{getTotalAmount().toFixed(2)} ج.م</strong>
            </div>
          </div>

          <div className="orders-table-container">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>رقم البوليصه</th>
                  <th>المرسل إليه</th>
                  <th>التليفون</th>
                  <th>السعر الأصلي</th>
                  <th>السعر المعدل</th>
                  <th>الحالة</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>{order.orderNumber}</td>
                    <td>{order.recipient}</td>
                    <td>{order.phone}</td>
                    <td>{order.originalPrice || order.price} ج.م</td>
                    <td>
                      {order.priceModified ? (
                        <input
                          type="number"
                          defaultValue={order.price}
                          onBlur={(e) => updateOrderPrice(order.id, e.target.value)}
                          className="price-input"
                        />
                      ) : (
                        <span>{order.price} ج.م</span>
                      )}
                    </td>
                    <td>
                      <span className={`status-badge status-${order.status}`}>
                        {order.status}
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => updateOrderPrice(order.id, prompt('أدخل السعر الجديد:', order.price))}
                        className="btn-edit"
                      >
                        تعديل السعر
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default SenderAccounts;


