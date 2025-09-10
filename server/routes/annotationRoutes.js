// Server/routes/annotationRoutes.js
import { Router } from 'express';
import { createAnnotations, getAnnotations } from '../controllers/annotationController.js';

const router = Router();

// Corresponds to: POST /api/annotations
router.post('/', createAnnotations);

// Corresponds to: GET /api/annotations/:documentId
router.get('/:documentId', getAnnotations);

export default router;