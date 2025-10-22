import { Router } from 'express';
import { Database } from 'sqlite3';
import { MOCK_MARKET_MOVERS, MOCK_API_STATUS } from '../../data';

export default (db: Database) => {
    const router = Router();
    
    // Combined endpoint for misc data
    router.get('/other/all', (req, res) => {
        res.json({
            marketMovers: MOCK_MARKET_MOVERS,
            apiStatus: MOCK_API_STATUS,
        });
    });
    
    return router;
};
