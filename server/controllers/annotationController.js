// Server/controllers/annotationController.js
import * as annotationService from '../services/annotationService.js';

export const createAnnotations = async (req, res) => {
  const annotations = req.body;

  if (!Array.isArray(annotations) || annotations.length === 0) {
    return res.status(400).json({ 
      msg: 'Invalid input: Expected a non-empty array of annotations.' 
    });
  }

  try {
    const savedAnnotations = await annotationService.saveAnnotations(annotations);
    res.status(201).json({
      msg: `${savedAnnotations.length} annotations saved successfully.`,
      data: savedAnnotations,
    });
  } catch (error) {
    console.error('Error in annotation controller:', error);
    res.status(500).json({ msg: 'Server error while saving annotations.' });
  }
};

// --- New Function Below ---

export const getAnnotations = async (req, res) => {
  try {
    const { documentId } = req.params; // Get the document ID from the URL
    const annotations = await annotationService.getAnnotationsByDocumentId(documentId);
    
    if (!annotations || annotations.length === 0) {
      return res.status(404).json({ msg: 'No annotations found for this document.' });
    }

    res.status(200).json(annotations);
  } catch (error) {
    console.error('Error in getAnnotations controller:', error);
    res.status(500).json({ msg: 'Server error while fetching annotations.' });
  }
};