PDF Field Mapper
This is a full-stack web application built with the PERN (PostgreSQL, Express.js, React, Node.js) stack that allows users to upload a PDF, visually map fields by drawing bounding boxes on its pages, and save these annotations for later review.

Key Features
PDF Upload & Processing: Securely uploads PDF files to the server.

Automatic Image Conversion: Converts PDF pages into PNG images on the fly for web rendering.

Interactive Mapping UI: An interactive canvas built with react-konva allows users to draw, view, and manage field annotations directly on the PDF image.

Database Storage: Saves all document info and annotation coordinates to a PostgreSQL database.

Review & Visualize: A dedicated view to load previously annotated documents and visualize the saved mappings.

Dynamic UI: A modern, dark-themed UI with custom CSS, featuring animated effects and a responsive layout.

Full CRUD Functionality: Users can create (upload), read (view list/details), and delete documents.

Tech Stack
Frontend: React (with Vite), Konva.js, Custom CSS

Backend: Node.js, Express.js

Database: PostgreSQL

File Handling: Multer for uploads, PDF-Poppler for PDF processing

Setup and Installation
To run this project locally, you will need Node.js and PostgreSQL installed.

1. Clone the repository:

git clone [https://github.com/usmanalix03/your-repo-name.git](https://github.com/usmanalix03/your-repo-name.git)
cd your-repo-name

2. Backend Setup:

# Navigate to the server directory
cd server

# Install dependencies
npm install

# Create a .env file in the /server directory and add your database credentials:
# DB_USER=project_user
# DB_HOST=localhost
# DB_DATABASE=field_map
# DB_PASSWORD=project
# DB_PORT=5432

# Start the server
node index.js

3. Frontend Setup:

# Navigate to the client directory from the root
cd client

# Install dependencies
npm install

# Run the client development server
npm run dev

4. Database Setup:
You need to create a PostgreSQL database named field_map. Then, connect to it and run the following SQL script to create the necessary tables:

-- Create all four tables (documents, forms, fields, annotations)
CREATE TABLE documents (
    id BIGSERIAL PRIMARY KEY,
    file_name VARCHAR(255) NOT NULL,
    storage_path VARCHAR(512) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE forms (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE fields (
    id BIGSERIAL PRIMARY KEY,
    form_id BIGINT NOT NULL REFERENCES forms(id) ON DELETE CASCADE,
    field_name VARCHAR(255) NOT NULL,
    field_header VARCHAR(255),
    field_type VARCHAR(100),
    metadata JSONB,
    UNIQUE (form_id, field_name)
);

CREATE TABLE annotations (
    id BIGSERIAL PRIMARY KEY,
    document_id BIGINT NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    field_id BIGINT NOT NULL REFERENCES fields(id) ON DELETE CASCADE,
    page INTEGER NOT NULL,
    bbox JSONB NOT NULL,
    scale NUMERIC(5,2),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
