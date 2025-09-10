import React, { useState } from 'react';
import { Stage, Layer, Image, Rect } from 'react-konva';
import useImage from 'use-image';

const mockFields = [
  { id: 1, field_name: 'ApplicantName' },
  { id: 2, field_name: 'ApplicationDate' },
  { id: 3, field_name: 'LoanAmount' },
  { id: 4, field_name: 'AccountNumber' },
];

const PdfPage = ({ imageUrl }) => {
  const [image] = useImage(imageUrl, 'Anonymous');
  return <Image image={image} />;
};

export default function MappingView({ uploadData }) {
  const imageName = uploadData.document.file_name.replace('.pdf', '-1.png');
  // Handle backslash to forward slash conversion on the client side
  const imageUrl = `http://localhost:3001/${uploadData.imagePath.replace(/\\/g, '/')}/${imageName}`;
  
  const [annotations, setAnnotations] = useState([]);
  const [newAnnotation, setNewAnnotation] = useState([]);
  const [message, setMessage] = useState('');

  const handleMouseDown = (event) => {
    if (newAnnotation.length === 0) {
      const { x, y } = event.target.getStage().getPointerPosition();
      setNewAnnotation([{ x, y, width: 0, height: 0, key: 'new' }]);
    }
  };

  const handleMouseUp = (event) => {
    if (newAnnotation.length === 1) {
      const { x, y } = event.target.getStage().getPointerPosition();
      const fieldIdInput = prompt('Enter Field ID:\n' + mockFields.map(f => `${f.id}: ${f.field_name}`).join('\n'));
      const fieldId = parseInt(fieldIdInput);
      const field = mockFields.find(f => f.id === fieldId);
      if (field) {
        const annotationToAdd = {
          x: newAnnotation[0].x, y: newAnnotation[0].y,
          width: x - newAnnotation[0].x, height: y - newAnnotation[0].y,
          key: 'annotation_' + annotations.length,
          fieldId: field.id, fieldName: field.field_name,
        };
        setAnnotations(prev => [...prev, annotationToAdd]);
      }
      setNewAnnotation([]);
    }
  };

  const handleMouseMove = (event) => {
    if (newAnnotation.length === 1) {
      const { x, y } = event.target.getStage().getPointerPosition();
      setNewAnnotation([{...newAnnotation[0], width: x - newAnnotation[0].x, height: y - newAnnotation[0].y}]);
    }
  };

  const handleSave = async () => {
    if (annotations.length === 0) { setMessage('No annotations to save.'); return; }
    setMessage('Saving...');
    const payload = annotations.map(anno => ({
      document_id: uploadData.document.id, field_id: anno.fieldId, page: 1,
      bbox: { x1: anno.x, y1: anno.y, x2: anno.x + anno.width, y2: anno.y + anno.height },
      scale: 1.0
    }));
    try {
      const response = await fetch('http://localhost:3001/api/annotations', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (response.ok) { setMessage(data.msg); } 
      else { throw new Error(data.msg || 'Failed to save annotations.'); }
    } catch (error) {
      setMessage(`Error: ${error.message}`);
      console.error('Save error:', error);
    }
  };

  const annotationsToDraw = [...annotations, ...newAnnotation];

  return (
    <div className="mapper-container">
      <h2 className="mapper-title">Draw Boxes to Map Fields</h2>
      <div className="mapping-layout">
        <div className="mapper-stage">
          <Stage onMouseDown={handleMouseDown} onMouseUp={handleMouseUp} onMouseMove={handleMouseMove} width={800} height={1100}>
            <Layer>
              <PdfPage imageUrl={imageUrl} />
              {annotationsToDraw.map((value) => (
                <Rect key={value.key} x={value.x} y={value.y} width={value.width} height={value.height} fill="rgba(255, 0, 0, 0.2)" stroke="red" strokeWidth={2}/>
              ))}
            </Layer>
          </Stage>
        </div>
        <div className="annotations-sidebar">
          <h3>Mapped Fields</h3>
          <ul className="annotations-list">
            {annotations.map((anno, index) => (
              <li key={index} className="annotation-item"><strong>Field:</strong> {anno.fieldName} (ID: {anno.fieldId})</li>
            ))}
            {annotations.length === 0 && <p style={{color: '#9ca3af'}}>No fields mapped yet.</p>}
          </ul>
          <button onClick={handleSave} className="save-button">Save Annotations</button>
          {message && <p className="message">{message}</p>}
        </div>
      </div>
    </div>
  );
}