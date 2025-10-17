import express from 'express';
import walletRoutes from './routes/wallet.routes';
const app = express();
const port = 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
    res.send('Hello from Express with TypeScript');
});

app.use('/api/wallet', walletRoutes);

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});