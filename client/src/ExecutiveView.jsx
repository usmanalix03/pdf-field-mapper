import React, { useState, useEffect } from 'react';
import { Stage, Layer, Image, Rect } from 'react-konva';
import useImage from 'use-image';

const PdfPage = ({ imageUrl }) => {
  const [image] = useImage(imageUrl, 'Anonymous');
  return <Image image={image} />;
};

export default function ExecutiveView({ document, onDeleteSuccess }) {
  const [annotations, setAnnotations] = useState([]);
  const [selectedAnnotationId, setSelectedAnnotationId] = useState(null);
  const [error, setError] = useState('');

  const imageName = document.file_name.replace('.pdf', '-1.png');
  const imagePath = document.storage_path.replace('.pdf', '');
  // Handle backslash to forward slash conversion on the client side
  const imageUrl = `http://localhost:3001/${imagePath.replace(/\\/g, '/')}/${imageName}`;

  useEffect(() => {
    const fetchAnnotations = async () => {
      try {
        const response = await fetch(`http://localhost:3001/api/annotations/${document.id}`);
        if (!response.ok) { throw new Error('Failed to fetch annotations.'); }
        const data = await response.json();
        setAnnotations(data);
      } catch (err) {
        setError(err.message);
      }
    };
    fetchAnnotations();
  }, [document.id]);

  const handleDelete = async () => {
    if (window.confirm(`Are you sure you want to delete ${document.file_name}? This cannot be undone.`)) {
      try {
        const response = await fetch(`http://localhost:3001/api/documents/${document.id}`, { method: 'DELETE' });
        const data = await response.json();
        if (!response.ok) { throw new Error(data.msg || 'Failed to delete document.'); }
        alert('Document deleted successfully!');
        onDeleteSuccess();
      } catch (err) {
        setError(err.message);
        alert(`Error: ${err.message}`);
      }
    }
  };

  if (error) { return <p className="error-message">Error: {error}</p>; }

  return (
    <div className="executive-container">
      <h2 className="executive-title">Reviewing Document: {document.file_name}</h2>
      <div className="executive-layout">
        <div className="mapper-stage">
          <Stage width={800} height={1100}>
            <Layer>
              <PdfPage imageUrl={imageUrl} />
              {annotations.map((anno) => (
                <Rect
                  key={anno.annotation_id}
                  x={anno.bbox.x1}
                  y={anno.bbox.y1}
                  width={anno.bbox.x2 - anno.bbox.x1}
                  height={anno.bbox.y2 - anno.bbox.y1}
                  fill={selectedAnnotationId === anno.annotation_id ? 'rgba(22, 163, 74, 0.5)' : 'rgba(59, 130, 246, 0.3)'}
                  stroke={selectedAnnotationId === anno.annotation_id ? '#16a34a' : '#3b82f6'}
                  strokeWidth={3}
                />
              ))}
            </Layer>
          </Stage>
        </div>
        <div className="annotations-sidebar">
          <h3>Saved Fields</h3>
          <ul className="annotations-list">
            {annotations.map((anno) => (
              <li
                key={anno.annotation_id}
                className="annotation-item interactive"
                onClick={() => setSelectedAnnotationId(anno.annotation_id)}
              >
                <strong>{anno.field_name}</strong> (ID: {anno.field_id})
              </li>
            ))}
             {annotations.length === 0 && <p style={{color: '#9ca3af'}}>No annotations found for this document.</p>}
          </ul>
          <button onClick={handleDelete} className="delete-button">
            Delete Document
          </button>
        </div>
      </div>
    </div>
  );
}