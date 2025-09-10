import React, { useState, useEffect } from 'react';

// This component fetches and displays a list of all uploaded documents
export default function DocumentListView({ onDocumentSelect }) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        setLoading(true);
        const response = await fetch('http://localhost:3001/api/documents');
        if (!response.ok) {
          throw new Error('Failed to fetch documents from the server.');
        }
        const data = await response.json();
        setDocuments(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDocuments();
  }, []); // The empty array ensures this runs only once when the component mounts

  if (loading) {
    return <p className="message">Loading documents...</p>;
  }

  if (error) {
    return <p className="error-message">Error: {error}</p>;
  }

  return (
    <div className="document-list-container">
      <h2 className="executive-title">Previously Saved Documents</h2>
      {documents.length === 0 ? (
        <p className="message">No documents have been uploaded yet.</p>
      ) : (
        <ul className="document-list">
          {documents.map((doc) => (
            <li
              key={doc.id}
              className="document-item"
              onClick={() => onDocumentSelect(doc)} // Tell the parent App which doc was clicked
            >
              <span className="document-name">{doc.file_name}</span>
              <span className="document-date">
                Uploaded on: {new Date(doc.created_at).toLocaleDateString()}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
