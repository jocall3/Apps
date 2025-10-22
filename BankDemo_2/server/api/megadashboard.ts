import { Router } from 'express';
import { Database } from 'sqlite3';

export default (db: Database) => {
    const router = Router();
    
    router.get('/megadashboard/all', async (req, res) => {
        // This is a simplified version. In a real app, you'd have separate endpoints
        // with pagination for each data type.
        try {
            const dataPromises = {
                accessLogs: new Promise((resolve, reject) => db.all("SELECT * FROM access_logs ORDER BY timestamp DESC", (err, rows) => err ? reject(err) : resolve(rows))),
                fraudCases: new Promise((resolve, reject) => db.all("SELECT * FROM fraud_cases ORDER BY timestamp DESC", (err, rows) => err ? reject(err) : resolve(rows))),
                mlModels: new Promise((resolve, reject) => db.all("SELECT * FROM ml_models", (err, rows) => {
                    if (err) return reject(err);
                    // Parse JSON fields safely
                    const parsed = rows.map(r => {
                        let performanceHistory = [];
                        try {
                            if (r.performanceHistory) {
                                performanceHistory = JSON.parse(r.performanceHistory);
                            }
                        } catch(e) {
                            console.error(`Failed to parse performanceHistory for model ${r.id}`);
                        }
                        return { ...r, performanceHistory };
                    });
                    resolve(parsed);
                })),
                // Add queries for other megadashboard tables here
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
    
    return router;
};