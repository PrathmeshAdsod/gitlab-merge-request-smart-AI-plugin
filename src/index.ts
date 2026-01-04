import express from 'express';
import { config } from './config';
import webhookRouter from './routes/webhook';

const app = express();
app.use(express.json());

app.use('/webhook', webhookRouter);

app.get('/health', (req, res) => {
    res.status(200).send('OK');
});

app.listen(config.server.port, () => {
    console.log(`Smart PR Agent listening on port ${config.server.port}`);
});
