export type Transaction = {
  id: string;
  type: 'income' | 'expense' | 'transfer' | 'scheduled_expense';
  category: string;
  description: string;
  amount: number;
  date: string; // ISO date string
  carbonFootprint?: number;
  isScheduled?: boolean;
  scheduledRule?: any; // Replace 'any' with a proper ScheduledPaymentRule if defined
}

export interface RemitraxRecipientProfile {
  id: string;
  name: string;
  avatarUrl?: string;
  tag: string; // Unique identifier like a cashtag or quantumtag
}

export interface AugmentedTransaction extends Transaction {
    merchantId?: string;
    location?: { lat: number; lon: number; name?: string; geohash?: string; timezone?: string };
    sentiment?: 'positive' | 'neutral' | 'negative' | 'mixed';
    attachments?: { type: 'receipt' | 'invoice' | 'note' | 'media' | 'contract'; url: string; preview?: string; sizeKB?: number; uploadedBy?: string; uploadDate?: string }[];
    notes?: string;
    isRecurring?: boolean;
    recurringPaymentId?: string;
    recurrencePattern?: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'custom';
    splitParticipants?: { userId: string; amount: number; status: 'pending' | 'completed' | 'declined'; sharePercentage?: number }[];
    flaggedForReview?: boolean; // e.g., by anomaly detection
    ethicalScore?: { environment: number; labor: number; community: number; governance: number; overall: number; breakdown?: { [key: string]: number } };
    aiRecommendation?: string; // e.g., "Consider switching to 'EcoBank' for better rates."
    spendingImpactMetric?: {
        netWorthChange: number;
        budgetCategoryAllocation?: { category: string; spent: number; budget: number; remaining: number; percentage: number };
        financialGoalProgress?: { goalId: string; progressDelta: number; newProgressPercentage: number };
        cashFlowImpact?: number;
        liquidityEffect?: 'high' | 'medium' | 'low';
    };
    loyaltyPointsEarned?: { program: string; points: number; multiplier?: number; status?: 'pending' | 'credited' }[];
    taxImplications?: { isDeductible: boolean; taxCategory?: string; estimatedSaving?: number; requiredDocumentation?: string[] };
    blockchainRef?: string; // For future proofing with distributed ledgers
    quantumSecurityStatus?: 'encrypted' | 'quantum-encrypted' | 'legacy-encrypted' | 'unencrypted' | 'breached';
    dataAuditTrail?: { timestamp: string; action: string; userId: string; details?: string; ipAddress?: string }[];
    regulatoryCompliance?: { status: 'compliant' | 'non-compliant' | 'pending-review'; regulation?: string; details?: string; severity?: 'low' | 'medium' | 'high' };
    realtimeMarketImpact?: { asset: string; priceChange: number; holdingChange?: number; portfolioValueChange?: number }[];
    hapticFeedbackPattern?: string;
    neuroSensoryEnhancement?: { visualEffect: string; auditoryCue: string; intensity?: number };
    semanticTags?: string[];
    linkedAssets?: { assetId: string; type: string; impact: 'positive' | 'negative' | 'neutral'; valueChange?: number }[];
    carbonOffsetPurchase?: { amount: number; project: string; status: 'pending' | 'completed' | 'failed'; certificateUrl?: string; offsetDate?: string };
    localizedCurrency?: { currencyCode: string; amount: number; exchangeRate: number; baseCurrencyAmount?: number };
    voiceCommandLog?: { command: string; timestamp: string; recognizedIntent?: string; confidence?: number }[];
    userFeedback?: { rating: number; comment: string; timestamp: string; sentiment?: 'positive' | 'negative' };
    contextualMetadata?: { device: string; ipAddress: string; browser: string; appVersion: string; biometricAuthUsed?: boolean };
    anomalyType?: 'high_spending' | 'unusual_location' | 'new_merchant' | 'fraud_risk' | 'duplicate_transaction' | 'unusual_time';
    predictedFutureImpact?: { carbon: number; savings: number; budgetStrain: number; financialRiskScore: number };
    merchantRatingByUser?: number;
    categorizationConfidence?: number;
    financialHealthScoreDelta?: number;
    gamificationPointsAwarded?: number;
    blockchainTransactionId?: string;
    linkedSmartContract?: { contractId: string; functionCalled: string; status: 'executed' | 'pending' | 'failed' }[];
    privacyEnhancementLevel?: 'default' | 'anonymized' | 'private_compute';
    regulatoryFlagReason?: string;
    geospatialContext?: { weather?: string; localEvent?: string };
    supplyChainTraceability?: { productId: string; supplierInfo: string; ethicalCertifications: string[] }[];
    digitalAssetFingerprint?: string;
    quantumResistanceProof?: string;
    biometricApprovalStatus?: 'approved' | 'pending' | 'rejected';
    crossDimensionalAnalyticsTag?: string;
}

export interface Asset {
  id?: string;
  name: string;
  value: number;
  color?: string;
  esgRating?: number;
  description?: string;
  performanceYTD?: number;
  type?: 'cash' | 'investment' | 'real_estate' | 'vehicle' | 'other';
  acquisitionDate?: string;
  originalCost?: number;
  interestRate?: number;
  growthRateAnnual?: number;
  category?: string;
  lastUpdated?: string;
  costBasis?: number;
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
    linkedGoalId?: string;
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
  nextPayment?: string;
  iconName: string;
  frequency?: 'monthly' | 'annually' | 'weekly';
  nextRenewalDate: string;
  category: string;
  isActive: boolean;
  notes?: string;
  provider?: string;
  billingMethod?: string;
  remindersEnabled: boolean;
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
}

export interface CorporateTransaction {
    id: string;
    cardId: string;
    holderName: string;
    merchant: string;
    description: string;
    amount: number;
    status: 'Pending' | 'Approved';
    timestamp: string;
    date: string;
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
    Dashboard = 'dashboard',
    Transactions = 'transactions',
    SendMoney = 'send-money',
    Budgets = 'budgets',
    Investments = 'investments',
    SASPlatforms = 'the-vision',
    AIAdvisor = 'ai-advisor',
    QuantumWeaver = 'quantum-weaver',
    AIAdStudio = 'ai-ad-studio',
    AIImageStudio = 'ai-image-studio',
    Crypto = 'crypto',
    Goals = 'goals',
    Marketplace = 'marketplace',
    Security = 'security',
    Personalization = 'personalization',
    CardCustomization = 'card-customization',
    OpenBanking = 'open-banking',
    CorporateDashboard = 'corporate-dashboard',
    APIIntegration = 'api-integration',
    Rewards = 'rewards',
    CreditHealth = 'credit-health',
    Settings = 'settings',
    // New Corporate Views
    PaymentOrders = 'payment-orders',
    Counterparties = 'counterparties',
    Invoices = 'invoices',
    Compliance = 'compliance',
    Anomalies = 'anomalies',
    Leaderboard = 'leaderboard',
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
    iconName?: string;
    plan?: AIGoalPlan | null;
    priority?: 'high' | 'medium' | 'low';
    status?: 'on-track' | 'at-risk' | 'achieved' | 'missed' | 'on_track' | 'behind' | 'paused';
    contributionAmount?: number;
    progress?: number;
    type?: 'savings' | 'investment' | 'debt_repayment' | 'debt_reduction' | 'emergency_fund';
    autoContribute?: number;
    alertsEnabled?: boolean;
    contributions?: { date: string; amount: number; transactionId?: string; }[];
    category?: string;
    isAchieved?: boolean;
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
export interface Counterparty {
    id: string;
    name: string;
    email: string;
    status: 'Verified' | 'Pending';
    createdDate: string;
}

export type PaymentOrderStatus = 'needs_approval' | 'approved' | 'processing' | 'completed' | 'denied' | 'returned' | 'paid' | 'pending';

export interface PaymentOrder {
    id: string;
    counterpartyName: string;
    amount: number;
    currency: 'USD';
    direction: 'credit' | 'debit';
    status: PaymentOrderStatus;
    date: string;
    type: 'ACH' | 'Wire' | 'RTP';
    requestDate?: string;
    approvalDate?: string;
    paymentMethod?: string;
    paymentDate?: string;
    dueDate?: string;
}

export type InvoiceStatus = 'unpaid' | 'paid' | 'overdue' | 'voided' | 'pending';

export interface Invoice {
    id: string;
    invoiceNumber: string;
    counterpartyName: string;
    dueDate: string;
    amount: number;
    status: InvoiceStatus;
    paymentDate?: string;
    issueDate?: string;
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
    openDate?: string;
    closeDate?: string;
    potentialFine?: number;
    priority?: 'high' | 'medium' | 'low';
    relatedEntity?: string;
    severity?: 'high' | 'medium' | 'low';
    description: string;
    type: string;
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

export interface Liability {
    id: string;
    name: string;
    type: 'loan' | 'credit_card' | 'mortgage' | 'other';
    currentBalance: number;
    originalAmount?: number;
    interestRate: number;
    minimumPayment: number;
    dueDate: string;
    currency?: string;
    category?: string;
}

export interface InvestmentAccount {
    id: string;
    name: string;
    broker: string;
    type: 'stocks' | 'bonds' | 'mutual_funds' | 'etfs' | 'retirement';
    holdings: InvestmentHolding[];
    totalValue: number;
    currency?: string;
}

export interface InvestmentHolding {
    symbol: string;
    name: string;
    quantity: number;
    averageCost: number;
    currentPrice: number;
    marketValue: number;
    gainLossAbsolute: number;
    gainLossPercentage: number;
    assetClass?: string;
    sector?: string;
}

export interface CryptoWallet {
    id: string;
    name: string;
    platform: string;
    assets: CryptoAsset[];
    totalValue: number;
    currency?: string;
}

export interface MarketData {
    sentimentScore: number;
    topGainers: { symbol: string; percentage: number }[];
    topLosers: { symbol: string; percentage: number }[];
    economicIndicators: { name: string; value: number; trend: number }[];
}

export interface UserPreferences {
    displayCurrency: string;
    theme: 'dark' | 'light';
    dateFormat: string;
    enableNotifications: boolean;
    riskTolerance: 'low' | 'medium' | 'high';
    investmentHorizon: 'short' | 'medium' | 'long';
}

export interface RecurringBudgetSettings {
    frequency: 'monthly' | 'weekly' | 'annually';
    startDate: string;
    endDate?: string;
    adjustAmountAutomatically?: boolean;
}

// FIX: Add Plaid Link types that were missing.
export interface PlaidLinkError {
  error_code: string;
  error_message: string;
  error_type: string;
}

export interface PlaidLinkExitMetadata {
  link_session_id: string;
  request_id: string;
  status: string | null;
}

export interface PlaidLinkSuccessMetadata {
  institution: {
    name: string;
    institution_id: string;
  } | null;
  accounts: Array<{
    id: string;
    name: string;
    mask: string | null;
    type: string;
    subtype: string;
  }>;
  link_session_id: string;
  public_token: string;
}