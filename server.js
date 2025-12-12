const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Data directory - use /tmp for Vercel serverless
const DATA_DIR = process.env.VERCEL 
  ? '/tmp/data' 
  : path.join(__dirname, 'data');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const SENDERS_FILE = path.join(DATA_DIR, 'senders.json');
const DELIVERY_FILE = path.join(DATA_DIR, 'delivery.json');
const CASH_FILE = path.join(DATA_DIR, 'cash.json');
const ARCHIVE_FILE = path.join(DATA_DIR, 'archive.json');
const DAILY_LOG_FILE = path.join(DATA_DIR, 'daily-log.json');

// Ensure data directory exists
const ensureDataDir = () => {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  } catch (error) {
    console.error('Error creating data directory:', error);
    // In Vercel, /tmp might not be writable, but we'll try
  }
};

ensureDataDir();

// Helper functions to read/write JSON files
const readJSON = (filePath, defaultValue = []) => {
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    }
    return defaultValue;
  } catch (error) {
    console.error(`Error reading ${filePath}:`, error);
    return defaultValue;
  }
};

const writeJSON = (filePath, data) => {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error(`Error writing ${filePath}:`, error);
    return false;
  }
};

// ========== STATS ==========
app.get('/api/stats', (req, res) => {
  const orders = readJSON(ORDERS_FILE);
  const senders = readJSON(SENDERS_FILE);
  const delivery = readJSON(DELIVERY_FILE);
  const cash = readJSON(CASH_FILE);

  const activeSenders = senders.filter(s => s.isActive).length;
  const activeDelivery = delivery.filter(d => d.isActive).length;
  const pendingOrders = orders.filter(o => o.status === 'جاري').length;
  
  const totalCash = cash.reduce((sum, t) => {
    if (t.type === 'advance' || t.type === 'payment') {
      return sum - parseFloat(t.amount || 0);
    } else {
      return sum + parseFloat(t.amount || 0);
    }
  }, 0);

  res.json({
    totalOrders: orders.length,
    activeSenders,
    activeDelivery,
    pendingOrders,
    totalCash,
  });
});

// ========== ORDERS ==========
app.get('/api/orders', (req, res) => {
  const orders = readJSON(ORDERS_FILE);
  res.json(orders);
});

app.post('/api/orders', (req, res) => {
  const orders = readJSON(ORDERS_FILE);
  const newOrder = {
    id: Date.now().toString(),
    ...req.body,
    createdAt: new Date().toISOString(),
    originalPrice: req.body.price,
    priceModified: false,
  };
  orders.push(newOrder);
  writeJSON(ORDERS_FILE, orders);

  // Update sender account
  const senders = readJSON(SENDERS_FILE);
  let sender = senders.find(s => s.name === req.body.sender);
  if (!sender) {
    sender = {
      name: req.body.sender,
      isActive: true,
      orderCount: 0,
      totalAmount: 0,
    };
    senders.push(sender);
  }
  sender.orderCount = orders.filter(o => o.sender === sender.name && o.status !== 'ملغي').length;
  sender.totalAmount = orders
    .filter(o => o.sender === sender.name && o.status !== 'ملغي')
    .reduce((sum, o) => sum + parseFloat(o.price || 0), 0);
  writeJSON(SENDERS_FILE, senders);

  res.json(newOrder);
});

app.put('/api/orders/:id', (req, res) => {
  const orders = readJSON(ORDERS_FILE);
  const index = orders.findIndex(o => o.id === req.params.id);
  if (index !== -1) {
    orders[index] = { ...orders[index], ...req.body };
    writeJSON(ORDERS_FILE, orders);
    res.json(orders[index]);
  } else {
    res.status(404).json({ error: 'Order not found' });
  }
});

// ========== SENDERS ==========
app.get('/api/senders', (req, res) => {
  const senders = readJSON(SENDERS_FILE);
  const orders = readJSON(ORDERS_FILE);
  
  const sendersWithStats = senders.map(sender => {
    const senderOrders = orders.filter(o => o.sender === sender.name && o.status !== 'ملغي');
    return {
      ...sender,
      orderCount: senderOrders.length,
      totalAmount: senderOrders.reduce((sum, o) => sum + parseFloat(o.price || 0), 0),
    };
  });
  
  res.json(sendersWithStats);
});

app.get('/api/senders/:name/orders', (req, res) => {
  const orders = readJSON(ORDERS_FILE);
  const senderName = decodeURIComponent(req.params.name);
  const statusFilter = req.query.status || 'all';
  
  let filteredOrders = orders.filter(o => o.sender === senderName);
  
  if (statusFilter !== 'all') {
    filteredOrders = filteredOrders.filter(o => o.status === statusFilter || (statusFilter === 'تعديل سعر' && o.priceModified));
  }
  
  res.json(filteredOrders);
});

app.post('/api/senders/:name/close', (req, res) => {
  const senders = readJSON(SENDERS_FILE);
  const orders = readJSON(ORDERS_FILE);
  const archive = readJSON(ARCHIVE_FILE);
  const senderName = decodeURIComponent(req.params.name);
  
  const sender = senders.find(s => s.name === senderName);
  if (sender) {
    sender.isActive = false;
    writeJSON(SENDERS_FILE, senders);
    
    const senderOrders = orders.filter(o => o.sender === senderName);
    const archivedAccount = {
      id: Date.now().toString(),
      senderName,
      closedDate: new Date().toISOString().split('T')[0],
      orderCount: senderOrders.length,
      totalAmount: senderOrders.reduce((sum, o) => sum + parseFloat(o.price || 0), 0),
      notes: req.body.notes || '',
    };
    archive.push(archivedAccount);
    writeJSON(ARCHIVE_FILE, archive);
    
    res.json(archivedAccount);
  } else {
    res.status(404).json({ error: 'Sender not found' });
  }
});

// ========== DELIVERY ==========
app.get('/api/delivery', (req, res) => {
  const delivery = readJSON(DELIVERY_FILE);
  const orders = readJSON(ORDERS_FILE);
  
  const deliveryWithStats = delivery.map(person => {
    const personOrders = orders.filter(o => o.deliveryPerson === person.name && o.status !== 'تم التسليم');
    return {
      ...person,
      orderCount: personOrders.length,
    };
  });
  
  res.json(deliveryWithStats);
});

app.post('/api/delivery', (req, res) => {
  const delivery = readJSON(DELIVERY_FILE);
  const newPerson = {
    name: req.body.name,
    isActive: true,
  };
  delivery.push(newPerson);
  writeJSON(DELIVERY_FILE, delivery);
  res.json(newPerson);
});

app.get('/api/delivery/:name/orders', (req, res) => {
  const orders = readJSON(ORDERS_FILE);
  const deliveryName = decodeURIComponent(req.params.name);
  const deliveryOrders = orders.filter(o => o.deliveryPerson === deliveryName);
  res.json(deliveryOrders);
});

app.post('/api/delivery/:name/assign', (req, res) => {
  const orders = readJSON(ORDERS_FILE);
  const deliveryName = decodeURIComponent(req.params.name);
  const orderId = req.body.orderId;
  
  const order = orders.find(o => o.id === orderId);
  if (order) {
    order.deliveryPerson = deliveryName;
    writeJSON(ORDERS_FILE, orders);
    res.json(order);
  } else {
    res.status(404).json({ error: 'Order not found' });
  }
});

app.post('/api/delivery/:name/close', (req, res) => {
  const delivery = readJSON(DELIVERY_FILE);
  const deliveryName = decodeURIComponent(req.params.name);
  
  const person = delivery.find(d => d.name === deliveryName);
  if (person) {
    person.isActive = false;
    writeJSON(DELIVERY_FILE, delivery);
    res.json(person);
  } else {
    res.status(404).json({ error: 'Delivery person not found' });
  }
});

// ========== CASH REGISTER ==========
app.get('/api/cash/transactions', (req, res) => {
  const transactions = readJSON(CASH_FILE);
  res.json(transactions);
});

app.post('/api/cash/transactions', (req, res) => {
  const transactions = readJSON(CASH_FILE);
  const newTransaction = {
    id: Date.now().toString(),
    ...req.body,
    paid: false,
    createdAt: new Date().toISOString(),
  };
  transactions.push(newTransaction);
  writeJSON(CASH_FILE, transactions);
  res.json(newTransaction);
});

app.put('/api/cash/transactions/:id', (req, res) => {
  const transactions = readJSON(CASH_FILE);
  const index = transactions.findIndex(t => t.id === req.params.id);
  if (index !== -1) {
    transactions[index] = { ...transactions[index], ...req.body };
    writeJSON(CASH_FILE, transactions);
    res.json(transactions[index]);
  } else {
    res.status(404).json({ error: 'Transaction not found' });
  }
});

// ========== ARCHIVE ==========
app.get('/api/archive', (req, res) => {
  const archive = readJSON(ARCHIVE_FILE);
  res.json(archive);
});

app.get('/api/archive/:id/orders', (req, res) => {
  const archive = readJSON(ARCHIVE_FILE);
  const orders = readJSON(ORDERS_FILE);
  const archivedAccount = archive.find(a => a.id === req.params.id);
  
  if (archivedAccount) {
    const archivedOrders = orders.filter(o => o.sender === archivedAccount.senderName);
    res.json(archivedOrders);
  } else {
    res.status(404).json({ error: 'Archived account not found' });
  }
});

// ========== DAILY LOG ==========
app.get('/api/daily-log', (req, res) => {
  const logs = readJSON(DAILY_LOG_FILE);
  let filteredLogs = logs;
  
  if (req.query.sender) {
    filteredLogs = filteredLogs.filter(l => l.sender === req.query.sender);
  }
  
  if (req.query.date) {
    filteredLogs = filteredLogs.filter(l => l.date === req.query.date);
  }
  
  res.json(filteredLogs);
});

app.post('/api/daily-log', (req, res) => {
  const logs = readJSON(DAILY_LOG_FILE);
  const newLog = {
    id: Date.now().toString(),
    ...req.body,
    createdAt: new Date().toISOString(),
  };
  logs.push(newLog);
  writeJSON(DAILY_LOG_FILE, logs);
  res.json(newLog);
});

// Export for Vercel serverless
module.exports = app;

// Start server locally if not in Vercel
if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
  const PORT = process.env.PORT || 3001;
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
}

