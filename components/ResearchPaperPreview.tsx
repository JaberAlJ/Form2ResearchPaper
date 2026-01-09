import React, { Fragment } from 'react';
import { PaperData, ResearchSection } from '../types';

interface Props {
  data: PaperData;
}

const ResearchPaperPreview: React.FC<Props> = ({ data }) => {
  const { title, authors, abstract, keywords, sections, acknowledgment, references, style } = data;

  const romanize = (num: number) => {
    const lookup: any = { M: 1000, CM: 900, D: 500, CD: 400, C: 100, XC: 90, L: 50, XL: 40, X: 10, IX: 9, V: 5, IV: 4, I: 1 };
    let roman = '';
    for (const i in lookup) {
      while (num >= lookup[i]) {
        roman += i;
        num -= lookup[i];
      }
    }
    return roman;
  };

  const getHeadingPrefix = (section: ResearchSection, allSections: ResearchSection[]) => {
    const idx = allSections.indexOf(section);
    if (section.level === 1) {
      const count = allSections.filter((s, i) => s.level === 1 && i <= idx).length;
      return `${romanize(count)}. `;
    }
    if (section.level === 2) {
      // Fix: Manually find the last index of a level 1 section before the current section
      let parentIdx = -1;
      for (let i = idx - 1; i >= 0; i--) {
        if (allSections[i].level === 1) {
          parentIdx = i;
          break;
        }
      }
      const count = allSections.filter((s, i) => s.level === 2 && i > parentIdx && i <= idx).length;
      return `${String.fromCharCode(64 + count)}. `;
    }
    if (section.level === 3) {
      // Fix: Manually find the last index of a level 2 section before the current section
      let parentIdx = -1;
      for (let i = idx - 1; i >= 0; i--) {
        if (allSections[i].level === 2) {
          parentIdx = i;
          break;
        }
      }
      const count = allSections.filter((s, i) => s.level === 3 && i > parentIdx && i <= idx).length;
      return `${count}) `;
    }
    return '';
  };

  // Logic for dynamic author columns
  const authorCount = authors.length;
  const authorCols = authorCount === 1 ? 1 : (authorCount === 2 || authorCount === 4 ? 2 : 3);

  return (
    <div id="paper-container" className="paper-wrapper">
      <style>{`
        .paper-wrapper {
          width: 210mm; /* A4 Width */
          min-height: 297mm; /* A4 Height */
          padding: ${style.marginSize}in;
          font-family: '${style.fontFamily}', serif;
          font-size: ${style.baseFontSize}pt;
          line-height: ${style.lineSpacing};
          background: white;
          color: black;
          box-sizing: border-box;
          margin: 0 auto;
        }

        .paper-title {
          font-size: 24pt;
          text-align: center;
          margin-bottom: 24pt;
          font-weight: normal;
        }

        .author-grid {
          display: grid;
          grid-template-columns: repeat(${authorCols}, 1fr);
          gap: 16pt 24pt;
          margin-bottom: 24pt;
          text-align: center;
          width: 100%;
        }

        .author-block {
          font-size: 11pt;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .author-name { font-size: 12pt; margin-bottom: 2pt; }
        .author-detail { font-size: 10pt; line-height: 1.2; }

        .paper-content {
          column-count: ${style.columnLayout === '2-column' ? 2 : 1};
          column-gap: 0.25in;
          text-align: justify;
        }

        .abstract-section {
          font-weight: bold;
          font-style: italic;
          margin-bottom: 8pt;
        }

        .abstract-label {
          font-weight: bold;
          font-style: normal;
          margin-right: 4pt;
        }

        .keywords-section {
          font-weight: bold;
          font-style: italic;
          margin-bottom: 12pt;
        }

        .keywords-label {
          font-weight: bold;
          font-style: normal;
          margin-right: 4pt;
        }

        .section-h1 {
          font-size: 10pt;
          font-weight: normal;
          text-align: center;
          text-transform: uppercase;
          margin: 12pt 0 6pt 0;
        }

        .section-h2 {
          font-size: 10pt;
          font-style: italic;
          margin: 10pt 0 4pt 0;
        }

        .section-h3 {
          font-size: 10pt;
          font-style: italic;
          margin: 8pt 0 4pt 0;
          display: inline;
          margin-right: 4pt;
        }

        .section-content {
          margin-bottom: 8pt;
          text-indent: 1.5em;
        }

        .references-title {
          font-size: 10pt;
          text-align: center;
          text-transform: uppercase;
          margin-top: 16pt;
          margin-bottom: 8pt;
        }

        .reference-item {
          font-size: 8pt;
          margin-bottom: 4pt;
          padding-left: 20pt;
          text-indent: -20pt;
        }

        @media print {
          @page { 
            size: A4; 
            /* margin: 0 removes default browser headers and footers */
            margin: 0; 
          }
          body { margin: 0; }
          .paper-wrapper { 
            box-shadow: none !important; 
            margin: 0 !important; 
            width: 100% !important; 
            /* Manually restore white space at top and bottom via padding */
            padding-top: ${style.marginSize}in !important;
            padding-bottom: ${style.marginSize}in !important;
          }
        }
      `}</style>

      <div className="paper-header">
        <h1 className="paper-title">{title}</h1>
        <div className="author-grid">
          {authors.map((author) => (
            <div key={author.id} className="author-block">
              <div className="author-name">{author.name}</div>
              <div className="author-detail">{author.dept}</div>
              <div className="author-detail">{author.org}</div>
              <div className="author-detail">{author.location}</div>
              <div className="author-detail">{author.email}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="paper-content">
        <div className="abstract-section">
          <span className="abstract-label">Abstract—</span>
          {abstract}
        </div>

        <div className="keywords-section">
          <span className="keywords-label">Keywords—</span>
          {keywords}
        </div>

        {sections.map((section) => (
          <div key={section.id}>
            {section.level === 1 && (
              <h2 className="section-h1">
                {getHeadingPrefix(section, sections)}{section.title}
              </h2>
            )}
            {section.level === 2 && (
              <h3 className="section-h2">
                {getHeadingPrefix(section, sections)}{section.title}
              </h3>
            )}
            {section.level === 3 && (
              <h4 className="section-h3">
                {getHeadingPrefix(section, sections)}{section.title}
              </h4>
            )}
            <div className={`section-content ${section.level === 3 ? 'inline' : ''}`}>
              {section.content}
            </div>
          </div>
        ))}

        {acknowledgment && (
          <div className="acknowledgment-section">
             <h2 className="section-h1">Acknowledgment</h2>
             <div className="section-content">{acknowledgment}</div>
          </div>
        )}

        {references.length > 0 && (
          <div className="references-section">
            <h2 className="references-title">References</h2>
            {references.map((ref, idx) => (
              <div key={idx} className="reference-item">
                [{idx + 1}] {ref}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ResearchPaperPreview;