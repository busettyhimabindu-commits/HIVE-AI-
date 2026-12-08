
import { useEffect, useRef, useState } from 'react'
import {
  Activity,
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Bell,
  Bot,
  Brain,
  Building2,
  CalendarDays,
  ChartNoAxesCombined,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CreditCard,
  Download,
  FileText,
  Home,
  Landmark,
  Library,
  LockKeyhole,
  LogOut,
  Menu,
  MessageSquareText,
  Mic,
  Moon,
  MoreHorizontal,
  PiggyBank,
  Plus,
  Receipt,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
  TrendingDown,
  TrendingUp,
  UserRound,
  Wallet,
  X,
  Zap,
} from 'lucide-react'
import './App.css'


type Page =
  | 'Overview'
  | 'Assistant'
  | 'My Accounts'
  | 'Transactions'
  | 'Spending Insights'
  | 'Savings Goals'
  | 'Loan & FD Guide'
  | 'Knowledge Base'
  | 'Analytics'
  | 'Security Center'
  | 'Settings'
  | 'Admin Dashboard'

type ChatMessage = {
  role: 'assistant' | 'user'
  text: string
  sources?: { title: string; url: string }[]
}

type ChatResponse = {
  answer?: string
  sources?: { title: string; url: string }[]
}

const navGroups = [
  {
    label: 'WORKSPACE',
    items: [
      { name: 'Overview' as Page, icon: Home },
      { name: 'Assistant' as Page, icon: MessageSquareText },
      { name: 'My Accounts' as Page, icon: Wallet },
      { name: 'Transactions' as Page, icon: ArrowLeftRight },
    ],
  },
  {
    label: 'FINANCIAL TOOLS',
    items: [
      { name: 'Spending Insights' as Page, icon: ChartNoAxesCombined },
      { name: 'Savings Goals' as Page, icon: Target },
      { name: 'Loan & FD Guide' as Page, icon: Landmark },
    ],
  },
  {
    label: 'RESOURCES',
    items: [
      { name: 'Knowledge Base' as Page, icon: Library },
      { name: 'Analytics' as Page, icon: Activity },
      { name: 'Security Center' as Page, icon: ShieldCheck },
    ],
  },
]

const suggestions = [
  'How can I open a savings account?',
  'Explain fixed deposit interest rates',
  'What documents are needed for a personal loan?',
]

const transactions = [
  { name: 'Salary Credit', category: 'Income', date: '06 Dec 2026', amount: 45000, type: 'credit', icon: ArrowDownLeft },
  { name: 'Grocery Store', category: 'Shopping', date: '05 Dec 2026', amount: 1850, type: 'debit', icon: Receipt },
  { name: 'Electricity Bill', category: 'Utilities', date: '04 Dec 2026', amount: 1240, type: 'debit', icon: Zap },
  { name: 'Online Shopping', category: 'Shopping', date: '03 Dec 2026', amount: 2899, type: 'debit', icon: CreditCard },
  { name: 'Food & Dining', category: 'Food', date: '02 Dec 2026', amount: 680, type: 'debit', icon: Receipt },
]

const money = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)

function App() {
  const [activePage, setActivePage] = useState<Page>('Overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [darkMode, setDarkMode] = useState(false)
  const [searchText, setSearchText] = useState('')
  const [chatInput, setChatInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [period, setPeriod] = useState('This month')
  const [goalAmount, setGoalAmount] = useState('50000')
  const [goalName, setGoalName] = useState('Emergency Fund')
  const [goals, setGoals] = useState([
    { name: 'Emergency Fund', saved: 32000, target: 50000 },
    { name: 'New Laptop', saved: 18000, target: 75000 },
    { name: 'Travel Fund', saved: 12500, target: 30000 },
  ])
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: 'Namaste! I’m HIVE AI, your intelligent banking companion. Ask me about accounts, loans, deposits, banking services, or financial planning.',
      sources: [],
    },
  ])

  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, loading])

  async function sendMessage(text: string = chatInput) {
    const query = text.trim()
    if (!query || loading) return

    setChatInput('')
    setMessages((current) => [...current, { role: 'user', text: query }])
    setLoading(true)

    try {
      // Existing backend integration preserved:
      // POST /api/chat with { message }, expecting { answer, sources }.
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: query }),
      })

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`)
      }

      const data: ChatResponse = await response.json()
      setMessages((current) => [
        ...current,
        {
          role: 'assistant',
          text: data.answer || 'Sorry, I could not generate a response.',
          sources: data.sources || [],
        },
      ])
    } catch (error) {
      console.error('HIVE AI chat API error:', error)
      setMessages((current) => [
        ...current,
        {
          role: 'assistant',
          text: 'I could not connect to the banking knowledge service. Please check that your FastAPI backend and frontend API proxy are running.',
          sources: [],
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  function navigate(page: Page) {
    setActivePage(page)
    setSidebarOpen(false)
    setProfileOpen(false)
  }

  function newConversation() {
    setMessages([{
      role: 'assistant',
      text: 'Namaste! I’m HIVE AI. How can I help you with your banking questions today?',
      sources: [],
    }])
    setChatInput('')
    navigate('Assistant')
  }

  function addGoal() {
    const target = Number(goalAmount)
    if (!goalName.trim() || !Number.isFinite(target) || target <= 0) return
    setGoals((current) => [
      ...current,
      { name: goalName.trim(), saved: 0, target },
    ])
    setGoalName('')
    setGoalAmount('50000')
  }

  const pageTitles: Record<Page, string> = {
    Overview: 'Your financial overview',
    Assistant: 'Your AI banking companion',
    'My Accounts': 'Your accounts',
    Transactions: 'Transaction history',
    'Spending Insights': 'Understand your spending',
    'Savings Goals': 'Make your goals happen',
    'Loan & FD Guide': 'Explore banking products',
    'Knowledge Base': 'Banking knowledge centre',
    Analytics: 'Your financial analytics',
    'Security Center': 'Your security centre',
    Settings: 'Personalise your experience',
    'Admin Dashboard': 'Platform administration',
  }

  function Header() {
    return (
      <header className="topbar">
        <button className="mobile-menu icon-button" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
          <Menu size={20} />
        </button>
        <div className="breadcrumb">
          <span>HIVE AI</span>
          <ChevronRight size={15} />
          <strong>{activePage}</strong>
        </div>
        <div className="topbar-actions">
          <span className="secure-label"><ShieldCheck size={16} /> Secure session</span>
          <button className="icon-button notification-button" aria-label="Notifications">
            <Bell size={19} />
            <i />
          </button>
          <button className="icon-button" onClick={() => setDarkMode(!darkMode)} aria-label="Toggle theme">
            {darkMode ? <Sun size={19} /> : <Moon size={19} />}
          </button>
          <button className="top-avatar" onClick={() => setProfileOpen(!profileOpen)} aria-label="Open profile">
            H
          </button>
        </div>
        {profileOpen && (
          <div className="top-profile-menu">
            <strong>Hima Bindu</strong>
            <span>Customer portal</span>
            <button onClick={() => navigate('Settings')}><Settings size={15} /> Settings</button>
            <button onClick={() => setProfileOpen(false)}><LogOut size={15} /> Close menu</button>
          </div>
        )}
      </header>
    )
  }

  function SectionHeading({ eyebrow, title, description }: {
    eyebrow: string; title: string; description?: string
  }) {
    return (
      <div className="section-heading">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
    )
  }

  function StatCard({ label, value, change, icon: Icon, tone = 'purple' }: {
    label: string; value: string; change: string; icon: typeof Wallet; tone?: string
  }) {
    return (
      <article className="stat-card">
        <div className={`stat-icon ${tone}`}><Icon size={20} /></div>
        <span className="stat-label">{label}</span>
        <strong className="stat-value">{value}</strong>
        <span className="stat-change"><TrendingUp size={14} /> {change}</span>
      </article>
    )
  }

  function OverviewPage() {
    return (
      <>
        <div className="welcome-banner">
          <div>
            <span className="banner-kicker"><Sparkles size={14} /> YOUR PERSONAL FINANCE SPACE</span>
            <h1>Good evening, Hima <span>✦</span></h1>
            <p>Here’s what’s happening with your money today.</p>
            <button className="banner-button" onClick={() => navigate('Assistant')}>
              Talk to HIVE AI <ArrowUpRight size={16} />
            </button>
          </div>
          <div className="banner-art"><div className="banner-orbit"><Brain size={48} /></div></div>
        </div>

        <div className="section-row">
          <div><h2>Financial snapshot</h2><p>Your demo account overview</p></div>
          <select value={period} onChange={(e) => setPeriod(e.target.value)} className="period-select">
            <option>This month</option><option>Last month</option><option>This year</option>
          </select>
        </div>

        <div className="stats-grid">
          <StatCard label="Total balance" value="₹1,84,500" change="+8.2% this month" icon={Wallet} />
          <StatCard label="Monthly income" value="₹45,000" change="+5.4% vs last month" icon={TrendingUp} tone="green" />
          <StatCard label="Monthly expenses" value="₹18,650" change="−3.1% vs last month" icon={TrendingDown} tone="orange" />
          <StatCard label="Savings" value="₹26,350" change="+12.5% this month" icon={PiggyBank} tone="blue" />
        </div>

        <div className="dashboard-grid">
          <article className="panel chart-panel">
            <div className="panel-heading">
              <div><h3>Cash flow</h3><p>Income vs expenses · sample data</p></div>
              <button className="text-button" onClick={() => navigate('Analytics')}>View report <ArrowUpRight size={15} /></button>
            </div>
            <div className="chart-legend"><span><i className="legend-income" /> Income</span><span><i className="legend-expense" /> Expenses</span></div>
            <div className="bar-chart">
              {[
                ['Jul', 64, 32], ['Aug', 78, 42], ['Sep', 58, 35],
                ['Oct', 88, 48], ['Nov', 70, 38], ['Dec', 96, 43],
              ].map(([month, income, expense]) => (
                <div className="bar-group" key={month}>
                  <div className="bars">
                    <i className="bar income-bar" style={{ height: `${income}%` }} />
                    <i className="bar expense-bar" style={{ height: `${expense}%` }} />
                  </div>
                  <span>{month}</span>
                </div>
              ))}
            </div>
          </article>

          <article className="panel insight-panel">
            <div className="panel-heading"><div><h3>HIVE insight</h3><p>Your AI money tip</p></div><span className="ai-chip"><Sparkles size={13} /> AI</span></div>
            <div className="insight-icon"><Brain size={23} /></div>
            <h4>You’re building a healthy savings habit!</h4>
            <p>Your sample spending summary shows room to save more by reviewing shopping and dining expenses.</p>
            <button className="text-button" onClick={() => navigate('Spending Insights')}>Explore insights <ArrowUpRight size={15} /></button>
          </article>
        </div>

        <div className="dashboard-grid lower-grid">
          <article className="panel">
            <div className="panel-heading"><div><h3>Recent transactions</h3><p>Your latest activity · sample data</p></div><button className="text-button" onClick={() => navigate('Transactions')}>See all <ArrowUpRight size={15} /></button></div>
            <TransactionList compact />
          </article>
          <article className="panel">
            <div className="panel-heading"><div><h3>Savings goals</h3><p>Keep moving forward</p></div><button className="text-button" onClick={() => navigate('Savings Goals')}>Manage <ArrowUpRight size={15} /></button></div>
            {goals.slice(0, 2).map((goal) => (
              <div className="goal-mini" key={goal.name}>
                <div className="goal-line"><strong>{goal.name}</strong><span>{Math.round(goal.saved / goal.target * 100)}%</span></div>
                <div className="progress-track"><i style={{ width: `${Math.min(100, goal.saved / goal.target * 100)}%` }} /></div>
                <small>{money(goal.saved)} of {money(goal.target)}</small>
              </div>
            ))}
          </article>
        </div>
        <p className="demo-note"><ShieldCheck size={14} /> Demo dashboard — figures shown are sample values, not live bank balances.</p>
      </>
    )
  }

  function TransactionList({ compact = false }: { compact?: boolean }) {
    const rows = compact
  ? transactions.slice(0, 4)
  : transactions.filter((item) =>
      `${item.name} ${item.category}`
        .toLowerCase()
        .includes(searchText.toLowerCase())
    )
    return (
      <div className="transaction-list">
        {rows.map((item) => {
          const Icon = item.icon
          return (
            <div className="transaction-row" key={item.name}>
              <div className={`transaction-icon ${item.type}`}><Icon size={17} /></div>
              <div className="transaction-info"><strong>{item.name}</strong><span>{item.category} · {item.date}</span></div>
              <strong className={`transaction-amount ${item.type}`}>
                {item.type === 'credit' ? '+' : '−'}{money(item.amount)}
              </strong>
            </div>
          )
        })}
      </div>
    )
  }

  function AssistantPage() {
    return (
      <div className="assistant-layout">
        <div className="assistant-intro">
          <div className="assistant-orb"><Sparkles size={30} /></div>
          <span className="eyebrow">YOUR INTELLIGENT BANKING COMPANION</span>
          <h1>Ask anything. <span>Think smarter.</span></h1>
          <p>Get clear answers about banking products, services, rates and financial basics.</p>
          <div className="suggestion-grid">
            {suggestions.map((query) => (
              <button key={query} onClick={() => void sendMessage(query)} disabled={loading}>
                <Search size={16} /><span>{query}</span><ArrowUpRight size={15} />
              </button>
            ))}
          </div>
        </div>
        <div className="chat-card">
          <div className="chat-card-heading"><div className="chat-bot-icon"><Bot size={19} /></div><div><strong>HIVE AI Assistant</strong><span><i className="online-dot" /> Ready to help</span></div><span className="powered-label">AI ASSISTANT</span></div>
          <div className="chat-messages">
            {messages.map((message, index) => (
              <div className={`chat-message ${message.role}`} key={`${message.role}-${index}`}>
                {message.role === 'assistant' && <div className="chat-mini-avatar"><Bot size={16} /></div>}
                <div className="chat-bubble">
                  {message.text}
                  {message.sources && message.sources.length > 0 && (
                    <div className="chat-sources"><strong>Sources</strong>{message.sources.map((source, i) => (
                      <a key={`${source.url}-${i}`} href={source.url} target="_blank" rel="noreferrer">{source.title} <ArrowUpRight size={12} /></a>
                    ))}</div>
                  )}
                </div>
              </div>
            ))}
            {loading && <div className="chat-message assistant"><div className="chat-mini-avatar"><Bot size={16} /></div><div className="typing-indicator"><i /><i /><i /></div></div>}
            <div ref={bottomRef} />
          </div>
          <form className="chat-composer" onSubmit={(e) => { e.preventDefault(); void sendMessage() }}>
            <input value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Message HIVE AI..." disabled={loading} />
            <button type="button" className="composer-icon" title="Voice input is not enabled"><Mic size={18} /></button>
            <button type="submit" className="send-button" disabled={!chatInput.trim() || loading}><Send size={17} /></button>
          </form>
          <p className="chat-disclaimer">HIVE AI may make mistakes. Verify important banking details with your bank.</p>
        </div>
      </div>
    )
  }

  function AccountsPage() {
    return (
      <>
        <SectionHeading eyebrow="MY MONEY" title="Your accounts" description="A simple view of your demo banking accounts." />
        <div className="account-grid">
          <article className="account-card primary-account">
            <div className="account-card-top"><span><Landmark size={18} /> Savings account</span><MoreHorizontal size={20} /></div>
            <span className="account-number">XXXX XXXX 2486</span>
            <small>Available balance</small><strong>₹1,24,500.00</strong>
            <div className="account-card-bottom"><span>Hima Bindu</span><span>ACTIVE</span></div>
          </article>
          <article className="account-card secondary-account">
            <div className="account-card-top"><span><CreditCard size={18} /> Current account</span><MoreHorizontal size={20} /></div>
            <span className="account-number">XXXX XXXX 9032</span>
            <small>Available balance</small><strong>₹60,000.00</strong>
            <div className="account-card-bottom"><span>Hima Bindu</span><span>ACTIVE</span></div>
          </article>
        </div>
        <div className="panel account-summary"><h3>Account information</h3><div className="detail-grid"><span>Account holder<strong>Hima Bindu</strong></span><span>Account type<strong>Savings + Current</strong></span><span>Bank status<strong className="status-active">● Active (demo)</strong></span><span>Last updated<strong>Demo information</strong></span></div></div>
        <p className="demo-note">These are illustrative account cards. No real bank account is connected.</p>
      </>
    )
  }

  function TransactionsPage() {
    const filtered = transactions.filter((item) => `${item.name} ${item.category}`.toLowerCase().includes(searchText.toLowerCase()))
    return (
      <>
        <SectionHeading eyebrow="ACTIVITY" title="Transactions" description="Review your recent credits and debits." />
        <div className="stats-grid two-stats"><StatCard label="Total credits" value="₹45,000" change="This month · demo" icon={ArrowDownLeft} tone="green" /><StatCard label="Total debits" value="₹6,669" change="This month · demo" icon={ArrowUpRight} tone="orange" /></div>
        <div className="panel">
          <div className="panel-heading"><div><h3>All transactions</h3><p>Sample transaction records</p></div><button className="outline-button" onClick={() => window.print()}><Download size={15} /> Print report</button></div>
          <div className="table-toolbar"><div className="search-field"><Search size={16} /><input value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder="Search transactions..." /></div><button className="outline-button"><CalendarDays size={15} /> Date range</button></div>
          <TransactionList />
          {filtered.length === 0 && <p className="empty-state">No matching transactions found.</p>}
        </div>
      </>
    )
  }

  function SpendingPage() {
    const categories = [
      { name: 'Shopping', amount: 7200, percent: 78, color: 'purple' },
      { name: 'Food & Dining', amount: 4600, percent: 55, color: 'pink' },
      { name: 'Utilities', amount: 3200, percent: 38, color: 'blue' },
      { name: 'Transport', amount: 2100, percent: 25, color: 'green' },
      { name: 'Other', amount: 1550, percent: 18, color: 'orange' },
    ]
    return (
      <>
        <SectionHeading eyebrow="SMART MONEY" title="Spending insights" description="See where your money goes and find ways to save." />
        <div className="stats-grid"><StatCard label="Total spending" value="₹18,650" change="Sample monthly data" icon={Wallet} tone="orange" /><StatCard label="Daily average" value="₹622" change="Based on 30 days" icon={CalendarDays} /><StatCard label="Top category" value="Shopping" change="₹7,200 sample spend" icon={CreditCard} tone="blue" /><StatCard label="Potential savings" value="₹2,400" change="Illustrative estimate" icon={PiggyBank} tone="green" /></div>
        <div className="panel spending-panel"><div className="panel-heading"><div><h3>Spending by category</h3><p>Illustrative monthly breakdown</p></div><span className="ai-chip"><Sparkles size={13} /> HIVE insight</span></div>
          {categories.map((category) => <div className="category-row" key={category.name}><div className="category-heading"><strong>{category.name}</strong><span>{money(category.amount)}</span></div><div className="progress-track"><i className={category.color} style={{ width: `${category.percent}%` }} /></div></div>)}
        </div>
        <div className="insight-callout"><Brain size={22} /><div><strong>A little insight goes a long way</strong><p>Review recurring subscriptions and shopping expenses to identify opportunities to save. This is a sample insight, not an analysis of real transactions.</p></div></div>
      </>
    )
  }

  function SavingsPage() {
    return (
      <>
        <SectionHeading eyebrow="FUTURE YOU" title="Savings goals" description="Create goals and track your progress one step at a time." />
        <div className="panel goal-create"><div><h3>Create a new goal</h3><p>Give your next milestone a name and target.</p></div><div className="goal-form"><input value={goalName} onChange={(e) => setGoalName(e.target.value)} placeholder="Goal name" /><input type="number" min="1" value={goalAmount} onChange={(e) => setGoalAmount(e.target.value)} placeholder="Target amount (₹)" /><button className="primary-button" onClick={addGoal}><Plus size={16} /> Add goal</button></div></div>
        <div className="goal-grid">{goals.map((goal) => <article className="panel goal-card" key={goal.name}><div className="goal-card-icon"><Target size={20} /></div><span className="goal-percent">{Math.round(goal.saved / goal.target * 100)}% complete</span><h3>{goal.name}</h3><strong>{money(goal.saved)} <small>/ {money(goal.target)}</small></strong><div className="progress-track"><i style={{ width: `${Math.min(100, goal.saved / goal.target * 100)}%` }} /></div><p>{money(Math.max(0, goal.target - goal.saved))} left to reach your goal</p></article>)}</div>
        <p className="demo-note">Savings goals are stored in this page's temporary React state. Connect a database to save them permanently.</p>
      </>
    )
  }

  function ProductsPage() {
    const products = [
      { title: 'Savings Account', desc: 'Understand account types, eligibility and required documents.', icon: Wallet, tag: 'ACCOUNT' },
      { title: 'Fixed Deposits', desc: 'Learn about tenure, interest calculation and premature withdrawal.', icon: Building2, tag: 'DEPOSIT' },
      { title: 'Personal Loans', desc: 'Explore eligibility, documentation and repayment basics.', icon: CreditCard, tag: 'LOAN' },
      { title: 'Recurring Deposits', desc: 'Learn how regular monthly deposits can build savings.', icon: PiggyBank, tag: 'SAVINGS' },
    ]
    return <><SectionHeading eyebrow="BANKING MADE SIMPLE" title="Loan & FD guide" description="Explore common banking products and understand the basics." /><div className="resource-grid">{products.map((product) => { const Icon = product.icon; return <article className="panel resource-card" key={product.title}><div className="resource-icon"><Icon size={22} /></div><span className="eyebrow">{product.tag}</span><h3>{product.title}</h3><p>{product.desc}</p><button className="text-button" onClick={() => { setChatInput(`Please explain ${product.title} and its general requirements.`); navigate('Assistant') }}>Ask HIVE AI <ArrowUpRight size={15} /></button></article> })}</div><p className="demo-note">Product information and rates should be verified against the bank's current official documents.</p></>
  }

  function KnowledgePage() {
    const docs = [
      ['Savings account guide', 'Account opening · Eligibility and documents', 'PDF guide'],
      ['Fixed deposit basics', 'Deposits · Tenure and interest concepts', 'Reference'],
      ['Personal loan checklist', 'Loans · Application preparation', 'Checklist'],
      ['Digital banking safety', 'Security · Safe online banking', 'Guide'],
    ]
    return <><SectionHeading eyebrow="LEARN & EXPLORE" title="Knowledge base" description="A central place for banking guides and useful information." /><div className="panel"><div className="panel-heading"><div><h3>Helpful resources</h3><p>Example resource cards — connect your document store to make these searchable.</p></div><Library size={20} /></div>{docs.map(([title, desc, type]) => <div className="resource-row" key={title}><div className="resource-icon small"><FileText size={18} /></div><div><strong>{title}</strong><span>{desc}</span></div><span className="resource-type">{type}</span><ChevronRight size={17} /></div>)}</div></>
  }

  function AnalyticsPage() {
    return <><SectionHeading eyebrow="DATA & TRENDS" title="Analytics dashboard" description="A visual summary of example financial activity." /><div className="stats-grid"><StatCard label="Total inflow" value="₹45,000" change="Sample monthly value" icon={TrendingUp} tone="green" /><StatCard label="Total outflow" value="₹18,650" change="Sample monthly value" icon={TrendingDown} tone="orange" /><StatCard label="Net savings" value="₹26,350" change="Illustrative calculation" icon={PiggyBank} /><StatCard label="Savings rate" value="58.5%" change="Based on sample values" icon={Activity} tone="blue" /></div><div className="panel chart-panel"><div className="panel-heading"><div><h3>Monthly activity</h3><p>Sample values · relative comparison</p></div><span className="ai-chip">2026</span></div><div className="bar-chart large-chart">{[['Jul',60,35],['Aug',72,42],['Sep',54,32],['Oct',83,46],['Nov',68,39],['Dec',95,44]].map(([m,a,b]) => <div className="bar-group" key={m}><div className="bars"><i className="bar income-bar" style={{height:`${a}%`}}/><i className="bar expense-bar" style={{height:`${b}%`}}/></div><span>{m}</span></div>)}</div><div className="chart-legend"><span><i className="legend-income"/> Income</span><span><i className="legend-expense"/> Expenses</span></div></div></>
  }

  function SecurityPage() {
    return <><SectionHeading eyebrow="PROTECT YOURSELF" title="Security centre" description="Helpful reminders for safer digital banking." /><div className="security-banner"><div className="security-shield"><ShieldCheck size={30}/></div><div><span className="eyebrow">SECURITY CHECKLIST</span><h2>Make security a daily habit</h2><p>These are general safety reminders. No live account or device scan is performed.</p></div></div><div className="resource-grid">{[['Never share OTPs','Your bank will not ask you to disclose your OTP.'],['Use strong passwords','Use unique passwords and enable multi-factor authentication where available.'],['Check website addresses','Use official bank apps and websites. Avoid unknown links.'],['Review activity regularly','Check account statements and report suspicious activity to your bank.']].map(([title,desc])=><article className="panel security-item" key={title}><CheckCircle2 size={21}/><h3>{title}</h3><p>{desc}</p></article>)}</div></>
  }

  function SettingsPage() {
    return <><SectionHeading eyebrow="PREFERENCES" title="Settings" description="Manage the appearance and preferences of this demo interface." /><div className="panel settings-panel"><div className="settings-row"><div className="settings-icon"><UserRound size={19}/></div><div><strong>Profile</strong><span>Hima Bindu · Customer portal demo</span></div><ChevronRight size={17}/></div><div className="settings-row"><div className="settings-icon"><Bell size={19}/></div><div><strong>Notifications</strong><span>Notification controls can be connected to your backend.</span></div><span className="resource-type">Coming soon</span></div><div className="settings-row"><div className="settings-icon"><Moon size={19}/></div><div><strong>Dark appearance</strong><span>Switch between light and dark mode.</span></div><button className={`toggle ${darkMode ? 'on' : ''}`} onClick={() => setDarkMode(!darkMode)} aria-label="Toggle dark mode"><i/></button></div><div className="settings-row"><div className="settings-icon"><LockKeyhole size={19}/></div><div><strong>Privacy & security</strong><span>Review safe banking practices.</span></div><button className="text-button" onClick={() => navigate('Security Center')}>View <ChevronRight size={14}/></button></div></div></>
  }

  function AdminPage() {
    return <><SectionHeading eyebrow="MANAGEMENT" title="Admin dashboard" description="Example platform metrics for a future administrator view." /><div className="stats-grid"><StatCard label="Registered users" value="1,248" change="Illustrative metric" icon={UserRound}/><StatCard label="Assistant sessions" value="3,680" change="Illustrative metric" icon={MessageSquareText} tone="blue"/><StatCard label="Knowledge articles" value="42" change="Example content count" icon={Library} tone="green"/><StatCard label="Feedback score" value="4.8 / 5" change="Example score" icon={TrendingUp} tone="orange"/></div><div className="panel"><div className="panel-heading"><div><h3>Admin tools</h3><p>Connect these actions to authenticated admin APIs before production use.</p></div><Settings size={20}/></div><div className="admin-tools"><button onClick={() => navigate('Knowledge Base')}><Library/> Manage knowledge base <ChevronRight/></button><button onClick={() => navigate('Analytics')}><Activity/> View platform analytics <ChevronRight/></button><button onClick={() => navigate('Security Center')}><ShieldCheck/> Security information <ChevronRight/></button></div></div><p className="demo-note">Admin metrics are placeholders. Add authentication and role-based access before enabling real administration.</p></>
  }

  function renderPage() {
    switch (activePage) {
      case 'Overview': return <OverviewPage />
      case 'Assistant': return <AssistantPage />
      case 'My Accounts': return <AccountsPage />
      case 'Transactions': return <TransactionsPage />
      case 'Spending Insights': return <SpendingPage />
      case 'Savings Goals': return <SavingsPage />
      case 'Loan & FD Guide': return <ProductsPage />
      case 'Knowledge Base': return <KnowledgePage />
      case 'Analytics': return <AnalyticsPage />
      case 'Security Center': return <SecurityPage />
      case 'Settings': return <SettingsPage />
      case 'Admin Dashboard': return <AdminPage />
      default: return <OverviewPage />
    }
  }

  return (
    <div className={`app-shell ${darkMode ? 'dark-mode' : ''}`}>
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><span>H</span><i /></div>
          <div className="brand-copy"><strong>HIVE <span>AI</span></strong><small>SMART BANKING</small></div>
          <button className="sidebar-close icon-button" onClick={() => setSidebarOpen(false)} aria-label="Close menu"><X size={18}/></button>
        </div>
        <button className="new-chat" onClick={newConversation}><Plus size={17}/><span>New conversation</span></button>
        <div className="nav-scroll">
          {navGroups.map((group) => <div className="nav-group" key={group.label}><span className="nav-label">{group.label}</span>{group.items.map(({name,icon:Icon})=><button key={name} className={`nav-item ${activePage===name?'active':''}`} onClick={()=>navigate(name)}><Icon size={18}/><span>{name}</span>{activePage===name&&<i className="active-indicator"/>}</button>)}</div>)}
        </div>
        <div className="sidebar-footer">
          <button className={`nav-item ${activePage==='Admin Dashboard'?'active':''}`} onClick={()=>navigate('Admin Dashboard')}><Settings size={18}/><span>Admin dashboard</span></button>
          <button className="profile-button" onClick={()=>setProfileOpen(!profileOpen)}><span className="profile-avatar">H</span><span className="profile-copy"><strong>Hima Bindu</strong><small>Customer portal</small></span><ChevronDown size={16}/></button>
          {profileOpen&&<div className="profile-dropdown"><button onClick={()=>navigate('Settings')}><UserRound size={15}/> My profile</button><button onClick={()=>setProfileOpen(false)}><LogOut size={15}/> Close menu</button></div>}
        </div>
      </aside>
      {sidebarOpen&&<button className="sidebar-backdrop" onClick={()=>setSidebarOpen(false)} aria-label="Close navigation"/>}
      <main className="main-content">
        <Header />
        <div className="page-content">
          {activePage!=='Overview'&&activePage!=='Assistant'&&<div className="page-title-row"><div><span className="eyebrow">HIVE AI WORKSPACE</span><h1>{pageTitles[activePage]}</h1></div><span className="page-date"><CalendarDays size={15}/> 06 December 2026</span></div>}
          {renderPage()}
        </div>
        <footer className="app-footer"><span>© 2026 HIVE AI</span><span><ShieldCheck size={13}/> Secure experience · Demo environment</span></footer>
      </main>
    </div>
  )
}

export default App

