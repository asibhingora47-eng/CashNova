import React, { useState, useEffect } from 'react';
import {
  Wallet,
  Shield,
  CreditCard,
  QrCode,
  Users,
  Settings,
  HelpCircle,
  FileText,
  LogOut,
  LogIn,
  UserPlus,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
  Search,
  ArrowUpRight,
  RefreshCw,
  Send,
  Lock,
  Phone,
  Smartphone,
  ChevronRight,
  DollarSign,
  Activity,
  Layers,
  Check,
  Copy,
  Menu,
  X,
  AlertTriangle
} from 'lucide-react';

interface User {
  id: string;
  mobile: string;
  name: string;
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

interface SettingsData {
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

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('cashnova_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [currentTab, setCurrentTab] = useState<'home' | 'dashboard' | 'deposit' | 'refunds' | 'support' | 'admin' | 'terms'>('home');
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot'>('login');
  
  // Auth Form State
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');

  // Dashboard Data State
  const [userTransactions, setUserTransactions] = useState<Transaction[]>([]);
  const [userRefunds, setUserRefunds] = useState<Refund[]>([]);
  const [userTickets, setUserTickets] = useState<SupportTicket[]>([]);
  const [settings, setSettings] = useState<SettingsData | null>(null);

  // Deposit Form State
  const [depositAmount, setDepositAmount] = useState('');
  const [depositUtr, setDepositUtr] = useState('');
  const [depositMessage, setDepositMessage] = useState('');
  const [depositError, setDepositError] = useState('');

  // Refund Request Form State
  const [refundTxnId, setRefundTxnId] = useState('');
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('');
  const [refundMessage, setRefundMessage] = useState('');

  // Support Form State
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [ticketSuccess, setTicketSuccess] = useState('');

  // Admin Data State
  const [adminData, setAdminData] = useState<{
    stats: any;
    users: User[];
    transactions: Transaction[];
    refunds: Refund[];
    supportTickets: SupportTicket[];
    auditLogs: any[];
    settings: SettingsData;
  } | null>(null);
  const [adminTab, setAdminTab] = useState<'overview' | 'users' | 'payments' | 'refunds' | 'support' | 'logs' | 'settings'>('overview');
  const [adminSearch, setAdminSearch] = useState('');
  const [adminMsg, setAdminMsg] = useState('');

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);

  // Fetch settings on load
  useEffect(() => {
    fetchSettings();
  }, []);

  // Fetch user data when currentUser changes
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('cashnova_user', JSON.stringify(currentUser));
      fetchUserData(currentUser.id);
      if (currentUser.role === 'admin') {
        fetchAdminData();
      }
    } else {
      localStorage.removeItem('cashnova_user');
    }
  }, [currentUser]);

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings');
      const data = await res.json();
      setSettings(data);
    } catch (e) {
      console.error('Failed to load settings', e);
    }
  };

  const fetchUserData = async (userId: string) => {
    try {
      // Refresh profile
      const userRes = await fetch(`/api/user/${userId}`);
      if (userRes.ok) {
        const uData = await userRes.json();
        setCurrentUser(uData);
      }

      const txnRes = await fetch(`/api/wallet/transactions/${userId}`);
      if (txnRes.ok) setUserTransactions(await txnRes.json());

      const refRes = await fetch(`/api/wallet/refunds/${userId}`);
      if (refRes.ok) setUserRefunds(await refRes.json());

      const supRes = await fetch(`/api/support/${userId}`);
      if (supRes.ok) setUserTickets(await supRes.json());
    } catch (e) {
      console.error('Failed to load user data', e);
    }
  };

  const fetchAdminData = async () => {
    try {
      const res = await fetch('/api/admin/data');
      if (res.ok) {
        const data = await res.json();
        setAdminData(data);
      }
    } catch (e) {
      console.error('Failed to load admin data', e);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      setCurrentUser(data.user);
      setCurrentTab(data.user.role === 'admin' ? 'admin' : 'dashboard');
    } catch (err: any) {
      setAuthError(err.message);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile, name, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');
      setAuthSuccess('Registration successful! Please login with your mobile number.');
      setAuthMode('login');
      setPassword('');
    } catch (err: any) {
      setAuthError(err.message);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile, newPassword: password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Reset failed');
      setAuthSuccess('Password reset successfully! Please login.');
      setAuthMode('login');
      setPassword('');
    } catch (err: any) {
      setAuthError(err.message);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentTab('home');
    setMobile('');
    setPassword('');
    setName('');
  };

  const handleDepositSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDepositError('');
    setDepositMessage('');
    if (!currentUser) return;

    try {
      const res = await fetch('/api/wallet/deposit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          amount: depositAmount,
          utr: depositUtr,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Deposit submission failed');
      setDepositMessage('Payment UTR submitted successfully! Pending verification.');
      setDepositAmount('');
      setDepositUtr('');
      fetchUserData(currentUser.id);
    } catch (err: any) {
      setDepositError(err.message);
    }
  };

  const handleRefundSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    try {
      const res = await fetch('/api/wallet/refund', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          transactionId: refundTxnId,
          amount: refundAmount,
          reason: refundReason,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Refund request failed');
      setRefundMessage('Refund request submitted successfully.');
      setRefundTxnId('');
      setRefundAmount('');
      setRefundReason('');
      fetchUserData(currentUser.id);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleTicketSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    try {
      const res = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          subject: ticketSubject,
          message: ticketMessage,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ticket submission failed');
      setTicketSuccess('Support ticket created successfully. Our team will respond shortly.');
      setTicketSubject('');
      setTicketMessage('');
      fetchUserData(currentUser.id);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const copyUpiId = () => {
    if (settings?.paytmUpiId) {
      navigator.clipboard.writeText(settings.paytmUpiId);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-black text-zinc-100 font-sans selection:bg-white selection:text-black">
      {/* Top Announcement Bar */}
      {settings?.announcement && (
        <div className="bg-zinc-900 border-b border-zinc-800 text-xs py-2 px-4 text-center font-medium text-zinc-300">
          <span className="bg-white text-black text-[10px] font-bold px-2 py-0.5 rounded mr-2 uppercase tracking-wider">Notice</span>
          {settings.announcement}
        </div>
      )}

      {/* Navigation Header */}
      <header className="sticky top-0 z-50 bg-black/90 backdrop-blur-md border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setCurrentTab('home')}>
            <div className="w-10 h-10 bg-white text-black font-black flex items-center justify-center rounded-lg text-xl tracking-tighter shadow-lg">
              C
            </div>
            <div>
              <span className="font-black text-xl tracking-wider text-white">CASHNOVA</span>
              <span className="text-xs block text-zinc-400 tracking-widest uppercase">Platform</span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
            <button
              onClick={() => setCurrentTab('home')}
              className={`transition-colors hover:text-white ${currentTab === 'home' ? 'text-white font-semibold' : 'text-zinc-400'}`}
            >
              Home
            </button>
            {currentUser && (
              <>
                <button
                  onClick={() => setCurrentTab('dashboard')}
                  className={`transition-colors hover:text-white ${currentTab === 'dashboard' ? 'text-white font-semibold' : 'text-zinc-400'}`}
                >
                  Dashboard
                </button>
                <button
                  onClick={() => setCurrentTab('deposit')}
                  className={`transition-colors hover:text-white flex items-center gap-1 ${currentTab === 'deposit' ? 'text-white font-semibold' : 'text-zinc-400'}`}
                >
                  <QrCode className="w-4 h-4" /> Paytm Pay
                </button>
                <button
                  onClick={() => setCurrentTab('refunds')}
                  className={`transition-colors hover:text-white ${currentTab === 'refunds' ? 'text-white font-semibold' : 'text-zinc-400'}`}
                >
                  Refunds
                </button>
                <button
                  onClick={() => setCurrentTab('support')}
                  className={`transition-colors hover:text-white ${currentTab === 'support' ? 'text-white font-semibold' : 'text-zinc-400'}`}
                >
                  Support
                </button>
                {currentUser.role === 'admin' && (
                  <button
                    onClick={() => setCurrentTab('admin')}
                    className={`transition-colors text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1 bg-zinc-900 px-3 py-1.5 rounded-lg border border-zinc-800 ${currentTab === 'admin' ? 'border-amber-500/50' : ''}`}
                  >
                    <Shield className="w-4 h-4" /> Admin Panel
                  </button>
                )}
              </>
            )}
            <button
              onClick={() => setCurrentTab('terms')}
              className={`transition-colors hover:text-white ${currentTab === 'terms' ? 'text-white font-semibold' : 'text-zinc-400'}`}
            >
              Terms & Policy
            </button>
          </nav>

          {/* Right User Status / Auth Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            {currentUser ? (
              <div className="flex items-center gap-4">
                <div className="bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-lg flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-zinc-400" />
                  <span className="text-xs text-zinc-400">Balance:</span>
                  <span className="font-bold text-white">₹{currentUser.walletBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-white">{currentUser.name}</div>
                  <div className="text-[10px] text-zinc-400">+{currentUser.mobile}</div>
                </div>
                <button
                  onClick={handleLogout}
                  className="bg-zinc-900 hover:bg-zinc-800 p-2 rounded-lg text-zinc-400 hover:text-white transition-colors border border-zinc-800"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => { setCurrentTab('home'); setAuthMode('login'); }}
                  className="bg-zinc-900 hover:bg-zinc-800 text-white px-4 py-2 rounded-lg text-sm font-medium border border-zinc-800 transition-colors"
                >
                  Login
                </button>
                <button
                  onClick={() => { setCurrentTab('home'); setAuthMode('register'); }}
                  className="bg-white hover:bg-zinc-200 text-black px-4 py-2 rounded-lg text-sm font-bold transition-colors shadow-sm"
                >
                  Register Free
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-zinc-400 hover:text-white focus:outline-none"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-zinc-950 border-b border-zinc-800 px-4 pt-2 pb-6 space-y-3">
            <button
              onClick={() => { setCurrentTab('home'); setMobileMenuOpen(false); }}
              className="block w-full text-left py-2 text-zinc-300 hover:text-white font-medium"
            >
              Home
            </button>
            {currentUser ? (
              <>
                <div className="py-2 border-t border-zinc-800 text-sm text-zinc-400 flex justify-between items-center">
                  <span>Signed in as: <strong className="text-white">{currentUser.name}</strong></span>
                  <span className="bg-zinc-900 px-2 py-1 rounded text-white font-bold">₹{currentUser.walletBalance.toFixed(2)}</span>
                </div>
                <button
                  onClick={() => { setCurrentTab('dashboard'); setMobileMenuOpen(false); }}
                  className="block w-full text-left py-2 text-zinc-300 hover:text-white font-medium"
                >
                  Dashboard
                </button>
                <button
                  onClick={() => { setCurrentTab('deposit'); setMobileMenuOpen(false); }}
                  className="block w-full text-left py-2 text-zinc-300 hover:text-white font-medium"
                >
                  Paytm Business Pay
                </button>
                <button
                  onClick={() => { setCurrentTab('refunds'); setMobileMenuOpen(false); }}
                  className="block w-full text-left py-2 text-zinc-300 hover:text-white font-medium"
                >
                  Refunds
                </button>
                <button
                  onClick={() => { setCurrentTab('support'); setMobileMenuOpen(false); }}
                  className="block w-full text-left py-2 text-zinc-300 hover:text-white font-medium"
                >
                  Support
                </button>
                {currentUser.role === 'admin' && (
                  <button
                    onClick={() => { setCurrentTab('admin'); setMobileMenuOpen(false); }}
                    className="block w-full text-left py-2 text-amber-400 font-bold flex items-center gap-1"
                  >
                    <Shield className="w-4 h-4" /> Admin Panel
                  </button>
                )}
                <button
                  onClick={() => { handleLogout(); setMobileMenuOpen(false); }}
                  className="block w-full text-left py-2 text-red-400 font-medium pt-2 border-t border-zinc-800"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="pt-2 border-t border-zinc-800 flex gap-2">
                <button
                  onClick={() => { setCurrentTab('home'); setAuthMode('login'); setMobileMenuOpen(false); }}
                  className="flex-1 bg-zinc-900 text-white py-2 rounded-lg font-medium text-center border border-zinc-800"
                >
                  Login
                </button>
                <button
                  onClick={() => { setCurrentTab('home'); setAuthMode('register'); setMobileMenuOpen(false); }}
                  className="flex-1 bg-white text-black py-2 rounded-lg font-bold text-center"
                >
                  Register
                </button>
              </div>
            )}
            <button
              onClick={() => { setCurrentTab('terms'); setMobileMenuOpen(false); }}
              className="block w-full text-left py-2 text-zinc-400 hover:text-white text-xs"
            >
              Terms & Privacy Policy
            </button>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* ================= HOME VIEW ================= */}
        {currentTab === 'home' && (
          <div className="space-y-16">
            {/* Hero Section */}
            <div className="relative rounded-3xl bg-gradient-to-b from-zinc-900 to-zinc-950 border border-zinc-800 p-8 sm:p-16 overflow-hidden text-center sm:text-left">
              <div className="absolute top-0 right-0 w-96 h-96 bg-zinc-800/20 rounded-full blur-3xl pointer-events-none"></div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
                <div className="space-y-6">
                  <div className="inline-flex items-center gap-2 bg-zinc-900 border border-zinc-800 px-3 py-1 rounded-full text-xs font-semibold text-zinc-300">
                    <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>
                    Paytm Business Gateway Integration
                  </div>
                  <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-tight">
                    Professional Digital Wallet & <span className="text-zinc-400">Payment Hub</span>.
                  </h1>
                  <p className="text-zinc-400 text-base sm:text-lg max-w-xl">
                    Experience secure transactions, automated Paytm QR verification, instant wallet top-ups, transparent refund processing, and full control account management.
                  </p>
                  
                  {!currentUser && (
                    <div className="flex flex-col sm:flex-row gap-4 pt-4">
                      <button
                        onClick={() => setAuthMode('register')}
                        className="bg-white hover:bg-zinc-200 text-black font-bold px-8 py-4 rounded-xl transition-all shadow-xl flex items-center justify-center gap-2"
                      >
                        Create Free Account <ChevronRight className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setAuthMode('login')}
                        className="bg-zinc-900 hover:bg-zinc-800 text-white font-semibold px-8 py-4 rounded-xl border border-zinc-800 transition-all flex items-center justify-center gap-2"
                      >
                        Sign In Now <LogIn className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {currentUser && (
                    <div className="pt-4">
                      <button
                        onClick={() => setCurrentTab('dashboard')}
                        className="bg-white text-black font-bold px-8 py-4 rounded-xl transition-all shadow-xl inline-flex items-center gap-2"
                      >
                        Go to Dashboard <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Auth Box / Quick Demo Card */}
                {!currentUser ? (
                  <div className="bg-black/80 border border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-md">
                    <div className="flex border-b border-zinc-800 mb-6">
                      <button
                        onClick={() => { setAuthMode('login'); setAuthError(''); setAuthSuccess(''); }}
                        className={`flex-1 pb-3 text-sm font-bold border-b-2 transition-colors ${authMode === 'login' ? 'border-white text-white' : 'border-transparent text-zinc-500 hover:text-zinc-300'}`}
                      >
                        Sign In
                      </button>
                      <button
                        onClick={() => { setAuthMode('register'); setAuthError(''); setAuthSuccess(''); }}
                        className={`flex-1 pb-3 text-sm font-bold border-b-2 transition-colors ${authMode === 'register' ? 'border-white text-white' : 'border-transparent text-zinc-500 hover:text-zinc-300'}`}
                      >
                        Register Free
                      </button>
                      <button
                        onClick={() => { setAuthMode('forgot'); setAuthError(''); setAuthSuccess(''); }}
                        className={`flex-1 pb-3 text-sm font-bold border-b-2 transition-colors ${authMode === 'forgot' ? 'border-white text-white' : 'border-transparent text-zinc-500 hover:text-zinc-300'}`}
                      >
                        Reset
                      </button>
                    </div>

                    {authError && (
                      <div className="mb-4 bg-red-950/50 border border-red-900 text-red-300 text-xs p-3 rounded-lg flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{authError}</span>
                      </div>
                    )}

                    {authSuccess && (
                      <div className="mb-4 bg-emerald-950/50 border border-emerald-900 text-emerald-300 text-xs p-3 rounded-lg flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>{authSuccess}</span>
                      </div>
                    )}

                    {authMode === 'login' && (
                      <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                          <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">Mobile Number</label>
                          <div className="relative">
                            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-zinc-500 text-sm">+91</span>
                            <input
                              type="tel"
                              required
                              value={mobile}
                              onChange={(e) => setMobile(e.target.value)}
                              placeholder="9876543210"
                              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-12 pr-4 py-3 text-white text-sm focus:outline-none focus:border-white transition-colors"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">Password</label>
                          <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-white text-sm focus:outline-none focus:border-white transition-colors"
                          />
                        </div>
                        <button
                          type="submit"
                          className="w-full bg-white hover:bg-zinc-200 text-black font-bold py-3.5 rounded-lg transition-colors shadow-md"
                        >
                          Sign In to Wallet
                        </button>

                        <div className="pt-4 border-t border-zinc-900 text-xs text-zinc-400 space-y-1">
                          <p className="font-semibold text-zinc-300">Quick Test Credentials:</p>
                          <p>User: <code className="text-white">9876543210</code> / <code className="text-white">user123</code></p>
                          <p>Admin: <code className="text-amber-400">9999999999</code> / <code className="text-amber-400">admin123</code></p>
                        </div>
                      </form>
                    )}

                    {authMode === 'register' && (
                      <form onSubmit={handleRegister} className="space-y-4">
                        <div>
                          <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">Full Name</label>
                          <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Rahul Sharma"
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-white text-sm focus:outline-none focus:border-white transition-colors"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">Mobile Number</label>
                          <div className="relative">
                            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-zinc-500 text-sm">+91</span>
                            <input
                              type="tel"
                              required
                              value={mobile}
                              onChange={(e) => setMobile(e.target.value)}
                              placeholder="9876543210"
                              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-12 pr-4 py-3 text-white text-sm focus:outline-none focus:border-white transition-colors"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">Create Password</label>
                          <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-white text-sm focus:outline-none focus:border-white transition-colors"
                          />
                        </div>
                        <button
                          type="submit"
                          className="w-full bg-white hover:bg-zinc-200 text-black font-bold py-3.5 rounded-lg transition-colors shadow-md"
                        >
                          Create Free Account
                        </button>
                      </form>
                    )}

                    {authMode === 'forgot' && (
                      <form onSubmit={handleForgotPassword} className="space-y-4">
                        <div>
                          <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">Registered Mobile Number</label>
                          <div className="relative">
                            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-zinc-500 text-sm">+91</span>
                            <input
                              type="tel"
                              required
                              value={mobile}
                              onChange={(e) => setMobile(e.target.value)}
                              placeholder="9876543210"
                              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-12 pr-4 py-3 text-white text-sm focus:outline-none focus:border-white transition-colors"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">New Password</label>
                          <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-white text-sm focus:outline-none focus:border-white transition-colors"
                          />
                        </div>
                        <button
                          type="submit"
                          className="w-full bg-white hover:bg-zinc-200 text-black font-bold py-3.5 rounded-lg transition-colors shadow-md"
                        >
                          Reset Password
                        </button>
                      </form>
                    )}
                  </div>
                ) : (
                  <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-8 text-center space-y-6">
                    <div className="w-16 h-16 bg-white text-black rounded-full flex items-center justify-center mx-auto text-2xl font-bold">
                      {currentUser.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-white">Welcome back, {currentUser.name}!</h3>
                      <p className="text-zinc-400 text-sm mt-1">Mobile: +{currentUser.mobile}</p>
                    </div>
                    <div className="bg-black/60 border border-zinc-800 p-4 rounded-xl inline-block w-full">
                      <div className="text-xs text-zinc-400">Current Wallet Balance</div>
                      <div className="text-3xl font-black text-white mt-1">₹{currentUser.walletBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                    </div>
                    <div className="flex gap-3 justify-center">
                      <button
                        onClick={() => setCurrentTab('dashboard')}
                        className="bg-white text-black font-bold px-6 py-3 rounded-xl shadow hover:bg-zinc-200 transition-colors"
                      >
                        Open Dashboard
                      </button>
                      <button
                        onClick={() => setCurrentTab('deposit')}
                        className="bg-zinc-800 text-white font-semibold px-6 py-3 rounded-xl border border-zinc-700 hover:bg-zinc-700 transition-colors"
                      >
                        Paytm Deposit
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-2xl p-8 space-y-4 hover:border-zinc-700 transition-colors">
                <div className="w-12 h-12 bg-white text-black rounded-xl flex items-center justify-center font-bold">
                  <QrCode className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-white">Paytm Business QR</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">
                  Scan our official Paytm Business QR code or pay via UPI VPA. Enter your 12-digit UTR for secure automated gateway verification.
                </p>
              </div>

              <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-2xl p-8 space-y-4 hover:border-zinc-700 transition-colors">
                <div className="w-12 h-12 bg-white text-black rounded-xl flex items-center justify-center font-bold">
                  <Shield className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-white">Full Control Admin Panel</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">
                  Admins have comprehensive oversight with user account management, payment verification logs, refund approvals, and audit trails.
                </p>
              </div>

              <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-2xl p-8 space-y-4 hover:border-zinc-700 transition-colors">
                <div className="w-12 h-12 bg-white text-black rounded-xl flex items-center justify-center font-bold">
                  <Lock className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-white">Bank-Grade Security</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">
                  Encrypted passwords, server-side UTR validation, anti-fraud controls, and persistent ledger storage ensuring absolute safety.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ================= USER DASHBOARD ================= */}
        {currentTab === 'dashboard' && currentUser && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-zinc-900 border border-zinc-800 p-6 rounded-2xl">
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-white">Dashboard Overview</h1>
                <p className="text-zinc-400 text-sm mt-1">Welcome back, {currentUser.name} (+{currentUser.mobile})</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setCurrentTab('deposit')}
                  className="bg-white hover:bg-zinc-200 text-black font-bold px-5 py-2.5 rounded-xl text-sm transition-colors shadow"
                >
                  + Add Funds (Paytm QR)
                </button>
              </div>
            </div>

            {/* Wallet Balance Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="bg-zinc-900/80 border border-zinc-800 p-6 rounded-2xl relative overflow-hidden">
                <div className="text-xs uppercase font-bold text-zinc-400 tracking-wider">Available Balance</div>
                <div className="text-3xl font-black text-white mt-2">₹{currentUser.walletBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                <div className="mt-4 flex items-center gap-2 text-xs text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" /> Ready for transactions
                </div>
              </div>

              <div className="bg-zinc-900/80 border border-zinc-800 p-6 rounded-2xl">
                <div className="text-xs uppercase font-bold text-zinc-400 tracking-wider">Total Transactions</div>
                <div className="text-3xl font-black text-white mt-2">{userTransactions.length}</div>
                <div className="mt-4 text-xs text-zinc-400">
                  Verified: {userTransactions.filter(t => t.status === 'verified').length} | Pending: {userTransactions.filter(t => t.status === 'pending').length}
                </div>
              </div>

              <div className="bg-zinc-900/80 border border-zinc-800 p-6 rounded-2xl">
                <div className="text-xs uppercase font-bold text-zinc-400 tracking-wider">Support & Refunds</div>
                <div className="text-3xl font-black text-white mt-2">{userRefunds.length} Refunds</div>
                <div className="mt-4 text-xs text-zinc-400">
                  Open Tickets: {userTickets.filter(s => s.status !== 'resolved').length}
                </div>
              </div>
            </div>

            {/* Transaction History Section */}
            <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-white">Payment & Transaction History</h2>
                <button
                  onClick={() => fetchUserData(currentUser.id)}
                  className="text-xs text-zinc-400 hover:text-white flex items-center gap-1 bg-zinc-800 px-3 py-1.5 rounded-lg border border-zinc-700"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Refresh
                </button>
              </div>

              {userTransactions.length === 0 ? (
                <div className="text-center py-12 text-zinc-500">
                  <FileText className="w-12 h-12 mx-auto mb-3 opacity-40" />
                  <p>No transaction history found.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-zinc-800 text-xs font-semibold text-zinc-400 uppercase">
                        <th className="py-3 px-4">Ref ID / UTR</th>
                        <th className="py-3 px-4">Gateway</th>
                        <th className="py-3 px-4">Amount</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4">Admin Note</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/60 text-sm">
                      {userTransactions.map((txn) => (
                        <tr key={txn.id} className="hover:bg-zinc-800/30 transition-colors">
                          <td className="py-3.5 px-4 font-mono text-zinc-300 font-semibold">{txn.utr}</td>
                          <td className="py-3.5 px-4 text-zinc-400">{txn.gateway}</td>
                          <td className="py-3.5 px-4 font-bold text-white">₹{txn.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                          <td className="py-3.5 px-4">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                              txn.status === 'verified' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                              txn.status === 'pending' ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                              'bg-red-950 text-red-400 border border-red-800'
                            }`}>
                              {txn.status === 'verified' && <CheckCircle2 className="w-3 h-3" />}
                              {txn.status === 'pending' && <Clock className="w-3 h-3" />}
                              {txn.status === 'rejected' && <XCircle className="w-3 h-3" />}
                              {txn.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-zinc-400">{new Date(txn.createdAt).toLocaleString()}</td>
                          <td className="py-3.5 px-4 text-xs text-zinc-400">{txn.adminNote || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= PAYTM PAYMENT SECTION ================= */}
        {currentTab === 'deposit' && currentUser && settings && (
          <div className="max-w-3xl mx-auto space-y-8">
            <div className="bg-zinc-900 border border-zinc-800 p-6 sm:p-8 rounded-3xl space-y-6">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-white text-black rounded-2xl mx-auto flex items-center justify-center font-bold">
                  <QrCode className="w-6 h-6" />
                </div>
                <h1 className="text-2xl font-black text-white">Paytm Business Payment</h1>
                <p className="text-zinc-400 text-sm">Scan the official merchant QR code or transfer via UPI to add funds to your wallet.</p>
              </div>

              {/* QR Code Container */}
              <div className="bg-black border border-zinc-800 p-6 rounded-2xl flex flex-col sm:flex-row items-center gap-6 justify-center">
                <div className="bg-white p-4 rounded-xl shadow-lg">
                  <img
                    src={settings.qrCodeUrl}
                    alt="Paytm Business QR"
                    className="w-48 h-48 object-contain"
                  />
                </div>
                <div className="space-y-4 text-center sm:text-left">
                  <div>
                    <div className="text-xs text-zinc-400 uppercase font-semibold">Merchant Name</div>
                    <div className="text-lg font-bold text-white">{settings.paytmMerchantName}</div>
                  </div>
                  <div>
                    <div className="text-xs text-zinc-400 uppercase font-semibold">Paytm UPI VPA</div>
                    <div className="flex items-center gap-2 justify-center sm:justify-start mt-1">
                      <code className="bg-zinc-900 px-3 py-1.5 rounded-lg text-emerald-400 font-mono text-sm border border-zinc-800">{settings.paytmUpiId}</code>
                      <button
                        onClick={copyUpiId}
                        className="bg-zinc-800 hover:bg-zinc-700 text-white p-2 rounded-lg transition-colors flex items-center gap-1 text-xs"
                      >
                        {copiedUpi ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="text-xs text-zinc-400 leading-relaxed">
                    Allowed limits: ₹{settings.minDeposit} — ₹{settings.maxDeposit.toLocaleString()} per transaction.
                  </div>
                </div>
              </div>

              {/* Deposit Form */}
              <form onSubmit={handleDepositSubmit} className="space-y-4 pt-4 border-t border-zinc-800">
                <h3 className="text-lg font-bold text-white">Submit Payment Reference (UTR / UPI Ref)</h3>
                <p className="text-xs text-zinc-400">After paying via your Paytm app, enter the exact amount paid and the 12-digit UTR/Reference number.</p>

                {depositError && (
                  <div className="bg-red-950/50 border border-red-900 text-red-300 text-xs p-3 rounded-lg flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{depositError}</span>
                  </div>
                )}

                {depositMessage && (
                  <div className="bg-emerald-950/50 border border-emerald-900 text-emerald-300 text-xs p-3 rounded-lg flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{depositMessage}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">Amount Paid (₹)</label>
                    <input
                      type="number"
                      required
                      min={settings.minDeposit}
                      max={settings.maxDeposit}
                      value={depositAmount}
                      onChange={(e) => setDepositAmount(e.target.value)}
                      placeholder="1000"
                      className="w-full bg-black border border-zinc-800 rounded-lg px-4 py-3 text-white text-sm focus:outline-none focus:border-white transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">12-Digit UTR / Ref Number</label>
                    <input
                      type="text"
                      required
                      value={depositUtr}
                      onChange={(e) => setDepositUtr(e.target.value)}
                      placeholder="UTR98372648102"
                      className="w-full bg-black border border-zinc-800 rounded-lg px-4 py-3 text-white text-sm focus:outline-none focus:border-white transition-colors uppercase font-mono"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-white hover:bg-zinc-200 text-black font-bold py-4 rounded-xl transition-colors shadow-lg flex items-center justify-center gap-2"
                >
                  Verify & Credit Wallet <CheckCircle2 className="w-5 h-5" />
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ================= REFUNDS & SUPPORT ================= */}
        {currentTab === 'refunds' && currentUser && (
          <div className="space-y-8 max-w-4xl mx-auto">
            <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-black text-white">Refund History & Requests</h1>
                <p className="text-zinc-400 text-sm mt-1">Track legitimate refund status and submit new refund claims.</p>
              </div>
            </div>

            {/* Request Refund Form */}
            <div className="bg-zinc-900/60 border border-zinc-800 p-6 rounded-2xl space-y-4">
              <h3 className="text-lg font-bold text-white">Request Legitimate Refund</h3>
              {refundMessage && (
                <div className="bg-emerald-950/50 border border-emerald-900 text-emerald-300 text-xs p-3 rounded-lg">
                  {refundMessage}
                </div>
              )}
              <form onSubmit={handleRefundSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">Select Transaction</label>
                    <select
                      value={refundTxnId}
                      onChange={(e) => {
                        setRefundTxnId(e.target.value);
                        const found = userTransactions.find(t => t.id === e.target.value);
                        if (found) setRefundAmount(found.amount.toString());
                      }}
                      required
                      className="w-full bg-black border border-zinc-800 rounded-lg px-4 py-3 text-white text-sm focus:outline-none focus:border-white"
                    >
                      <option value="">Select Verified Txn</option>
                      {userTransactions.filter(t => t.status === 'verified').map(t => (
                        <option key={t.id} value={t.id}>{t.utr} (₹{t.amount})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">Amount (₹)</label>
                    <input
                      type="number"
                      required
                      value={refundAmount}
                      onChange={(e) => setRefundAmount(e.target.value)}
                      placeholder="500"
                      className="w-full bg-black border border-zinc-800 rounded-lg px-4 py-3 text-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">Reason</label>
                    <input
                      type="text"
                      required
                      value={refundReason}
                      onChange={(e) => setRefundReason(e.target.value)}
                      placeholder="Duplicate transfer"
                      className="w-full bg-black border border-zinc-800 rounded-lg px-4 py-3 text-white text-sm"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="bg-white hover:bg-zinc-200 text-black font-bold px-6 py-3 rounded-xl text-sm transition-colors"
                >
                  Submit Refund Claim
                </button>
              </form>
            </div>

            {/* Refunds Table */}
            <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 space-y-4">
              <h3 className="text-lg font-bold text-white">Your Refund Claims</h3>
              {userRefunds.length === 0 ? (
                <p className="text-zinc-500 text-sm py-4">No refund requests found.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-zinc-800 text-xs font-semibold text-zinc-400 uppercase">
                        <th className="py-3 px-4">Refund ID</th>
                        <th className="py-3 px-4">Amount</th>
                        <th className="py-3 px-4">Reason</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Admin Note</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800">
                      {userRefunds.map(ref => (
                        <tr key={ref.id} className="hover:bg-zinc-800/30">
                          <td className="py-3.5 px-4 font-mono text-zinc-300">{ref.id}</td>
                          <td className="py-3.5 px-4 font-bold text-white">₹{ref.amount}</td>
                          <td className="py-3.5 px-4 text-zinc-400">{ref.reason}</td>
                          <td className="py-3.5 px-4">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                              ref.status === 'approved' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                              ref.status === 'pending' ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                              'bg-red-950 text-red-400 border border-red-800'
                            }`}>
                              {ref.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-zinc-400">{ref.adminNote || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= SUPPORT SECTION ================= */}
        {currentTab === 'support' && currentUser && (
          <div className="space-y-8 max-w-4xl mx-auto">
            <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="text-2xl font-black text-white">Customer Support & Help Desk</h1>
                <p className="text-zinc-400 text-sm mt-1">Get 24/7 assistance from our support team.</p>
              </div>
              <div className="bg-black border border-zinc-800 p-3 rounded-xl text-xs space-y-1">
                <div className="text-zinc-400">Customer Care: <strong className="text-white font-mono">+1800669966</strong></div>
                <div className="text-zinc-400">Email: <strong className="text-white font-mono">cashniva@email.com</strong></div>
              </div>
            </div>

            {/* Create Ticket Form */}
            <div className="bg-zinc-900/60 border border-zinc-800 p-6 rounded-2xl space-y-4">
              <h3 className="text-lg font-bold text-white">Open Support Ticket</h3>
              {ticketSuccess && (
                <div className="bg-emerald-950/50 border border-emerald-900 text-emerald-300 text-xs p-3 rounded-lg">
                  {ticketSuccess}
                </div>
              )}
              <form onSubmit={handleTicketSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">Subject</label>
                  <input
                    type="text"
                    required
                    value={ticketSubject}
                    onChange={(e) => setTicketSubject(e.target.value)}
                    placeholder="Deposit status query"
                    className="w-full bg-black border border-zinc-800 rounded-lg px-4 py-3 text-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">Message</label>
                  <textarea
                    required
                    rows={4}
                    value={ticketMessage}
                    onChange={(e) => setTicketMessage(e.target.value)}
                    placeholder="Please describe your issue in detail..."
                    className="w-full bg-black border border-zinc-800 rounded-lg p-4 text-white text-sm"
                  ></textarea>
                </div>
                <button
                  type="submit"
                  className="bg-white hover:bg-zinc-200 text-black font-bold px-6 py-3 rounded-xl text-sm transition-colors"
                >
                  Send Support Ticket
                </button>
              </form>
            </div>

            {/* Tickets List */}
            <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 space-y-4">
              <h3 className="text-lg font-bold text-white">Your Support Tickets</h3>
              {userTickets.length === 0 ? (
                <p className="text-zinc-500 text-sm py-4">No support tickets found.</p>
              ) : (
                <div className="space-y-4">
                  {userTickets.map(ticket => (
                    <div key={ticket.id} className="bg-black border border-zinc-800 p-5 rounded-xl space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-white text-base">{ticket.subject}</span>
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          ticket.status === 'resolved' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                          ticket.status === 'in_progress' ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                          'bg-blue-950 text-blue-400 border border-blue-800'
                        }`}>
                          {ticket.status.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-zinc-300 text-sm">{ticket.message}</p>
                      {ticket.adminReply && (
                        <div className="bg-zinc-900 border-l-2 border-white p-3 rounded text-xs text-zinc-300 space-y-1">
                          <span className="font-bold text-white">Admin Response:</span>
                          <p>{ticket.adminReply}</p>
                        </div>
                      )}
                      <div className="text-[10px] text-zinc-500">{new Date(ticket.createdAt).toLocaleString()}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= ADMIN PANEL ================= */}
        {currentTab === 'admin' && currentUser?.role === 'admin' && adminData && (
          <div className="space-y-8">
            <div className="bg-gradient-to-r from-zinc-900 to-zinc-950 border border-zinc-800 p-6 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="bg-amber-500 text-black font-black text-xs px-2.5 py-0.5 rounded uppercase">Full Control</span>
                  <h1 className="text-2xl sm:text-3xl font-black text-white">Admin Management Panel</h1>
                </div>
                <p className="text-zinc-400 text-sm mt-1">Complete system authority over users, payments, refunds, and settings.</p>
              </div>
              <button
                onClick={fetchAdminData}
                className="bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 border border-zinc-700"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Refresh Admin Data
              </button>
            </div>

            {/* Admin Stats Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
              <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-xl">
                <div className="text-xs text-zinc-400 font-semibold uppercase">Total Users</div>
                <div className="text-2xl font-black text-white mt-1">{adminData.stats.totalUsers}</div>
              </div>
              <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-xl">
                <div className="text-xs text-zinc-400 font-semibold uppercase">Deposit Volume</div>
                <div className="text-2xl font-black text-emerald-400 mt-1">₹{adminData.stats.totalVolume.toLocaleString()}</div>
              </div>
              <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-xl">
                <div className="text-xs text-zinc-400 font-semibold uppercase">Pending Payments</div>
                <div className="text-2xl font-black text-amber-400 mt-1">{adminData.stats.pendingPayments}</div>
              </div>
              <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-xl">
                <div className="text-xs text-zinc-400 font-semibold uppercase">Pending Refunds</div>
                <div className="text-2xl font-black text-blue-400 mt-1">{adminData.stats.pendingRefunds}</div>
              </div>
              <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-xl">
                <div className="text-xs text-zinc-400 font-semibold uppercase">Open Tickets</div>
                <div className="text-2xl font-black text-purple-400 mt-1">{adminData.stats.openTickets}</div>
              </div>
            </div>

            {/* Admin Tabs */}
            <div className="flex border-b border-zinc-800 overflow-x-auto gap-2">
              {[
                { id: 'overview', label: 'Overview', icon: Activity },
                { id: 'users', label: 'Users Management', icon: Users },
                { id: 'payments', label: 'Payment Verifications', icon: QrCode },
                { id: 'refunds', label: 'Refund Claims', icon: RefreshCw },
                { id: 'support', label: 'Support Desk', icon: HelpCircle },
                { id: 'logs', label: 'Audit Logs', icon: FileText },
                { id: 'settings', label: 'Website Settings', icon: Settings },
              ].map((tab) => {
                const IconComponent = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setAdminTab(tab.id as any)}
                    className={`flex items-center gap-2 pb-3 px-4 text-sm font-bold border-b-2 whitespace-nowrap transition-colors ${
                      adminTab === tab.id ? 'border-amber-400 text-amber-400' : 'border-transparent text-zinc-400 hover:text-white'
                    }`}
                  >
                    <IconComponent className="w-4 h-4" /> {tab.label}
                  </button>
                );
              })}
            </div>

            {/* TAB 1: OVERVIEW */}
            {adminTab === 'overview' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 space-y-4">
                  <h3 className="text-lg font-bold text-white">Recent System Transactions</h3>
                  <div className="space-y-3">
                    {adminData.transactions.slice(0, 5).map(txn => (
                      <div key={txn.id} className="bg-black p-3.5 rounded-xl border border-zinc-800 flex justify-between items-center text-sm">
                        <div>
                          <div className="font-bold text-white">{txn.userName} (+{txn.userMobile})</div>
                          <div className="text-xs text-zinc-400 font-mono">UTR: {txn.utr}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-black text-white">₹{txn.amount}</div>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            txn.status === 'verified' ? 'bg-emerald-950 text-emerald-400' : 'bg-amber-950 text-amber-400'
                          }`}>{txn.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 space-y-4">
                  <h3 className="text-lg font-bold text-white">Recent Audit Logs</h3>
                  <div className="space-y-3">
                    {adminData.auditLogs.slice(0, 5).map(log => (
                      <div key={log.id} className="bg-black p-3.5 rounded-xl border border-zinc-800 text-xs space-y-1">
                        <div className="flex justify-between font-bold text-zinc-300">
                          <span>{log.action}</span>
                          <span className="text-zinc-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                        </div>
                        <p className="text-zinc-400">{log.details}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: USERS */}
            {adminTab === 'users' && (
              <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-bold text-white">Registered Users ({adminData.users.length})</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-zinc-800 text-xs font-semibold text-zinc-400 uppercase">
                        <th className="py-3 px-4">Name & Mobile</th>
                        <th className="py-3 px-4">Role</th>
                        <th className="py-3 px-4">Wallet Balance</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800">
                      {adminData.users.map(u => (
                        <tr key={u.id} className="hover:bg-zinc-800/30">
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-white">{u.name}</div>
                            <div className="text-xs text-zinc-400">+{u.mobile}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className={`px-2 py-0.5 rounded text-xs font-bold ${u.role === 'admin' ? 'bg-amber-950 text-amber-400 border border-amber-800' : 'bg-zinc-800 text-zinc-300'}`}>
                              {u.role.toUpperCase()}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-bold text-white">₹{u.walletBalance.toFixed(2)}</td>
                          <td className="py-3.5 px-4">
                            <span className={`px-2 py-0.5 rounded text-xs font-bold ${u.status === 'active' ? 'bg-emerald-950 text-emerald-400' : 'bg-red-950 text-red-400'}`}>
                              {u.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 space-x-2">
                            <button
                              onClick={async () => {
                                const newBal = prompt('Enter new wallet balance:', u.walletBalance.toString());
                                if (newBal !== null) {
                                  await fetch(`/api/admin/users/${u.id}`, {
                                    method: 'PUT',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ walletBalance: newBal }),
                                  });
                                  fetchAdminData();
                                }
                              }}
                              className="bg-zinc-800 hover:bg-zinc-700 text-white px-3 py-1.5 rounded text-xs font-semibold"
                            >
                              Edit Balance
                            </button>
                            <button
                              onClick={async () => {
                                const newStatus = u.status === 'active' ? 'blocked' : 'active';
                                await fetch(`/api/admin/users/${u.id}`, {
                                  method: 'PUT',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ status: newStatus }),
                                });
                                fetchAdminData();
                              }}
                              className={`px-3 py-1.5 rounded text-xs font-semibold ${u.status === 'active' ? 'bg-red-950 text-red-400 hover:bg-red-900' : 'bg-emerald-950 text-emerald-400 hover:bg-emerald-900'}`}
                            >
                              {u.status === 'active' ? 'Block' : 'Unblock'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 3: PAYMENTS */}
            {adminTab === 'payments' && (
              <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 space-y-6">
                <h3 className="text-lg font-bold text-white">Payment Deposit Verifications</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-zinc-800 text-xs font-semibold text-zinc-400 uppercase">
                        <th className="py-3 px-4">User</th>
                        <th className="py-3 px-4">UTR Reference</th>
                        <th className="py-3 px-4">Amount</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800">
                      {adminData.transactions.map(txn => (
                        <tr key={txn.id} className="hover:bg-zinc-800/30">
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-white">{txn.userName}</div>
                            <div className="text-xs text-zinc-400">+{txn.userMobile}</div>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-zinc-300 font-bold">{txn.utr}</td>
                          <td className="py-3.5 px-4 font-black text-white">₹{txn.amount}</td>
                          <td className="py-3.5 px-4">
                            <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                              txn.status === 'verified' ? 'bg-emerald-950 text-emerald-400' :
                              txn.status === 'pending' ? 'bg-amber-950 text-amber-400' :
                              'bg-red-950 text-red-400'
                            }`}>{txn.status.toUpperCase()}</span>
                          </td>
                          <td className="py-3.5 px-4 space-x-2">
                            {txn.status === 'pending' ? (
                              <>
                                <button
                                  onClick={async () => {
                                    const note = prompt('Admin Verification Note:', 'Verified via Paytm Business Ledger');
                                    await fetch(`/api/admin/payments/${txn.id}`, {
                                      method: 'PUT',
                                      headers: { 'Content-Type': 'application/json' },
                                      body: JSON.stringify({ status: 'verified', adminNote: note }),
                                    });
                                    fetchAdminData();
                                  }}
                                  className="bg-emerald-600 hover:bg-emerald-500 text-black px-3 py-1.5 rounded text-xs font-bold"
                                >
                                  Verify & Credit
                                </button>
                                <button
                                  onClick={async () => {
                                    const note = prompt('Rejection Reason:', 'UTR not found in merchant statement');
                                    await fetch(`/api/admin/payments/${txn.id}`, {
                                      method: 'PUT',
                                      headers: { 'Content-Type': 'application/json' },
                                      body: JSON.stringify({ status: 'rejected', adminNote: note }),
                                    });
                                    fetchAdminData();
                                  }}
                                  className="bg-red-600 hover:bg-red-500 text-white px-3 py-1.5 rounded text-xs font-bold"
                                >
                                  Reject
                                </button>
                              </>
                            ) : (
                              <span className="text-xs text-zinc-500">{txn.adminNote || 'Completed'}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 4: REFUNDS */}
            {adminTab === 'refunds' && (
              <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 space-y-6">
                <h3 className="text-lg font-bold text-white">Refund Requests Management</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-zinc-800 text-xs font-semibold text-zinc-400 uppercase">
                        <th className="py-3 px-4">User</th>
                        <th className="py-3 px-4">Amount</th>
                        <th className="py-3 px-4">Reason</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800">
                      {adminData.refunds.map(ref => (
                        <tr key={ref.id} className="hover:bg-zinc-800/30">
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-white">{ref.userName}</div>
                            <div className="text-xs text-zinc-400">+{ref.userMobile}</div>
                          </td>
                          <td className="py-3.5 px-4 font-black text-white">₹{ref.amount}</td>
                          <td className="py-3.5 px-4 text-zinc-300">{ref.reason}</td>
                          <td className="py-3.5 px-4">
                            <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                              ref.status === 'approved' ? 'bg-emerald-950 text-emerald-400' :
                              ref.status === 'pending' ? 'bg-amber-950 text-amber-400' :
                              'bg-red-950 text-red-400'
                            }`}>{ref.status.toUpperCase()}</span>
                          </td>
                          <td className="py-3.5 px-4 space-x-2">
                            {ref.status === 'pending' ? (
                              <>
                                <button
                                  onClick={async () => {
                                    await fetch(`/api/admin/refunds/${ref.id}`, {
                                      method: 'PUT',
                                      headers: { 'Content-Type': 'application/json' },
                                      body: JSON.stringify({ status: 'approved', adminNote: 'Refund approved and credited back.' }),
                                    });
                                    fetchAdminData();
                                  }}
                                  className="bg-emerald-600 hover:bg-emerald-500 text-black px-3 py-1.5 rounded text-xs font-bold"
                                >
                                  Approve & Refund
                                </button>
                                <button
                                  onClick={async () => {
                                    await fetch(`/api/admin/refunds/${ref.id}`, {
                                      method: 'PUT',
                                      headers: { 'Content-Type': 'application/json' },
                                      body: JSON.stringify({ status: 'rejected', adminNote: 'Refund claim does not meet policy.' }),
                                    });
                                    fetchAdminData();
                                  }}
                                  className="bg-red-600 hover:bg-red-500 text-white px-3 py-1.5 rounded text-xs font-bold"
                                >
                                  Reject
                                </button>
                              </>
                            ) : (
                              <span className="text-xs text-zinc-500">{ref.adminNote}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 5: SUPPORT */}
            {adminTab === 'support' && (
              <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 space-y-6">
                <h3 className="text-lg font-bold text-white">Customer Support Tickets</h3>
                <div className="space-y-4">
                  {adminData.supportTickets.map(ticket => (
                    <div key={ticket.id} className="bg-black border border-zinc-800 p-5 rounded-xl space-y-3">
                      <div className="flex justify-between items-center">
                        <div>
                          <span className="font-bold text-white text-base">{ticket.subject}</span>
                          <div className="text-xs text-zinc-400">From: {ticket.userName} (+{ticket.userMobile})</div>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-xs font-bold ${ticket.status === 'resolved' ? 'bg-emerald-950 text-emerald-400' : 'bg-amber-950 text-amber-400'}`}>
                          {ticket.status.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-zinc-300 text-sm">{ticket.message}</p>
                      {ticket.adminReply && (
                        <div className="bg-zinc-900 p-3 rounded text-xs text-zinc-300">
                          <strong>Admin Reply:</strong> {ticket.adminReply}
                        </div>
                      )}
                      <div className="flex gap-2 pt-2">
                        <button
                          onClick={async () => {
                            const reply = prompt('Enter reply to user:', 'We have checked your query and updated your ledger.');
                            if (reply) {
                              await fetch(`/api/admin/support/${ticket.id}`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ adminReply: reply, status: 'resolved' }),
                              });
                              fetchAdminData();
                            }
                          }}
                          className="bg-white text-black px-4 py-2 rounded text-xs font-bold hover:bg-zinc-200"
                        >
                          Reply & Resolve
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 6: AUDIT LOGS */}
            {adminTab === 'logs' && (
              <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 space-y-6">
                <h3 className="text-lg font-bold text-white">System Transaction Audit Logs</h3>
                <div className="space-y-3">
                  {adminData.auditLogs.map(log => (
                    <div key={log.id} className="bg-black p-4 rounded-xl border border-zinc-800 text-xs space-y-1">
                      <div className="flex justify-between font-bold text-white">
                        <span className="text-amber-400">{log.action}</span>
                        <span className="text-zinc-500">{new Date(log.timestamp).toLocaleString()}</span>
                      </div>
                      <p className="text-zinc-300">{log.details}</p>
                      <div className="text-[10px] text-zinc-500">Performed by: {log.performedBy}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 7: SETTINGS */}
            {adminTab === 'settings' && (
              <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 space-y-6 max-w-2xl">
                <h3 className="text-lg font-bold text-white">Website & Paytm Gateway Settings</h3>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const form = e.currentTarget;
                    const formData = new FormData(form);
                    const updated = {
                      siteName: formData.get('siteName'),
                      paytmUpiId: formData.get('paytmUpiId'),
                      paytmMerchantName: formData.get('paytmMerchantName'),
                      qrCodeUrl: formData.get('qrCodeUrl'),
                      minDeposit: Number(formData.get('minDeposit')),
                      maxDeposit: Number(formData.get('maxDeposit')),
                      announcement: formData.get('announcement'),
                    };
                    const res = await fetch('/api/admin/settings', {
                      method: 'PUT',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify(updated),
                    });
                    if (res.ok) {
                      alert('Settings updated successfully!');
                      fetchSettings();
                      fetchAdminData();
                    }
                  }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase mb-1">Website Name</label>
                    <input
                      name="siteName"
                      defaultValue={adminData.settings.siteName}
                      className="w-full bg-black border border-zinc-800 rounded-lg px-4 py-3 text-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase mb-1">Paytm UPI ID</label>
                    <input
                      name="paytmUpiId"
                      defaultValue={adminData.settings.paytmUpiId}
                      className="w-full bg-black border border-zinc-800 rounded-lg px-4 py-3 text-white text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase mb-1">Paytm Merchant Name</label>
                    <input
                      name="paytmMerchantName"
                      defaultValue={adminData.settings.paytmMerchantName}
                      className="w-full bg-black border border-zinc-800 rounded-lg px-4 py-3 text-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase mb-1">QR Code Image URL</label>
                    <input
                      name="qrCodeUrl"
                      defaultValue={adminData.settings.qrCodeUrl}
                      className="w-full bg-black border border-zinc-800 rounded-lg px-4 py-3 text-white text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-400 uppercase mb-1">Min Deposit (₹)</label>
                      <input
                        type="number"
                        name="minDeposit"
                        defaultValue={adminData.settings.minDeposit}
                        className="w-full bg-black border border-zinc-800 rounded-lg px-4 py-3 text-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-400 uppercase mb-1">Max Deposit (₹)</label>
                      <input
                        type="number"
                        name="maxDeposit"
                        defaultValue={adminData.settings.maxDeposit}
                        className="w-full bg-black border border-zinc-800 rounded-lg px-4 py-3 text-white text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase mb-1">Announcement Banner Notice</label>
                    <input
                      name="announcement"
                      defaultValue={adminData.settings.announcement}
                      className="w-full bg-black border border-zinc-800 rounded-lg px-4 py-3 text-white text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-white hover:bg-zinc-200 text-black font-bold px-6 py-3 rounded-xl text-sm transition-colors shadow"
                  >
                    Save Settings
                  </button>
                </form>
              </div>
            )}
          </div>
        )}

        {/* ================= TERMS & POLICY ================= */}
        {currentTab === 'terms' && (
          <div className="max-w-3xl mx-auto bg-zinc-900 border border-zinc-800 p-8 rounded-3xl space-y-6">
            <h1 className="text-3xl font-black text-white">Terms, Privacy Policy & Compliance</h1>
            <div className="space-y-4 text-zinc-300 text-sm leading-relaxed">
              <h3 className="font-bold text-white text-lg">1. Transparent & Genuine Platform</h3>
              <p>
                CashNova operates as a secure digital wallet and payment processing verification platform. We do not promise guaranteed double returns, unverified investments, or high-yield deposit schemes. All transactions represent legitimate digital wallet funding and micro-services.
              </p>

              <h3 className="font-bold text-white text-lg">2. Paytm Business Gateway Integration</h3>
              <p>
                Deposits are processed through official Paytm Business UPI QR codes. Users must submit valid 12-digit UTR/reference numbers for manual or automated verification against bank settlement ledgers. Fraudulent UTR submissions result in permanent account suspension.
              </p>

              <h3 className="font-bold text-white text-lg">3. Refund Policy</h3>
              <p>
                Legitimate refund requests due to duplicate transfers or processing errors are reviewed by our financial team and refunded to the verified original source or user wallet within 3-5 business days.
              </p>

              <h3 className="font-bold text-white text-lg">4. User Privacy & Security</h3>
              <p>
                User passwords are encrypted with bcrypt hashing. Mobile numbers and transaction records are stored securely with strict administrative access controls.
              </p>
            </div>
            <button
              onClick={() => setCurrentTab('home')}
              className="bg-white hover:bg-zinc-200 text-black font-bold px-6 py-3 rounded-xl text-sm transition-colors"
            >
              Back to Home
            </button>
          </div>
        )}

      </main>

      {/* Professional Footer */}
      <footer className="bg-black border-t border-zinc-800 py-12 mt-20 text-center text-zinc-500 text-xs">
        <div className="max-w-7xl mx-auto px-4 space-y-4">
          <div className="flex items-center justify-center gap-2">
            <div className="w-6 h-6 bg-white text-black font-black flex items-center justify-center rounded text-xs">C</div>
            <span className="font-bold text-white tracking-widest text-sm">CASHNOVA</span>
          </div>
          <p>© 2026 CashNova. All rights reserved. Secure Digital Wallet & Payment Platform.</p>
          <p className="max-w-xl mx-auto text-[11px] text-zinc-600">
            Disclaimer: Genuine and transparent payment platform. No guaranteed investment returns or deposit collections for unverified high-yield promises.
          </p>
        </div>
      </footer>
    </div>
  );
}
