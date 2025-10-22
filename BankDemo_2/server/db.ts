import sqlite3 from 'sqlite3';
import { 
    MOCK_TRANSACTIONS, MOCK_ASSETS, MOCK_BUDGETS, MOCK_FINANCIAL_GOALS,
    MOCK_IMPACT_INVESTMENTS, MOCK_SUBSCRIPTIONS, MOCK_UPCOMING_BILLS, MOCK_SAVINGS_GOALS,
    MOCK_REWARD_POINTS, MOCK_REWARD_ITEMS, MOCK_CREDIT_SCORE, MOCK_CREDIT_FACTORS,
    MOCK_CRYPTO_ASSETS, MOCK_PAYMENT_OPERATIONS, MOCK_NOTIFICATIONS,
    MOCK_CORPORATE_CARDS, MOCK_CORPORATE_TRANSACTIONS, MOCK_PAYMENT_ORDERS, MOCK_INVOICES,
    MOCK_COMPLIANCE_CASES, MOCK_ANOMALIES, MOCK_COUNTERPARTIES, MOCK_PAY_RUNS, MOCK_ACCESS_LOGS,
    MOCK_FRAUD_CASES, MOCK_ML_MODELS
} from '../data'; 

const DB_PATH = './demobank.db';

let db: sqlite3.Database;

const run = (query: string, params: any[] = []) => new Promise<void>((resolve, reject) => {
    db.run(query, params, (err) => err ? reject(err) : resolve());
});
const get = (query: string, params: any[] = []) => new Promise<any>((resolve, reject) => {
    db.get(query, params, (err, row) => err ? reject(err) : resolve(row));
});
const all = (query: string, params: any[] = []) => new Promise<any[]>((resolve, reject) => {
    db.all(query, params, (err, rows) => err ? reject(err) : resolve(rows));
});

const seedTable = async (tableName: string, data: any[], insertQuery: string, getValues: (item: any) => any[]) => {
    const { count } = await get(`SELECT COUNT(*) as count FROM ${tableName}`);
    if (count === 0) {
        const stmt = db.prepare(insertQuery);
        data.forEach(item => stmt.run(getValues(item)));
        stmt.finalize();
        console.log(`Seeded ${tableName}.`);
    }
};

export const initDb = (): Promise<sqlite3.Database> => {
    return new Promise((resolve, reject) => {
        db = new sqlite3.Database(DB_PATH, async (err) => {
            if (err) {
                console.error(err.message);
                return reject(err);
            }
            console.log('Connected to the SQLite database.');
            
            try {
                // Personal Finance
                await run(`CREATE TABLE IF NOT EXISTS transactions (id TEXT PRIMARY KEY, type TEXT, category TEXT, description TEXT, amount REAL, date TEXT, carbonFootprint REAL)`);
                await seedTable('transactions', MOCK_TRANSACTIONS, 'INSERT INTO transactions VALUES (?,?,?,?,?,?,?)', (tx) => [tx.id, tx.type, tx.category, tx.description, tx.amount, tx.date, tx.carbonFootprint]);

                await run(`CREATE TABLE IF NOT EXISTS assets (name TEXT PRIMARY KEY, value REAL, color TEXT, performanceYTD REAL)`);
                await seedTable('assets', MOCK_ASSETS, 'INSERT INTO assets VALUES (?,?,?,?)', (a) => [a.name, a.value, a.color, a.performanceYTD]);

                await run(`CREATE TABLE IF NOT EXISTS budgets (id TEXT PRIMARY KEY, name TEXT, limit_val REAL, spent REAL, color TEXT)`);
                await seedTable('budgets', MOCK_BUDGETS, 'INSERT INTO budgets VALUES (?,?,?,?,?)', (b) => [b.id, b.name, b.limit, b.spent, b.color]);

                await run(`CREATE TABLE IF NOT EXISTS financial_goals (id TEXT PRIMARY KEY, name TEXT, targetAmount REAL, currentAmount REAL, targetDate TEXT, iconName TEXT)`);
                await seedTable('financial_goals', MOCK_FINANCIAL_GOALS, 'INSERT INTO financial_goals VALUES (?,?,?,?,?,?)', (g) => [g.id, g.name, g.targetAmount, g.currentAmount, g.targetDate, g.iconName]);
                
                await run(`CREATE TABLE IF NOT EXISTS impact_investments (name TEXT PRIMARY KEY, esgRating INT, description TEXT)`);
                await seedTable('impact_investments', MOCK_IMPACT_INVESTMENTS, 'INSERT INTO impact_investments VALUES (?,?,?)', (i) => [i.name, i.esgRating, i.description]);

                await run(`CREATE TABLE IF NOT EXISTS subscriptions (id TEXT PRIMARY KEY, name TEXT, amount REAL, nextPayment TEXT, iconName TEXT)`);
                await seedTable('subscriptions', MOCK_SUBSCRIPTIONS, 'INSERT INTO subscriptions VALUES (?,?,?,?,?)', (s) => [s.id, s.name, s.amount, s.nextPayment, s.iconName]);

                await run(`CREATE TABLE IF NOT EXISTS upcoming_bills (id TEXT PRIMARY KEY, name TEXT, amount REAL, dueDate TEXT)`);
                await seedTable('upcoming_bills', MOCK_UPCOMING_BILLS, 'INSERT INTO upcoming_bills VALUES (?,?,?,?)', (b) => [b.id, b.name, b.amount, b.dueDate]);

                await run(`CREATE TABLE IF NOT EXISTS savings_goals (id TEXT PRIMARY KEY, name TEXT, target REAL, saved REAL, iconName TEXT)`);
                await seedTable('savings_goals', MOCK_SAVINGS_GOALS, 'INSERT INTO savings_goals VALUES (?,?,?,?,?)', (g) => [g.id, g.name, g.target, g.saved, g.iconName]);

                await run(`CREATE TABLE IF NOT EXISTS credit_score (score INTEGER, change INTEGER, rating TEXT)`);
                await seedTable('credit_score', [MOCK_CREDIT_SCORE], 'INSERT INTO credit_score VALUES (?,?,?)', (cs) => [cs.score, cs.change, cs.rating]);

                await run(`CREATE TABLE IF NOT EXISTS credit_factors (name TEXT, status TEXT, description TEXT)`);
                await seedTable('credit_factors', MOCK_CREDIT_FACTORS, 'INSERT INTO credit_factors VALUES (?,?,?)', (cf) => [cf.name, cf.status, cf.description]);

                await run(`CREATE TABLE IF NOT EXISTS crypto_assets (ticker TEXT PRIMARY KEY, name TEXT, value REAL, amount REAL, color TEXT)`);
                await seedTable('crypto_assets', MOCK_CRYPTO_ASSETS, 'INSERT INTO crypto_assets VALUES (?,?,?,?,?)', (c) => [c.ticker, c.name, c.value, c.amount, c.color]);

                await run(`CREATE TABLE IF NOT EXISTS payment_operations (id TEXT PRIMARY KEY, description TEXT, amount REAL, status TEXT, type TEXT, date TEXT)`);
                await seedTable('payment_operations', MOCK_PAYMENT_OPERATIONS, 'INSERT INTO payment_operations VALUES (?,?,?,?,?,?)', (p) => [p.id, p.description, p.amount, p.status, p.type, p.date]);

                // Gamification & System
                await run(`CREATE TABLE IF NOT EXISTS reward_points (balance INTEGER, lastEarned INTEGER, lastRedeemed INTEGER, currency TEXT)`);
                await seedTable('reward_points', [MOCK_REWARD_POINTS], 'INSERT INTO reward_points VALUES (?,?,?,?)', (rp) => [rp.balance, rp.lastEarned, rp.lastRedeemed, rp.currency]);
                
                await run(`CREATE TABLE IF NOT EXISTS reward_items (id TEXT PRIMARY KEY, name TEXT, cost INTEGER, type TEXT, description TEXT, iconName TEXT)`);
                await seedTable('reward_items', MOCK_REWARD_ITEMS, 'INSERT INTO reward_items VALUES (?,?,?,?,?,?)', (ri) => [ri.id, ri.name, ri.cost, ri.type, ri.description, ri.iconName]);

                await run(`CREATE TABLE IF NOT EXISTS notifications (id TEXT PRIMARY KEY, message TEXT, timestamp TEXT, read BOOLEAN, view TEXT)`);
                await seedTable('notifications', MOCK_NOTIFICATIONS, 'INSERT INTO notifications VALUES (?,?,?,?,?)', (n) => [n.id, n.message, n.timestamp, n.read, n.view]);
                
                // Corporate Finance
                await run(`CREATE TABLE IF NOT EXISTS corporate_cards (id TEXT PRIMARY KEY, holderName TEXT, cardNumberMask TEXT, status TEXT, frozen BOOLEAN, balance REAL, "limit" REAL, controls TEXT, transactions TEXT)`);
                await seedTable('corporate_cards', MOCK_CORPORATE_CARDS, 'INSERT INTO corporate_cards VALUES (?,?,?,?,?,?,?,?,?)', (c) => [c.id, c.holderName, c.cardNumberMask, c.status, c.frozen, c.balance, c.limit, JSON.stringify(c.controls), JSON.stringify(c.transactions)]);
                
                await run(`CREATE TABLE IF NOT EXISTS corporate_transactions (id TEXT PRIMARY KEY, cardId TEXT, holderName TEXT, merchant TEXT, amount REAL, status TEXT, timestamp TEXT)`);
                await seedTable('corporate_transactions', MOCK_CORPORATE_TRANSACTIONS, 'INSERT INTO corporate_transactions VALUES (?,?,?,?,?,?,?)', (t) => [t.id, t.cardId, t.holderName, t.merchant, t.amount, t.status, t.timestamp]);

                await run(`CREATE TABLE IF NOT EXISTS payment_orders (id TEXT PRIMARY KEY, counterpartyName TEXT, amount REAL, currency TEXT, direction TEXT, status TEXT, date TEXT, type TEXT)`);
                await seedTable('payment_orders', MOCK_PAYMENT_ORDERS, 'INSERT INTO payment_orders VALUES (?,?,?,?,?,?,?,?)', (p) => [p.id, p.counterpartyName, p.amount, p.currency, p.direction, p.status, p.date, p.type]);

                await run(`CREATE TABLE IF NOT EXISTS invoices (id TEXT PRIMARY KEY, invoiceNumber TEXT, counterpartyName TEXT, dueDate TEXT, amount REAL, status TEXT)`);
                await seedTable('invoices', MOCK_INVOICES, 'INSERT INTO invoices VALUES (?,?,?,?,?,?)', (i) => [i.id, i.invoiceNumber, i.counterpartyName, i.dueDate, i.amount, i.status]);
                
                await run(`CREATE TABLE IF NOT EXISTS compliance_cases (id TEXT PRIMARY KEY, reason TEXT, entityType TEXT, entityId TEXT, status TEXT, openedDate TEXT)`);
                await seedTable('compliance_cases', MOCK_COMPLIANCE_CASES, 'INSERT INTO compliance_cases VALUES (?,?,?,?,?,?)', (c) => [c.id, c.reason, c.entityType, c.entityId, c.status, c.openedDate]);

                await run(`CREATE TABLE IF NOT EXISTS financial_anomalies (id TEXT PRIMARY KEY, description TEXT, details TEXT, severity TEXT, status TEXT, entityType TEXT, entityId TEXT, entityDescription TEXT, timestamp TEXT, riskScore INTEGER)`);
                await seedTable('financial_anomalies', MOCK_ANOMALIES, 'INSERT INTO financial_anomalies VALUES (?,?,?,?,?,?,?,?,?,?)', (a) => [a.id, a.description, a.details, a.severity, a.status, a.entityType, a.entityId, a.entityDescription, a.timestamp, a.riskScore]);

                await run(`CREATE TABLE IF NOT EXISTS counterparties (id TEXT PRIMARY KEY, name TEXT, email TEXT, status TEXT, createdDate TEXT)`);
                await seedTable('counterparties', MOCK_COUNTERPARTIES, 'INSERT INTO counterparties VALUES (?,?,?,?,?)', (c) => [c.id, c.name, c.email, c.status, c.createdDate]);

                await run(`CREATE TABLE IF NOT EXISTS pay_runs (id TEXT PRIMARY KEY, periodStart TEXT, periodEnd TEXT, payDate TEXT, totalAmount REAL, employeeCount INTEGER, status TEXT)`);
                await seedTable('pay_runs', MOCK_PAY_RUNS, 'INSERT INTO pay_runs VALUES (?,?,?,?,?,?,?)', (p) => [p.id, p.periodStart, p.periodEnd, p.payDate, p.totalAmount, p.employeeCount, p.status]);

                // Mega Dashboard
                await run(`CREATE TABLE IF NOT EXISTS access_logs (id TEXT PRIMARY KEY, user TEXT, ip TEXT, location TEXT, timestamp TEXT, status TEXT, riskLevel TEXT)`);
                await seedTable('access_logs', MOCK_ACCESS_LOGS, 'INSERT INTO access_logs VALUES (?,?,?,?,?,?,?)', (l) => [l.id, l.user, l.ip, l.location, l.timestamp, l.status, l.riskLevel]);

                await run(`CREATE TABLE IF NOT EXISTS fraud_cases (id TEXT PRIMARY KEY, description TEXT, amount REAL, timestamp TEXT, riskScore INTEGER, status TEXT)`);
                await seedTable('fraud_cases', MOCK_FRAUD_CASES, 'INSERT INTO fraud_cases VALUES (?,?,?,?,?,?)', (c) => [c.id, c.description, c.amount, c.timestamp, c.riskScore, c.status]);

                await run(`CREATE TABLE IF NOT EXISTS ml_models (id TEXT PRIMARY KEY, name TEXT, version INTEGER, accuracy REAL, status TEXT, lastTrained TEXT, performanceHistory TEXT)`);
                await seedTable('ml_models', MOCK_ML_MODELS, 'INSERT INTO ml_models VALUES (?,?,?,?,?,?,?)', (m) => [m.id, m.name, m.version, m.accuracy, m.status, m.lastTrained, JSON.stringify(m.performanceHistory)]);

                // Mock data for tables that are still mocked in the API
                await run(`CREATE TABLE IF NOT EXISTS gamification (score INTEGER, level INTEGER, levelName TEXT, progress INTEGER, credits INTEGER)`);
                await run(`CREATE TABLE IF NOT EXISTS ai_insights (id TEXT PRIMARY KEY, title TEXT, description TEXT, urgency TEXT, chartData TEXT)`);
                await run(`CREATE TABLE IF NOT EXISTS linked_accounts (id TEXT PRIMARY KEY, name TEXT, mask TEXT)`);

                resolve(db);
            } catch (e) {
                reject(e);
            }
        });
    });
};

export const getDb = () => {
    if (!db) {
        throw new Error("Database not initialized. Call initDb first.");
    }
    return db;
};