

export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  category: string;
  description: string;
  amount: number;
  date: string;
  carbonFootprint?: number;
}

export interface Asset {
  name: string;
  value: number;
  color: string;
  esgRating?: number;
  description?: string;
  performanceYTD?: number;
}

export interface AIInsight {
  id: string;
  title: string;
  description: string;
  urgency: 'low' | 'medium' | 'high';
  chartData?: { name: string; value: number }[];
}

export interface BudgetCategory {
    id: string;
    name: string;
    limit: number;
    spent: number;
    color: string;
}

export interface GamificationState {
    score: number;
    level: number;
    levelName: string;
    progress: number;
    credits: number;
}

export interface AIPlanStep {
    title: string;
    description: string;
    timeline: string;
}

export interface AIPlan {
    title: string;
    summary: string;
    steps: AIPlanStep[];
}

export type IllusionType = 'none' | 'aurora';

export interface LinkedAccount {
  id: string;
  name: string;
  mask: string;
}

export interface AIQuestion {
    id:string;
    question: string;
    category: string;
}

export enum WeaverStage {
    Pitch = 'pitch',
    Analysis = 'analysis',
    Test = 'test',
    FinalReview = 'final_review',
    Approved = 'approved',
    Error = 'error',
}

export interface QuantumWeaverState {
    stage: WeaverStage;
    businessPlan: string;
    feedback: string;
    questions: AIQuestion[];
    loanAmount: number;
    coachingPlan: AIPlan | null;
    error: string | null;
}

export interface Subscription {
  id: string;
  name: string;
  amount: number;
  nextPayment: string;
  iconName: string;
}

export interface CreditScore {
  score: number;
  change: number;
  rating: 'Excellent' | 'Good' | 'Fair' | 'Poor';
}

export interface UpcomingBill {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
}

export interface SavingsGoal {
  id:string;
  name: string;
  target: number;
  saved: number;
  iconName: string;
}

export interface MarketMover {
    ticker: string;
    name: string;
    change: number;
    price: number;
}

export interface MarketplaceProduct {
  id: string;
  name: string;
  price: number;
  category: string;
  imageUrl: string;
  aiJustification: string;
}

export interface DetectedSubscription {
  name: string;
  estimatedAmount: number;
  lastCharged: string;
}

export interface CryptoAsset {
  ticker: string;
  name: string;
  value: number;
  amount: number;
  color: string;
}

export interface NFTAsset {
  id: string;
  name: string;
  imageUrl: string;
  contractAddress: string;
  description?: string;
  sourcePostId?: string;
}

export interface VirtualCard {
  cardNumber: string;
  cvv: string;
  expiry: string;
  holderName: string;
}

export type PaymentOperationStatus = 'Initiated' | 'Processing' | 'Completed' | 'Failed';

export interface PaymentOperation {
  id: string;
  description: string;
  amount: number;
  status: PaymentOperationStatus;
  type: 'ACH' | 'Wire' | 'Crypto';
  date: string;
}

export interface CorporateCardControls {
    atm: boolean;
    contactless: boolean;
    online: boolean;
    monthlyLimit: number;
}

export interface CorporateCard {
    id: string;
    holderName: string;
    cardNumberMask: string;
    status: 'Active' | 'Suspended' | 'Lost';
    frozen: boolean;
    controls: CorporateCardControls;
    biometricLockEnabled?: boolean;
}

export interface CorporateTransaction {
    id: string;
    cardId: string;
    holderName: string;
    merchant: string;
    amount: number;
    status: 'Pending' | 'Approved';
    timestamp: string;
}

export interface RewardPoints {
    balance: number;
    lastEarned: number;
    lastRedeemed: number;
    currency: string;
}

export interface Notification {
    id: string;
    message: string;
    timestamp: string;
    read: boolean;
    view?: View;
}


export enum View {
    EcosystemHub = 'ecosystem-hub',
    Transactions = 'transactions',
    SendMoney = 'send-money',
    Budgets = 'budgets',
    Investments = 'investments',
    SASPlatforms = 'the-vision',
    AIAdvisor = 'ai-advisor',
    QuantumWeaver = 'quantum-weaver',
    GenesisEngine = 'genesis-engine',
    AIAdStudio = 'ai-ad-studio',
    Crypto = 'crypto',
    Goals = 'goals',
    Marketplace = 'marketplace',
    Security = 'security',
    Personalization = 'personalization',
    CardCustomization = 'card-customization',
    OpenBanking = 'open-banking',
    CorporateDashboard = 'corporate-dashboard',
    APIIntegration = 'api-integration',
    APIConsole = 'api-console',
    Rewards = 'rewards',
    CreditHealth = 'credit-health',
    Settings = 'settings',
    // New Corporate Views
    PaymentOrders = 'payment-orders',
    Counterparties = 'counterparties',
    Invoices = 'invoices',
    Compliance = 'compliance',
    Anomalies = 'anomalies',
    // New God-Mode Views
    ControlCenter = 'control-center',
    AIAgentNetwork = 'ai-agent-network',
    SimulationEngine = 'simulation-engine',
}

export interface AIGoalPlanStep {
    title: string;
    description: string;
    category: 'Savings' | 'Budgeting' | 'Investing' | 'Income';
}

export interface AIGoalPlan {
    feasibilitySummary: string;
    monthlyContribution: number;
    steps: AIGoalPlanStep[];
}

export interface FinancialGoal {
    id: string;
    name: string;
    targetAmount: number;
    targetDate: string;
    currentAmount: number;
    iconName: string;
    plan: AIGoalPlan | null;
}

export interface RewardItem {
    id: string;
    name: string;
    cost: number; // in reward points
    type: 'cashback' | 'giftcard' | 'impact';
    description: string;
    iconName: string; // for an icon
}

export type APIProvider = 'Plaid' | 'Stripe' | 'Marqeta' | 'Modern Treasury' | 'Google Gemini';

export interface APIStatus {
    provider: APIProvider;
    status: 'Operational' | 'Degraded Performance' | 'Partial Outage' | 'Major Outage';
    responseTime: number; // in ms
}

export interface CreditFactor {
    name: 'Payment History' | 'Credit Utilization' | 'Credit Age' | 'New Credit' | 'Credit Mix';
    status: 'Excellent' | 'Good' | 'Fair' | 'Poor';
    description: string;
}

// Types for Corporate Financial Operations
export interface ExternalAccount {
  id: string;
  bankName: string;
  mask: string;
  balance: number;
  type: 'checking' | 'savings';
}

export interface VirtualAccount {
    id: string;
    accountName: string;
    balance: number;
    routingNumber: string;
    accountNumber: string;
}

export interface Counterparty {
    id: string;
    name: string;
    type: 'individual' | 'business';
    riskLevel: 'Low' | 'Medium' | 'High';
    createdDate: string;
    businessId?: string; // Link to one of our internal businesses
    accounts: ExternalAccount[];
    virtualAccounts?: VirtualAccount[];
}

export type PaymentOrderStatus = 'needs_approval' | 'approved' | 'processing' | 'completed' | 'denied' | 'returned';

export interface PaymentOrder {
    id: string;
    counterpartyId: string;
    counterpartyName: string;
    accountId: string; // can be external or virtual
    amount: number;
    currency: 'USD';
    direction: 'credit' | 'debit';
    status: PaymentOrderStatus;
    date: string;
    type: 'ACH' | 'Wire' | 'RTP';
}

export type InvoiceStatus = 'unpaid' | 'paid' | 'overdue' | 'voided';

export interface Invoice {
    id: string;
    invoiceNumber: string;
    counterpartyName: string;
    dueDate: string;
    amount: number;
    status: InvoiceStatus;
}

export interface ComplianceRule {
    id: string;
    name: string;
    description: string;
    action: 'flag_for_review' | 'block';
    active: boolean;
}

export interface ComplianceCase {
    id: string;
    reason: string;
    entityType: 'PaymentOrder' | 'Counterparty';
    entityId: string;
    status: 'open' | 'closed';
    openedDate: string;
}

// Types for AI-Powered Anomaly Detection
export type AnomalySeverity = 'Low' | 'Medium' | 'High' | 'Critical';
export type AnomalyStatus = 'New' | 'Under Review' | 'Dismissed' | 'Resolved';
export type AnomalyEntityType = 'PaymentOrder' | 'Transaction' | 'Counterparty' | 'CorporateCard';

export interface FinancialAnomaly {
    id: string;
    description: string;
    details: string; // AI-generated explanation of why it's an anomaly
    severity: AnomalySeverity;
    status: AnomalyStatus;
    entityType: AnomalyEntityType;
    entityId: string;
    entityDescription: string; // e.g., "Payment to Cloud Services Inc."
    timestamp: string;
    riskScore: number; // 0-100
}

// Types for Multi-Entity Simulation
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Manager' | 'Employee' | 'Founder' | 'Investor' | 'CEO';
  businessId: string;
  profilePictureUrl: string;
  bio: string;
  followers: number;
  following: number;
  netWorth: number;
}

export interface Business {
  id: string;
  name: string;
  ceoId: string;
  industry: string;
  valuation: number;
  cashBalance: number;
  hqLocation: string;
  businessPlan: string;
}

export interface MeetingSummary {
  id: string;
  title: string;
  attendees: string[];
  businessName: string;
  summary: string;
  decisions: string[];
  actionItems: string[];
  timestamp: string;
}

// Types for Social Ecosystem
export interface Comment {
    id: string;
    userId: string;
    userName: string;
    userProfilePic: string;
    text: string;
    timestamp: string;
}

export interface PostContent {
    text?: string;
    imageUrl?: string;
    fileUrl?: string; // For PDFs, etc.
    poll?: {
        question: string;
        options: { text: string, votes: number }[];
    }
}

export interface Post {
    id: string;
    userId: string;
    userName: string;
    userProfilePic: string;
    timestamp: string;
    content: PostContent;
    likes: number;
    likedByUser?: boolean;
    comments: Comment[];
    nftId?: string;
}

// Types for Community Lending
export interface LendingPoolStats {
  totalCapital: number;
  interestRate: number; // Annualized percentage
  activeLoans: number;
  defaultRate: number; // Percentage
  totalInterestEarned: number;
}

export interface CommunityLoan {
  id: string;
  lenderId: string; // 'pool' or a specific userId
  borrowerId: string;
  amount: number;
  interestRate: number;
  status: 'active' | 'repaid' | 'defaulted';
  requestDate: string;
  repaymentDate?: string;
}

// NEW TYPES FOR ACTIVATED CORPORATE SUITE

export interface AppIntegration {
    id: string;
    name: string;
    logo: React.FC<{className?: string}>;
    status: 'connected' | 'issue' | 'disconnected';
}

export interface BiometricData {
    id: string;
    type: 'Fingerprint' | 'Face';
    publicKey: string;
    enrolledDate: string;
}

export interface ToastNotification {
    id: number;
    message: string;
    type: 'success' | 'error';
}

// NEW TYPES FOR CONTROL CENTER & AI NETWORK

export interface LoginAttempt {
    id: string;
    userId: string;
    userName: string;
    timestamp: string;
    ipAddress: string;
    success: boolean;
}

export interface AIAgent {
    id: string;
    name: string;
    status: 'online' | 'offline' | 'error';
    specialization: 'Risk' | 'Compliance' | 'FX' | 'Ledgering' | 'Liquidity';
    traffic: number; // simulated requests per second
}

export interface SynapticVault {
    id: string;
    ownerIds: string[];
    ownerNames: string[];
    status: 'pending' | 'active' | 'locked';
    masterPrivateKeyFragment: string; // This would be a hash in reality
    generatedPublicKey?: string;
    creationDate: string;
}

// Marqeta API Simulation Types
export interface MarqetaUser {
    token: string;
    first_name: string;
    last_name: string;
    email: string;
    active: boolean;
    created_time: string;
    last_modified_time: string;
}

export interface MarqetaCardProduct {
    token: string;
    name: string;
    active: boolean;
    start_date: string;
}

export interface MarqetaCard {
    token: string;
    user_token: string;
    card_product_token: string;
    last_four: string;
    pan: string;
    expiration: string; // MMYY
    state: 'ACTIVE' | 'SUSPENDED';
    created_time: string;
}

export interface MarqetaTransaction {
    token: string;
    state: 'PENDING' | 'CLEARED' | 'DECLINED';
    amount: number;
    card_token: string;
    user_token: string;
    merchant: {
        name: string;
        category_code: string;
    };
    created_time: string;
}

// NEW TYPES FOR SIMULATION ENGINE
export interface EcosystemKPIs {
    currentDate: string;
    totalEcosystemValue: number;
    totalTransactions: number;
    communityPoolCapital: number;
    activeUsers: number;
}

export interface SimulationEvent {
    id: string;
    timestamp: string;
    description: string;
    category: 'Market' | 'User' | 'System' | 'Social';
}