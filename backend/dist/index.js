import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import bodyParser from 'body-parser';
import { PORT } from './config.js';
import { ModelRegistry } from './modelRegistry.js';
import { adminRouter } from './routes/admin.js';
import { authRouter } from './routes/auth.js';
const app = express();
app.use(cors());
app.use(morgan('dev'));
app.use(bodyParser.json({ limit: '1mb' }));
async function main() {
    try {
        const registry = new ModelRegistry(app);
        await registry.loadAll();
        app.use('/auth', authRouter());
        app.use('/admin', adminRouter(registry));
        app.get('/', (_req, res) => {
            res.json({ ok: true, message: 'Dubuddy CRUD + RBAC Platform' });
        });
        app.listen(PORT, () => {
            console.log(`Server listening on http://localhost:${PORT}`);
        });
    }
    catch (error) {
        console.error('Fatal error starting server:', error);
        process.exit(1);
    }
}
main().catch(err => {
    console.error('Unhandled error in main:', err);
    process.exit(1);
});
