import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ExcelJS from 'exceljs';
import './DailyLog.css';

const DailyLog = () => {
  const [logs, setLogs] = useState([]);
  const [selectedSender, setSelectedSender] = useState('');
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0]);
  const [formData, setFormData] = useState({
    sender: '',
    type: 'payment',
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    fetchLogs();
  }, [selectedSender, dateFilter]);

  const fetchLogs = async () => {
    try {
      const params = {};
      if (selectedSender) params.sender = selectedSender;
      if (dateFilter) params.date = dateFilter;
      
      const response = await axios.get('http://localhost:3001/api/daily-log', { params });
      setLogs(response.data);
    } catch (error) {
      console.error('Error fetching logs:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:3001/api/daily-log', formData);
      alert('تم إضافة السجل بنجاح!');
      setFormData({
        sender: '',
        type: 'payment',
        amount: '',
        description: '',
        date: new Date().toISOString().split('T')[0],
      });
      fetchLogs();
    } catch (error) {
      console.error('Error adding log:', error);
      alert('حدث خطأ أثناء إضافة السجل');
    }
  };

  const exportToExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('اليومية');

    worksheet.columns = [
      { header: 'التاريخ', key: 'date', width: 15 },
      { header: 'الراسل', key: 'sender', width: 20 },
      { header: 'النوع', key: 'type', width: 15 },
      { header: 'المبلغ', key: 'amount', width: 15 },
      { header: 'الوصف', key: 'description', width: 30 },
    ];

    logs.forEach((log) => {
      worksheet.addRow({
        date: log.date,
        sender: log.sender,
        type: log.type === 'payment' ? 'دفعة' : log.type === 'received' ? 'مستلم' : 'أخرى',
        amount: log.amount,
        description: log.description,
      });
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `اليومية_${dateFilter || 'all'}.xlsx`;
    link.click();
  };

  return (
    <div className="daily-log">
      <h1>اليومية</h1>

      <div className="filters-section">
        <div className="filter-group">
          <label>الراسل:</label>
          <input
            type="text"
            value={selectedSender}
            onChange={(e) => setSelectedSender(e.target.value)}
            placeholder="اسم الراسل (اتركه فارغاً للكل)"
            className="filter-input"
          />
        </div>
        <div className="filter-group">
          <label>التاريخ:</label>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="filter-input"
          />
        </div>
        <button onClick={exportToExcel} className="btn-export">
          تصدير Excel
        </button>
      </div>

      <div className="log-form-container">
        <h2>إضافة سجل جديد</h2>
        <form onSubmit={handleSubmit} className="log-form">
          <div className="form-row">
            <div className="form-group">
              <label>الراسل *</label>
              <input
                type="text"
                name="sender"
                value={formData.sender}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>النوع *</label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                required
              >
                <option value="payment">دفعة</option>
                <option value="received">مستلم</option>
                <option value="other">أخرى</option>
              </select>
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
            <label>الوصف</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="3"
              placeholder="وصف تفصيلي..."
            />
          </div>

          <button type="submit" className="submit-btn">
            إضافة السجل
          </button>
        </form>
      </div>

      <div className="logs-list">
        <h2>سجل اليومية</h2>
        <div className="logs-table-container">
          <table className="logs-table">
            <thead>
              <tr>
                <th>التاريخ</th>
                <th>الراسل</th>
                <th>النوع</th>
                <th>المبلغ</th>
                <th>الوصف</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <td>{log.date}</td>
                  <td>{log.sender}</td>
                  <td>
                    <span className={`type-badge type-${log.type}`}>
                      {log.type === 'payment' && 'دفعة'}
                      {log.type === 'received' && 'مستلم'}
                      {log.type === 'other' && 'أخرى'}
                    </span>
                  </td>
                  <td className="amount">{log.amount} ج.م</td>
                  <td>{log.description || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DailyLog;

