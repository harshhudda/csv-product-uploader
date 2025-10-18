import express from 'express';
import cors from 'cors';
import { connectDB, sequelize } from './lib/db.js';
import productRoutes from './routes/product.route.js';
import uploadRoutes from './routes/upload.route.js';

const app = express();
app.use(express.json());
app.use(cors());

app.use('/upload', uploadRoutes);
app.use('/products', productRoutes);

const PORT = 5000;

const startServer = async () => {
  await connectDB();
  await sequelize.sync(); // creates tables if not present
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
};

startServer();