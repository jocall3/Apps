import { Router } from 'express';
import { Database } from 'sqlite3';

export default (db: Database) => {
    const router = Router();

    // Now serves data from the database
    router.get('/corporate/dashboard', async (req, res) => {
        try {
            const dataPromises = {
                corporateCards: new Promise((resolve, reject) => db.all("SELECT * FROM corporate_cards", (err, rows) => err ? reject(err) : resolve(rows))),
                corporateTransactions: new Promise((resolve, reject) => db.all("SELECT * FROM corporate_transactions ORDER BY timestamp DESC", (err, rows) => err ? reject(err) : resolve(rows))),
                paymentOrders: new Promise((resolve, reject) => db.all("SELECT * FROM payment_orders ORDER BY date DESC", (err, rows) => err ? reject(err) : resolve(rows))),
                invoices: new Promise((resolve, reject) => db.all("SELECT * FROM invoices ORDER BY dueDate DESC", (err, rows) => err ? reject(err) : resolve(rows))),
                complianceCases: new Promise((resolve, reject) => db.all("SELECT * FROM compliance_cases ORDER BY openedDate DESC", (err, rows) => err ? reject(err) : resolve(rows))),
                financialAnomalies: new Promise((resolve, reject) => db.all("SELECT * FROM financial_anomalies ORDER BY timestamp DESC", (err, rows) => err ? reject(err) : resolve(rows))),
                counterparties: new Promise((resolve, reject) => db.all("SELECT * FROM counterparties", (err, rows) => err ? reject(err) : resolve(rows))),
            };

            const data: { [key: string]: any } = {};
            for (const [key, promise] of Object.entries(dataPromises)) {
                if (key === 'corporateCards') {
                     const rows: any[] = await promise;
                     const parsedRows = rows.map(row => {
                        // The 'controls' and 'transactions' columns are stored as JSON strings in the DB.
                        // We parse them safely, providing default values in case of null/malformed data.
                        let controls = {};
                        let transactions = [];
                        try {
                           if (row.controls) controls = JSON.parse(row.controls);
                        } catch (e) { console.error(`Failed to parse controls for card ${row.id}`); }
                        try {
                           if (row.transactions) transactions = JSON.parse(row.transactions);
                        } catch (e) { console.error(`Failed to parse transactions for card ${row.id}`); }
                        
                        return { ...row, controls, transactions };
                     });
                     data[key] = parsedRows;
                } else {
                    data[key] = await promise;
                }
            }
            
            res.json(data);

        } catch (err: any) {
            res.status(500).json({ error: err.message });
        }
    });

    router.get('/corporate/payroll', (req, res) => {
         db.all("SELECT * FROM pay_runs ORDER BY payDate DESC", (err, rows) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ payRuns: rows });
        });
    });

    return router;
};