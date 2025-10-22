import { Router } from 'express';
import { Database } from 'sqlite3';
import { MOCK_PROJECTS, MOCK_COURSES, MOCK_EMPLOYEES } from '../../data';

export default (db: Database) => {
    const router = Router();
    
    // For now, these platform modules will serve mock data.
    // They can be migrated to the database as needed.
    router.get('/platform/all', (req, res) => {
        res.json({
            projects: MOCK_PROJECTS,
            courses: MOCK_COURSES,
            employees: MOCK_EMPLOYEES
        });
    });
    
    return router;
};