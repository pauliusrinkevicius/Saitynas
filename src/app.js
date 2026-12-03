const express = require('express');
const cors = require('cors');
const path = require('path');
const pool = require('./config/db');
const apklausaRoutes = require('./routes/apklausaRoutes');
const klausimasRoutes = require('./routes/klausimasRoutes');
const atsakymasRoutes = require('./routes/atsakymasRoutes');
const authRoutes = require('./routes/authRoutes');
const { assertTokenConfiguration } = require('./utils/token');
const initializeDatabase = require('./config/initializeDatabase');
const swaggerSpec = require('./swagger');
const app = express();
const port = Number(process.env.PORT) || 3000;
const swaggerUi = require('swagger-ui-express');
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

app.set('trust proxy', process.env.RENDER === 'true' ? 1 : false);
app.use(cors({
    origin(origin, callback) {
        return callback(null, !origin || allowedOrigins.includes(origin));
    }
}));
app.use(express.json());

app.use('/api/apklausos', apklausaRoutes);
app.use(
    '/api/apklausos/:apklausaId/klausimai',
    klausimasRoutes
);
app.use(
    '/api/klausimai/:klausimasId/atsakymai',
    atsakymasRoutes
);
app.get('/api-spec.yaml', (req, res, next) => {
    res.sendFile(path.join(__dirname, '..', 'api-spec.yaml'), (error) => {
        if (error) next(error);
    });
});
app.get('/api-spec.json', (req, res) => {
    const specification = JSON.parse(JSON.stringify(swaggerSpec));
    const baseUrl = process.env.RENDER_EXTERNAL_URL || `http://localhost:${port}`;
    const server = {
        url: baseUrl,
        description: process.env.RENDER_EXTERNAL_URL
            ? 'Publikuotas Render serveris'
            : 'Lokalus serveris'
    };

    specification.servers = [
        server,
        ...specification.servers.filter((existing) => existing.url !== baseUrl)
    ];

    return res.json(specification);
});
app.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(undefined, {
        swaggerOptions: {
            url: '/api-spec.json'
        }
    })
);
app.use('/api/auth', authRoutes);
app.get('/', (req, res) => {
  res.status(200).json({ message: 'Tyrimas REST API veikia' });
});

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.get('/api/test-db', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');

    res.status(200).json({
      message: 'Database connection successful',
      databaseTime: result.rows[0].now,
    });
  } catch (error) {
    console.error('Database connection failed:', error.message);
    res.status(500).json({ error: 'Database connection failed' });
  }
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ error: 'Serverio klaida' });
});

assertTokenConfiguration();

initializeDatabase()
    .then(() => {
        app.listen(port, '0.0.0.0', () => {
            console.log(`Tyrimas REST API is running on port ${port}`);
        });
    })
    .catch((error) => {
        console.error('Database initialization failed:', error);
        pool.end().finally(() => {
            process.exitCode = 1;
        });
    });