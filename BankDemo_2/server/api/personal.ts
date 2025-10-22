import { Router } from 'express';
import { Database } from 'sqlite3';
import { GamificationState, AIInsight, LinkedAccount } from '../../../types';


export default (db: Database) => {
    const router = Router();

    // Combined endpoint for initial data load
    router.get('/data', async (req, res) => {
        try {
            const dataPromises: { [key: string]: Promise<any> } = {
                transactions: new Promise((resolve, reject) => db.all("SELECT * FROM transactions ORDER BY date DESC", (err, rows) => err ? reject(err) : resolve(rows))),
                assets: new Promise((resolve, reject) => db.all("SELECT * FROM assets", (err, rows) => err ? reject(err) : resolve(rows))),
                budgets: new Promise((resolve, reject) => db.all("SELECT * FROM budgets", (err, rows) => err ? reject(err) : resolve(rows))),
                financialGoals: new Promise((resolve, reject) => db.all("SELECT * FROM financial_goals", (err, rows) => err ? reject(err) : resolve(rows))),
                impactInvestments: new Promise((resolve, reject) => db.all("SELECT * FROM impact_investments", (err, rows) => err ? reject(err) : resolve(rows))),
                subscriptions: new Promise((resolve, reject) => db.all("SELECT * FROM subscriptions", (err, rows) => err ? reject(err) : resolve(rows))),
                upcomingBills: new Promise((resolve, reject) => db.all("SELECT * FROM upcoming_bills", (err, rows) => err ? reject(err) : resolve(rows))),
                savingsGoals: new Promise((resolve, reject) => db.all("SELECT * FROM savings_goals", (err, rows) => err ? reject(err) : resolve(rows))),
                rewardPoints: new Promise((resolve, reject) => db.get("SELECT * FROM reward_points", (err, row) => err ? reject(err) : resolve(row))),
                rewardItems: new Promise((resolve, reject) => db.all("SELECT * FROM reward_items", (err, rows) => err ? reject(err) : resolve(rows))),
                creditScore: new Promise((resolve, reject) => db.get("SELECT * FROM credit_score", (err, row) => err ? reject(err) : resolve(row))),
                creditFactors: new Promise((resolve, reject) => db.all("SELECT * FROM credit_factors", (err, rows) => err ? reject(err) : resolve(rows))),
                cryptoAssets: new Promise((resolve, reject) => db.all("SELECT * FROM crypto_assets", (err, rows) => err ? reject(err) : resolve(rows))),
                paymentOperations: new Promise((resolve, reject) => db.all("SELECT * FROM payment_operations", (err, rows) => err ? reject(err) : resolve(rows))),
                notifications: new Promise((resolve, reject) => db.all("SELECT * FROM notifications", (err, rows) => err ? reject(err) : resolve(rows))),
                gamification: new Promise((resolve, reject) => db.get("SELECT * FROM gamification", (err, row) => err ? reject(err) : resolve(row))),
                aiInsights: new Promise((resolve, reject) => db.all("SELECT * FROM ai_insights", (err, rows) => err ? reject(err) : resolve(rows))),
                linkedAccounts: new Promise((resolve, reject) => db.all("SELECT * FROM linked_accounts", (err, rows) => err ? reject(err) : resolve(rows))),
            };

            const data: { [key: string]: any } = {};
            for (const [key, promise] of Object.entries(dataPromises)) {
                data[key] = await promise;
            }
            
            res.json(data);

        } catch (err: any) {
            res.status(500).json({ error: err.message });
        }
    });

    router.get('/transactions', (req, res) => {
        db.all("SELECT * FROM transactions ORDER BY date DESC", (err, rows) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json(rows);
        });
    });

    router.post('/transactions', (req, res) => {
        const { type, category, description, amount, date, carbonFootprint } = req.body;
        const id = `txn_${Date.now()}`;
        
        db.run(
            `INSERT INTO transactions (id, type, category, description, amount, date, carbonFootprint) VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [id, type, category, description, amount, date, carbonFootprint],
            function(err) {
                if (err) {
                    res.status(500).json({ error: err.message });
                    return;
                }
                res.status(201).json({ id });
            }
        );
    });

    return router;
};