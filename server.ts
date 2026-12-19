import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import bcrypt from 'bcryptjs';

const app = express();
app.use(express.json());

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'database.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initial Database Seed
interface User {
  id: string;
  mobile: string;
  name: string;
  passwordHash: string;
  walletBalance: number;
  role: 'user' | 'admin';
  status: 'active' | 'blocked';
  createdAt: string;
}

interface Transaction {
  id: string;
  userId: string;
  userName: string;
  userMobile: string;
  amount: number;
  utr: string;
  gateway: string;
  status: 'pending' | 'verified' | 'rejected';
  type: 'deposit' | 'withdrawal';
  createdAt: string;
  verifiedAt?: string;
  adminNote?: string;
}

interface Refund {
  id: string;
  userId: string;
  userName: string;
  userMobile: string;
  transactionId: string;
  amount: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  resolvedAt?: string;
  adminNote?: string;
}

interface SupportTicket {
  id: string;
  userId: string;
  userName: string;
  userMobile: string;
  subject: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved';
  adminReply?: string;
  createdAt: string;
  updatedAt: string;
}

interface AuditLog {
  id: string;
  action: string;
  performedBy: string;
  details: string;
  timestamp: string;
}

interface Settings {
  siteName: string;
  paytmUpiId: string;
  paytmMerchantName: string;
  qrCodeUrl: string;
  minDeposit: number;
  maxDeposit: number;
  supportEmail: string;
  supportPhone: string;
  maintenanceMode: boolean;
  announcement: string;
}

interface Database {
  users: User[];
  transactions: Transaction[];
  refunds: Refund[];
  supportTickets: SupportTicket[];
  auditLogs: AuditLog[];
  settings: Settings;
}

const getInitialDb = (): Database => {
  const salt = bcrypt.genSaltSync(10);
  const adminPasswordHash = bcrypt.hashSync('admin123', salt);
  const userPasswordHash = bcrypt.hashSync('user123', salt);

  return {
    users: [
      {
        id: 'usr_admin',
        mobile: '9999999999',
        name: 'System Administrator',
        passwordHash: adminPasswordHash,
        walletBalance: 50000.0,
        role: 'admin',
        status: 'active',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'usr_sample',
        mobile: '9876543210',
        name: 'Rahul Sharma',
        passwordHash: userPasswordHash,
        walletBalance: 2500.0,
        role: 'user',
        status: 'active',
        createdAt: new Date().toISOString(),
      },
    ],
    transactions: [
      {
        id: 'txn_101',
        userId: 'usr_sample',
        userName: 'Rahul Sharma',
        userMobile: '9876543210',
        amount: 1500,
        utr: 'UTR98372648102',
        gateway: 'Paytm Business',
        status: 'verified',
        type: 'deposit',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        verifiedAt: new Date(Date.now() - 86400000 * 2 + 3600000).toISOString(),
        adminNote: 'Verified against bank ledger #8841',
      },
      {
        id: 'txn_102',
        userId: 'usr_sample',
        userName: 'Rahul Sharma',
        userMobile: '9876543210',
        amount: 1000,
        utr: 'UTR55421980332',
        gateway: 'Paytm Business',
        status: 'verified',
        type: 'deposit',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        verifiedAt: new Date(Date.now() - 86400000 + 1800000).toISOString(),
        adminNote: 'Payment success confirmed',
      },
      {
        id: 'txn_103',
        userId: 'usr_sample',
        userName: 'Rahul Sharma',
        userMobile: '9876543210',
        amount: 500,
        utr: 'UTR99887766554',
        gateway: 'Paytm Business',
        status: 'pending',
        type: 'deposit',
        createdAt: new Date().toISOString(),
      },
    ],
    refunds: [
      {
        id: 'ref_201',
        userId: 'usr_sample',
        userName: 'Rahul Sharma',
        userMobile: '9876543210',
        transactionId: 'txn_101',
        amount: 500,
        reason: 'Duplicate payment transfer made by mistake.',
        status: 'approved',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        resolvedAt: new Date(Date.now() - 43200000).toISOString(),
        adminNote: 'Refund processed to original payment source.',
      },
    ],
    supportTickets: [
      {
        id: 'sup_301',
        userId: 'usr_sample',
        userName: 'Rahul Sharma',
        userMobile: '9876543210',
        subject: 'Wallet balance update delay',
        message: 'My deposit UTR99887766554 is showing pending for 2 hours.',
        status: 'in_progress',
        adminReply: 'Checking our Paytm business settlement ledger now.',
        createdAt: new Date(Date.now() - 3600000).toISOString(),
        updatedAt: new Date(Date.now() - 1800000).toISOString(),
      },
    ],
    auditLogs: [
      {
        id: 'log_1',
        action: 'SYSTEM_INIT',
        performedBy: 'System',
        details: 'Initialized CashNova secure database with default accounts.',
        timestamp: new Date().toISOString(),
      },
    ],
    settings: {
      siteName: 'CashNova',
      paytmUpiId: 'paytm.cashnova@paytm',
      paytmMerchantName: 'CashNova Ventures Private Limited',
      qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=upi://pay?pa=paytm.cashnova@paytm&pn=CashNovaVentures&cu=INR',
      minDeposit: 100,
      maxDeposit: 100000,
      supportEmail: 'cashniva@email.com',
      supportPhone: '+1800669966',
      maintenanceMode: false,
      announcement: 'Welcome to CashNova! Secure digital wallet & Paytm business payments active.',
    },
  };
};

const readDb = (): Database => {
  if (!fs.existsSync(DB_FILE)) {
    const initial = getInitialDb();
    writeDb(initial);
    return initial;
  }
  try {
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    const initial = getInitialDb();
    writeDb(initial);
    return initial;
  }
};

const writeDb = (db: Database) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
};

const logAudit = (db: Database, action: string, performedBy: string, details: string) => {
  db.auditLogs.unshift({
    id: 'log_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
    action,
    performedBy,
    details,
    timestamp: new Date().toISOString(),
  });
  if (db.auditLogs.length > 200) db.auditLogs.pop();
};

// --- API ROUTES ---

// Auth: Register
app.post('/api/auth/register', (req, res) => {
  const { mobile, name, password } = req.body;
  if (!mobile || !name || !password) {
    return res.status(400).json({ error: 'All fields (mobile, name, password) are required.' });
  }

  const db = readDb();
  const existing = db.users.find((u) => u.mobile === mobile);
  if (existing) {
    return res.status(400).json({ error: 'Mobile number already registered. Please login.' });
  }

  const salt = bcrypt.genSaltSync(10);
  const passwordHash = bcrypt.hashSync(password, salt);

  const newUser: User = {
    id: 'usr_' + Date.now(),
    mobile,
    name,
    passwordHash,
    walletBalance: 0.0,
    role: 'user',
    status: 'active',
    createdAt: new Date().toISOString(),
  };

  db.users.push(newUser);
  logAudit(db, 'USER_REGISTER', name, `New user registered with mobile ${mobile}`);
  writeDb(db);

  const { passwordHash: _, ...safeUser } = newUser;
  res.json({ message: 'Registration successful', user: safeUser });
});

// Auth: Login
app.post('/api/auth/login', (req, res) => {
  const { mobile, password } = req.body;
  if (!mobile || !password) {
    return res.status(400).json({ error: 'Mobile and password are required.' });
  }

  const db = readDb();
  const user = db.users.find((u) => u.mobile === mobile);
  if (!user) {
    return res.status(401).json({ error: 'Invalid mobile number or password.' });
  }

  if (user.status === 'blocked') {
    return res.status(403).json({ error: 'Your account has been blocked. Contact support.' });
  }

  const isMatch = bcrypt.compareSync(password, user.passwordHash);
  if (!isMatch) {
    return res.status(401).json({ error: 'Invalid mobile number or password.' });
  }

  logAudit(db, 'USER_LOGIN', user.name, `User logged in from mobile ${mobile}`);
  writeDb(db);

  const { passwordHash: _, ...safeUser } = user;
  res.json({ message: 'Login successful', user: safeUser });
});

// Auth: Forgot / Reset Password
app.post('/api/auth/reset-password', (req, res) => {
  const { mobile, newPassword } = req.body;
  if (!mobile || !newPassword) {
    return res.status(400).json({ error: 'Mobile number and new password required.' });
  }

  const db = readDb();
  const user = db.users.find((u) => u.mobile === mobile);
  if (!user) {
    return res.status(404).json({ error: 'Mobile number not found in records.' });
  }

  const salt = bcrypt.genSaltSync(10);
  user.passwordHash = bcrypt.hashSync(newPassword, salt);
  logAudit(db, 'PASSWORD_RESET', user.name, `Password reset for mobile ${mobile}`);
  writeDb(db);

  res.json({ message: 'Password updated successfully. You can now login.' });
});

// User Profile & Wallet
app.get('/api/user/:userId', (req, res) => {
  const db = readDb();
  const user = db.users.find((u) => u.id === req.params.userId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const { passwordHash: _, ...safeUser } = user;
  res.json(safeUser);
});

// Transactions for user
app.get('/api/wallet/transactions/:userId', (req, res) => {
  const db = readDb();
  const txns = db.transactions.filter((t) => t.userId === req.params.userId);
  res.json(txns);
});

// Submit Payment Deposit (Paytm QR UTR)
app.post('/api/wallet/deposit', (req, res) => {
  const { userId, amount, utr } = req.body;
  if (!userId || !amount || !utr) {
    return res.status(400).json({ error: 'User ID, amount, and UTR / reference number are required.' });
  }

  const db = readDb();
  const user = db.users.find((u) => u.id === userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  // Check if UTR already exists
  const existingUtr = db.transactions.find((t) => t.utr.toLowerCase() === utr.trim().toLowerCase());
  if (existingUtr) {
    return res.status(400).json({ error: 'This UTR / Transaction Reference has already been submitted.' });
  }

  const newTxn: Transaction = {
    id: 'txn_' + Date.now(),
    userId: user.id,
    userName: user.name,
    userMobile: user.mobile,
    amount: parseFloat(amount),
    utr: utr.trim(),
    gateway: 'Paytm Business',
    status: 'pending',
    type: 'deposit',
    createdAt: new Date().toISOString(),
  };

  db.transactions.unshift(newTxn);
  logAudit(db, 'DEPOSIT_SUBMIT', user.name, `Submitted deposit of ₹${amount} with UTR ${utr}`);
  writeDb(db);

  res.json({ message: 'Payment reference submitted successfully for verification.', transaction: newTxn });
});

// Refunds for user
app.get('/api/wallet/refunds/:userId', (req, res) => {
  const db = readDb();
  const refs = db.refunds.filter((r) => r.userId === req.params.userId);
  res.json(refs);
});

// Request Refund
app.post('/api/wallet/refund', (req, res) => {
  const { userId, transactionId, amount, reason } = req.body;
  if (!userId || !transactionId || !amount || !reason) {
    return res.status(400).json({ error: 'All refund fields are required.' });
  }

  const db = readDb();
  const user = db.users.find((u) => u.id === userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const txn = db.transactions.find((t) => t.id === transactionId);
  if (!txn) return res.status(404).json({ error: 'Original transaction not found.' });

  const newRefund: Refund = {
    id: 'ref_' + Date.now(),
    userId: user.id,
    userName: user.name,
    userMobile: user.mobile,
    transactionId,
    amount: parseFloat(amount),
    reason,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  db.refunds.unshift(newRefund);
  logAudit(db, 'REFUND_REQUEST', user.name, `Requested refund of ₹${amount} for txn ${transactionId}`);
  writeDb(db);

  res.json({ message: 'Refund request submitted successfully.', refund: newRefund });
});

// Support Tickets
app.get('/api/support/:userId', (req, res) => {
  const db = readDb();
  const tickets = db.supportTickets.filter((s) => s.userId === req.params.userId);
  res.json(tickets);
});

app.post('/api/support', (req, res) => {
  const { userId, subject, message } = req.body;
  if (!userId || !subject || !message) {
    return res.status(400).json({ error: 'Subject and message are required.' });
  }

  const db = readDb();
  const user = db.users.find((u) => u.id === userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const ticket: SupportTicket = {
    id: 'sup_' + Date.now(),
    userId: user.id,
    userName: user.name,
    userMobile: user.mobile,
    subject,
    message,
    status: 'open',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.supportTickets.unshift(ticket);
  logAudit(db, 'SUPPORT_TICKET', user.name, `Created support ticket: ${subject}`);
  writeDb(db);

  res.json({ message: 'Support ticket submitted successfully.', ticket });
});

// Website Settings
app.get('/api/settings', (req, res) => {
  const db = readDb();
  res.json(db.settings);
});


// --- ADMIN API ROUTES ---

app.get('/api/admin/data', (req, res) => {
  const db = readDb();
  const totalVolume = db.transactions
    .filter((t) => t.status === 'verified' && t.type === 'deposit')
    .reduce((sum, t) => sum + t.amount, 0);

  res.json({
    stats: {
      totalUsers: db.users.length,
      totalVolume,
      pendingPayments: db.transactions.filter((t) => t.status === 'pending').length,
      pendingRefunds: db.refunds.filter((r) => r.status === 'pending').length,
      openTickets: db.supportTickets.filter((s) => s.status !== 'resolved').length,
    },
    users: db.users.map(({ passwordHash: _, ...u }) => u),
    transactions: db.transactions,
    refunds: db.refunds,
    supportTickets: db.supportTickets,
    auditLogs: db.auditLogs,
    settings: db.settings,
  });
});

// Admin: Manage User (Update wallet balance, block/unblock, edit details)
app.put('/api/admin/users/:userId', (req, res) => {
  const { walletBalance, status, name } = req.body;
  const db = readDb();
  const user = db.users.find((u) => u.id === req.params.userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  if (walletBalance !== undefined) user.walletBalance = parseFloat(walletBalance);
  if (status !== undefined) user.status = status;
  if (name !== undefined) user.name = name;

  logAudit(db, 'ADMIN_UPDATE_USER', 'Admin', `Updated user ${user.mobile} (Balance: ₹${user.walletBalance}, Status: ${user.status})`);
  writeDb(db);

  const { passwordHash: _, ...safeUser } = user;
  res.json({ message: 'User updated successfully', user: safeUser });
});

// Admin: Verify or Reject Payment
app.put('/api/admin/payments/:txnId', (req, res) => {
  const { status, adminNote } = req.body; // status: 'verified' | 'rejected'
  const db = readDb();
  const txn = db.transactions.find((t) => t.id === req.params.txnId);
  if (!txn) return res.status(404).json({ error: 'Transaction not found' });

  if (txn.status === 'verified') {
    return res.status(400).json({ error: 'Transaction is already verified.' });
  }

  txn.status = status;
  txn.adminNote = adminNote || (status === 'verified' ? 'Verified by Admin' : 'Rejected by Admin');
  txn.verifiedAt = new Date().toISOString();

  // If verified, credit user wallet!
  if (status === 'verified' && txn.type === 'deposit') {
    const user = db.users.find((u) => u.id === txn.userId);
    if (user) {
      user.walletBalance += txn.amount;
    }
  }

  logAudit(db, 'ADMIN_PAYMENT_' + status.toUpperCase(), 'Admin', `Payment ${txn.id} of ₹${txn.amount} marked as ${status}`);
  writeDb(db);

  res.json({ message: `Payment ${status} successfully.`, transaction: txn });
});

// Admin: Approve or Reject Refund
app.put('/api/admin/refunds/:refId', (req, res) => {
  const { status, adminNote } = req.body; // status: 'approved' | 'rejected'
  const db = readDb();
  const ref = db.refunds.find((r) => r.id === req.params.refId);
  if (!ref) return res.status(404).json({ error: 'Refund request not found' });

  ref.status = status;
  ref.adminNote = adminNote || (status === 'approved' ? 'Approved by Admin' : 'Rejected by Admin');
  ref.resolvedAt = new Date().toISOString();

  // If approved, refund amount back to user wallet
  if (status === 'approved') {
    const user = db.users.find((u) => u.id === ref.userId);
    if (user) {
      user.walletBalance += ref.amount;
    }
  }

  logAudit(db, 'ADMIN_REFUND_' + status.toUpperCase(), 'Admin', `Refund ${ref.id} of ₹${ref.amount} marked as ${status}`);
  writeDb(db);

  res.json({ message: `Refund request ${status}.`, refund: ref });
});

// Admin: Reply to Support Ticket
app.put('/api/admin/support/:ticketId', (req, res) => {
  const { adminReply, status } = req.body;
  const db = readDb();
  const ticket = db.supportTickets.find((s) => s.id === req.params.ticketId);
  if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

  if (adminReply) ticket.adminReply = adminReply;
  if (status) ticket.status = status;
  ticket.updatedAt = new Date().toISOString();

  logAudit(db, 'ADMIN_SUPPORT_REPLY', 'Admin', `Replied to ticket ${ticket.id}`);
  writeDb(db);

  res.json({ message: 'Support ticket updated.', ticket });
});

// Admin: Update Website Settings
app.put('/api/admin/settings', (req, res) => {
  const newSettings = req.body;
  const db = readDb();
  db.settings = { ...db.settings, ...newSettings };
  logAudit(db, 'UPDATE_SETTINGS', 'Admin', 'Updated website configuration settings.');
  writeDb(db);
  res.json({ message: 'Settings updated successfully', settings: db.settings });
});


// Setup Vite middleware in development or serve static in production
if (process.env.NODE_ENV !== 'production') {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });
  app.use(vite.middlewares);
} else {
  const distPath = path.join(process.cwd(), 'dist');
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`CashNova running on http://0.0.0.0:${PORT}`);
});
