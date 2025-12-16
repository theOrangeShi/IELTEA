import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import authRoutes from './routes/auth';
import contentRoutes from './routes/content';
import progressRoutes from './routes/progress';
import adminRoutes from './routes/admin';
import personalLibraryRoutes from './routes/personalLibrary';
import dictionaryRoutes from './routes/dictionary';
import speakingExpressionsRoutes from './routes/speakingExpressions';
import fs from 'fs';
import pool from './db';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5003;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (audio uploads)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/personal-library', personalLibraryRoutes);
app.use('/api/dictionary', dictionaryRoutes);
app.use('/api/speaking-expressions', speakingExpressionsRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'IELTEA API is running' });
});

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
  });
});

// Function to execute SQL file
const executeSQLFile = async (filePath: string) => {
  try {
    const sql = fs.readFileSync(filePath, 'utf-8');
    await pool.query(sql);
    console.log('✅ Database initialized successfully');
  } catch (error) {
    console.error('❌ Error initializing database:', (error as Error).message);
  }
};

// Execute merged SQL file during server startup
const SQL_FILE_PATH = path.join(__dirname, '../sql/merged.sql');
executeSQLFile(SQL_FILE_PATH);

app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
});

export default app;

