import React, { useState } from 'react';
import './App.css';
import MappingView from './MappingView';
import ExecutiveView from './ExecutiveView';
import DocumentListView from './DocumentListView';

// --- Uploader Component ---
// This component handles the initial file selection and upload process.
const Uploader = ({ onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState('');

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      setMessage(`File selected: ${selectedFile.name}`);
    } else {
      setFile(null);
      setMessage('Please select a valid PDF file.');
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setMessage('Please select a file first.');
      return;
    }
    const formData = new FormData();
    formData.append('pdf', file);
    setMessage('Uploading...');
    try {
      const response = await fetch('http://localhost:3001/api/documents/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      if (response.ok) {
        setMessage(`Upload successful!`);
        onUploadSuccess(data);
      } else {
        throw new Error(data.msg || 'Upload failed');
      }
    } catch (error) {
      setMessage(`Error: ${error.message}`);
      console.error('Upload error:', error);
    }
  };
  
  // The UploadIcon must be defined inside or before the Uploader component
  const UploadIcon = () => (
    <svg style={{ width: '2rem', height: '2rem', marginBottom: '1rem', color: '#9ca3af' }} aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 16">
      <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2" />
    </svg>
  );

  return (
    <div className="main-content">
      <header className="header">
        <h1>PDF Field Mapper</h1>
        <p>Upload your PDF to start mapping fields interactively.</p>
      </header>
      <main>
        <div className="uploader-card">
          <label htmlFor="dropzone-file" className="dropzone">
            <UploadIcon />
            <p className="dropzone-text-main"><span style={{ fontWeight: 600 }}>Click to upload</span> or drag and drop</p>
            <p className="dropzone-text-sub">PDF only (MAX. 10MB)</p>
            <input id="dropzone-file" type="file" onChange={handleFileChange} accept=".pdf" />
          </label>
          {message && <p className="message">{message}</p>}
          <button onClick={handleUpload} disabled={!file} className="upload-button">
            Upload and Process PDF
          </button>
        </div>
      </main>
    </div>
  );
};

// --- Main App Component ---
export default function App() {
  const [view, setView] = useState('uploader');
  const [processedData, setProcessedData] = useState(null);

  const handleUploadSuccess = (data) => {
    setProcessedData(data);
    setView('mapper');
  };

  const handleUploadAnother = () => {
    setProcessedData(null);
    setView('uploader');
  };

  const handleDocumentSelect = (document) => {
    // CRITICAL FIX: Ensure the storage_path from old DB entries is URL-friendly
    const correctedDocument = {
        ...document,
        storage_path: document.storage_path.replace(/\\/g, '/')
    };

    const data = {
        document: correctedDocument,
        imagePath: correctedDocument.storage_path.replace('.pdf', '')
    };
    setProcessedData(data);
    setView('executive');
  };

  const handleDeleteSuccess = () => {
    setProcessedData(null);
    setView('documentList');
  };

  const renderView = () => {
    switch (view) {
      case 'mapper':
        return <MappingView uploadData={processedData} />;
      case 'executive':
        return <ExecutiveView document={processedData.document} onDeleteSuccess={handleDeleteSuccess} />;
      case 'documentList':
        return <DocumentListView onDocumentSelect={handleDocumentSelect} />;
      case 'uploader':
      default:
        return <Uploader onUploadSuccess={handleUploadSuccess} />;
    }
  };

  return (
    <div className="app-container">
      <div className="glow glow-blue"></div>
      <div className="glow glow-indigo"></div>
      
      <div className="view-switcher">
        {view === 'uploader' ? (
          <button onClick={() => setView('documentList')} className="switch-button">
            View Saved Documents
          </button>
        ) : (
          <>
            <button onClick={handleUploadAnother} className="switch-button" style={{marginRight: '10px'}}>
              Upload Another
            </button>
            {view !== 'documentList' && (
              <button onClick={() => setView('documentList')} className="switch-button" style={{marginRight: '10px'}}>
                View All
              </button>
            )}
            {processedData && view !== 'documentList' && (
               <>
                <button onClick={() => setView('mapper')} className="switch-button" style={{marginRight: '10px'}}>
                  Go to Mapper
                </button>
                <button onClick={() => setView('executive')} className="switch-button">
                  Go to Review
                </button>
               </>
            )}
          </>
        )}
      </div>

      {renderView()}
    </div>
  );
}

