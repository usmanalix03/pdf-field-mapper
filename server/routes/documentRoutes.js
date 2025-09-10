import { Router } from 'express';
// Make sure to import the new controller function
import { uploadDocument, getDocuments, deleteDocument} from '../controllers/documentController.js';

const router = Router();

// Corresponds to: GET /api/documents
router.get('/', getDocuments);

// Corresponds to: POST /api/documents/upload
router.post('/upload', uploadDocument);

router.delete('/:id', deleteDocument);

export default router;
