import upload from '../upload.js';
import * as documentService from '../services/documentService.js';

export const uploadDocument = (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ msg: err });
    }
    if (req.file === undefined) {
      return res.status(400).json({ msg: 'Error: No File Selected!' });
    }
    try {
      const result = await documentService.processUpload(req.file);
      res.status(200).json({
        msg: 'File Uploaded, Saved, and Converted!',
        ...result
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ msg: 'Server error during file processing.' });
    }
  });
};

// --- NEW FUNCTION TO HANDLE THE GET REQUEST ---
export const getDocuments = async (req, res) => {
  try {
    const documents = await documentService.getAllDocuments();
    res.status(200).json(documents);
  } catch (error) {
    console.error('Error fetching documents:', error);
    res.status(500).json({ msg: 'Server error while fetching documents.' });
  }
};

export const deleteDocument = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedDocument = await documentService.deleteDocument(id);
    if (!deletedDocument) {
      return res.status(404).json({ msg: 'Document not found.' });
    }
    res.status(200).json({ msg: 'Document deleted successfully.' });
  } catch (error) {
    console.error('Error deleting document:', error);
    res.status(500).json({ msg: 'Server error while deleting document.' });
  }
};