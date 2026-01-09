
import { PaperData } from '../types';

export const exportToHtml = (data: PaperData) => {
  const container = document.getElementById('paper-container');
  if (!container) return;

  const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${data.title} - Research Paper</title>
  <style>
    body { 
      margin: 0; 
      padding: 0; 
      background-color: #f0f2f5; 
      display: flex; 
      justify-content: center; 
    }
    @media print {
      body { background-color: white; }
    }
    .paper-wrapper {
      box-shadow: 0 0 10px rgba(0,0,0,0.1);
      margin: 20px auto;
    }
    @media print {
      .paper-wrapper {
        box-shadow: none;
        margin: 0;
      }
    }
  </style>
</head>
<body>
  ${container.outerHTML}
</body>
</html>
  `;

  const blob = new Blob([htmlContent], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${data.title.substring(0, 30).replace(/\s+/g, '_')}_Paper.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const exportToJson = (data: PaperData) => {
  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${data.title.substring(0, 30).replace(/\s+/g, '_')}_PaperData.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const printToPdf = () => {
  window.print();
};
