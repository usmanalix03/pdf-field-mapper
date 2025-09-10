// Server/services/annotationService.js
import db from '../db.js';

export const saveAnnotations = async (annotations) => {
  const promises = annotations.map(anno => {
    const { document_id, field_id, page, bbox, scale } = anno;
    return db.query(
      `INSERT INTO annotations (document_id, field_id, page, bbox, scale)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      
      // Ensure this array has exactly 5 items, including 'scale' at the end.
      [document_id, field_id, page, JSON.stringify(bbox), scale]
    );
  });

  const results = await Promise.all(promises);
  return results.map(result => result.rows[0]);
};

// --- New Function Below ---

export const getAnnotationsByDocumentId = async (documentId) => {
  const query = `
    SELECT
      a.id AS annotation_id,
      a.page,
      a.bbox,
      a.scale,
      f.id AS field_id,
      f.field_name,
      f.field_header,
      f.field_type,
      f.metadata
    FROM annotations AS a
    JOIN fields AS f ON a.field_id = f.id
    WHERE a.document_id = $1
    ORDER BY a.id;
  `;

  const { rows } = await db.query(query, [documentId]);
  return rows;
};