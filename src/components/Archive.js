import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Archive.css';

const Archive = () => {
  const [archivedAccounts, setArchivedAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    fetchArchivedAccounts();
  }, []);

  useEffect(() => {
    if (selectedAccount) {
      fetchArchivedOrders(selectedAccount);
    }
  }, [selectedAccount]);

  const fetchArchivedAccounts = async () => {
    try {
      const response = await axios.get('http://localhost:3001/api/archive');
      setArchivedAccounts(response.data);
    } catch (error) {
      console.error('Error fetching archived accounts:', error);
    }
  };

  const fetchArchivedOrders = async (accountId) => {
    try {
      const response = await axios.get(`http://localhost:3001/api/archive/${accountId}/orders`);
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching archived orders:', error);
    }
  };

  return (
    <div className="archive">
      <h1>الأرشيف</h1>

      <div className="archived-accounts-list">
        {archivedAccounts.map((account) => (
          <div
            key={account.id}
            className={`archived-account-card ${selectedAccount === account.id ? 'active' : ''}`}
            onClick={() => setSelectedAccount(account.id)}
          >
            <div className="account-header">
              <h3>{account.senderName}</h3>
              <span className="close-date">تم الإغلاق: {account.closedDate}</span>
            </div>
            <div className="account-summary">
              <div className="summary-item">
                <span>عدد الطلبات:</span>
                <strong>{account.orderCount}</strong>
              </div>
              <div className="summary-item">
                <span>الإجمالي:</span>
                <strong>{account.totalAmount} ج.م</strong>
              </div>
            </div>
            {account.notes && (
              <div className="account-notes">
                <strong>ملاحظات:</strong> {account.notes}
              </div>
            )}
          </div>
        ))}
      </div>

      {selectedAccount && (
        <div className="archived-orders">
          <h2>طلبات الحساب المغلق</h2>
          <div className="orders-table-container">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>رقم البوليصه</th>
                  <th>المرسل إليه</th>
                  <th>التليفون</th>
                  <th>السعر</th>
                  <th>الحالة النهائية</th>
                  <th>ملاحظات</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>{order.orderNumber}</td>
                    <td>{order.recipient}</td>
                    <td>{order.phone}</td>
                    <td>{order.price} ج.م</td>
                    <td>
                      <span className={`status-badge status-${order.status}`}>
                        {order.status}
                      </span>
                    </td>
                    <td>{order.notes || '-'}</td>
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

export default Archive;

