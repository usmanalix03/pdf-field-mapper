// Server/pdfConverter.js
import poppler from 'pdf-poppler';
import path from 'path';
import fs from 'fs/promises';

const convertPdfToImage = async (filePath) => {
  const fileInfo = path.parse(filePath);
  const outputDir = path.join(fileInfo.dir, fileInfo.name);

  const opts = {
    format: 'png',
    out_dir: outputDir,
    out_prefix: path.basename(filePath, path.extname(filePath)),
    page: null,
    // Use resolution (DPI) to preserve the original aspect ratio
    resolution: 150 
  };

  try {
    await fs.mkdir(outputDir, { recursive: true });
    await poppler.convert(filePath, opts);
    console.log('Successfully converted PDF to images');
    return outputDir;
  } catch (error) {
    console.error('Conversion failed:', error);
    throw new Error('PDF to image conversion failed.');
  }
};

export default convertPdfToImage;