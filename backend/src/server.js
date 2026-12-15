import { env } from './config/env.js';
import { app } from './app.js';

app.listen(PORT, '0.0.0.0', () => {
    console.log(`API Kila di http://localhost:${PORT}`);
});