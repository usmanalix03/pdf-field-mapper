// Server/index.js
import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import documentRoutes from './routes/documentRoutes.js';
import annotationRoutes from './routes/annotationRoutes.js'; // <-- Import new routes

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// API Routes
app.use('/api/documents', documentRoutes);
app.use('/api/annotations', annotationRoutes); // <-- Use new routes

app.listen(port, () => {
  console.log(`Server is running and listening on port ${port}`);
});