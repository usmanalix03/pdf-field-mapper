import db from '../db.js';
import convertPdfToImage from '../pdfConverter.js';
import fs from 'fs/promises';

export const processUpload = async (file) => {
  const { filename, path: filePath } = file;

  // IMPORTANT: The path saved to the DB should have forward slashes to be cross-platform compatible.
  const urlFriendlyFilePath = filePath.replace(/\\/g, '/');

  const newDocument = await db.query(
    "INSERT INTO documents (file_name, storage_path) VALUES ($1, $2) RETURNING *",
    [filename, urlFriendlyFilePath] // Save the corrected path
  );

  const imagesOutputDir = await convertPdfToImage(filePath);

  // Also convert the output directory path for the response
  const urlFriendlyImagePath = imagesOutputDir.replace(/\\/g, '/');

  return {
    document: newDocument.rows[0],
    imagePath: urlFriendlyImagePath
  };
};

export const getAllDocuments = async () => {
  const { rows } = await db.query("SELECT * FROM documents ORDER BY created_at DESC");
  return rows;
};

export const deleteDocument = async (documentId) => {
  const { rows } = await db.query("DELETE FROM documents WHERE id = $1 RETURNING *", [documentId]);
  if (rows.length > 0) {
    const doc = rows[0];
    const pdfPath = doc.storage_path;
    const imageFolderPath = pdfPath.replace('.pdf', '');
    try {
      await fs.rm(pdfPath, { force: true });
      await fs.rm(imageFolderPath, { recursive: true, force: true });
    } catch (fileErr) {
      console.error("Error deleting files from disk:", fileErr);
    }
  }
  return rows[0];
};

