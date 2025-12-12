import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './CashRegister.css';

const CashRegister = () => {
  const [transactions, setTransactions] = useState([]);
  const [formData, setFormData] = useState({
    type: 'advance',
    sender: '',
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
  });
  const [balance, setBalance] = useState(0);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const response = await axios.get('http://localhost:3001/api/cash/transactions');
      setTransactions(response.data);
      calculateBalance(response.data);
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  };

  const calculateBalance = (transactionsList) => {
    const total = transactionsList.reduce((sum, trans) => {
      if (trans.type === 'advance' || trans.type === 'payment') {
        return sum - parseFloat(trans.amount || 0);
      } else {
        return sum + parseFloat(trans.amount || 0);
      }
    }, 0);
    setBalance(total);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:3001/api/cash/transactions', formData);
      alert('تم إضافة المعاملة بنجاح!');
      setFormData({
        type: 'advance',
        sender: '',
        amount: '',
        description: '',
        date: new Date().toISOString().split('T')[0],
      });
      fetchTransactions();
    } catch (error) {
      console.error('Error adding transaction:', error);
      alert('حدث خطأ أثناء إضافة المعاملة');
    }
  };

  const markAsPaid = async (transactionId) => {
    try {
      await axios.put(`http://localhost:3001/api/cash/transactions/${transactionId}`, {
        paid: true,
        paidDate: new Date().toISOString().split('T')[0],
      });
      fetchTransactions();
      alert('تم تسجيل الدفعة!');
    } catch (error) {
      console.error('Error marking as paid:', error);
      alert('حدث خطأ أثناء تسجيل الدفعة');
    }
  };

  return (
    <div className="cash-register">
      <h1>الخزنة</h1>

      <div className="balance-card">
        <h2>الرصيد الحالي</h2>
        <p className={`balance-amount ${balance >= 0 ? 'positive' : 'negative'}`}>
          {balance.toFixed(2)} ج.م
        </p>
      </div>

      <div className="transaction-form-container">
        <h2>إضافة معاملة</h2>
        <form onSubmit={handleSubmit} className="transaction-form">
          <div className="form-row">
            <div className="form-group">
              <label>نوع المعاملة *</label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                required
              >
                <option value="advance">سلفه</option>
                <option value="payment">دفعة</option>
                <option value="income">إيراد</option>
                <option value="expense">مصروف</option>
              </select>
            </div>

            <div className="form-group">
              <label>الراسل / الوصف</label>
              <input
                type="text"
                name="sender"
                value={formData.sender}
                onChange={handleChange}
                placeholder="اسم الراسل أو الوصف"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>المبلغ (ج.م) *</label>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                required
                step="0.01"
                min="0"
              />
            </div>

            <div className="form-group">
              <label>التاريخ *</label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>الوصف / الملاحظات</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="3"
              placeholder="وصف تفصيلي للمعاملة..."
            />
          </div>

          <button type="submit" className="submit-btn">
            إضافة المعاملة
          </button>
        </form>
      </div>

      <div className="transactions-list">
        <h2>سجل المعاملات</h2>
        <div className="transactions-table-container">
          <table className="transactions-table">
            <thead>
              <tr>
                <th>التاريخ</th>
                <th>النوع</th>
                <th>الراسل / الوصف</th>
                <th>المبلغ</th>
                <th>الوصف</th>
                <th>الحالة</th>
                <th>إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((transaction) => (
                <tr key={transaction.id}>
                  <td>{transaction.date}</td>
                  <td>
                    <span className={`type-badge type-${transaction.type}`}>
                      {transaction.type === 'advance' && 'سلفه'}
                      {transaction.type === 'payment' && 'دفعة'}
                      {transaction.type === 'income' && 'إيراد'}
                      {transaction.type === 'expense' && 'مصروف'}
                    </span>
                  </td>
                  <td>{transaction.sender || '-'}</td>
                  <td className={transaction.type === 'advance' || transaction.type === 'payment' ? 'negative' : 'positive'}>
                    {transaction.type === 'advance' || transaction.type === 'payment' ? '-' : '+'}
                    {transaction.amount} ج.م
                  </td>
                  <td>{transaction.description || '-'}</td>
                  <td>
                    {transaction.paid ? (
                      <span className="paid-badge">
                        تم الدفع ({transaction.paidDate})
                      </span>
                    ) : (
                      <span className="unpaid-badge">غير مدفوع</span>
                    )}
                  </td>
                  <td>
                    {!transaction.paid && (transaction.type === 'advance' || transaction.type === 'payment') && (
                      <button
                        onClick={() => markAsPaid(transaction.id)}
                        className="btn-mark-paid"
                      >
                        تسجيل الدفعة
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CashRegister;

