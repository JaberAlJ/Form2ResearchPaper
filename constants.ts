
import { PaperData } from './types';

export const INITIAL_PAPER_DATA: PaperData = {
  title: "A Comprehensive Study on the Impact of Generative AI in Undergraduate Engineering Curricula",
  authors: [
    {
      id: '1',
      name: "Alex J. Engineering",
      dept: "Dept. of Computer Science",
      org: "University of Technology",
      location: "San Francisco, USA",
      email: "alex.eng@utech.edu"
    },
    {
      id: '2',
      name: "Jordan Smith",
      dept: "Dept. of Mechanical Engineering",
      org: "Innovation Institute",
      location: "London, UK",
      email: "j.smith@innovation.ac.uk"
    }
  ],
  abstract: "This paper explores the integration of Large Language Models (LLMs) into first-year engineering courses. We analyze student performance across three semesters, comparing cohorts with and without access to AI-assisted coding tools. Preliminary results suggest a significant increase in prototyping speed but a slight decrease in fundamental syntax retention. The study concludes with recommendations for hybrid assessment models that leverage AI while preserving core conceptual understanding.",
  keywords: "Generative AI, Engineering Education, Large Language Models, Pedagogy, Curriculum Design",
  sections: [
    {
      id: 's1',
      title: "Introduction",
      content: "The rapid emergence of generative artificial intelligence has fundamentally altered the landscape of professional engineering. Tools such as GitHub Copilot and ChatGPT are no longer peripheral; they are becoming integrated into the standard developer workflow. Consequently, academic institutions face the critical challenge of updating curricula to reflect this reality while ensuring that students still master the underlying principles of their field [cite:r1].",
      level: 1
    },
    {
      id: 's2',
      title: "Literature Review",
      content: "Previous studies in educational technology have highlighted the 'calculator effect' in mathematics—where automated tools initially caused concern about lost skills but eventually allowed for more complex problem-solving [cite:r2]. We posit that LLMs in engineering education will follow a similar trajectory [cite:r3].",
      level: 2
    },
    {
      id: 's3',
      title: "Methodology",
      content: "Our research follows a quasi-experimental design. Two groups of 50 students were tracked through an 'Introduction to Programming for Engineers' course. Group A (Control) was prohibited from using AI tools, while Group B (Experimental) was provided with guided access to AI assistants for all laboratory assignments.",
      level: 1
    }
  ],
  acknowledgment: "This work was supported in part by the National Science Foundation under Grant No. EEC-2024-001.",
  references: [
    { id: 'r1', text: "G. Eason, B. Noble, and I. N. Sneddon, \"On certain integrals of Lipschitz-Hankel type involving products of Bessel functions,\" Phil. Trans. Roy. Soc. London, vol. A247, pp. 529–551, April 1955." },
    { id: 'r2', text: "J. Clerk Maxwell, A Treatise on Electricity and Magnetism, 3rd ed., vol. 2. Oxford: Clarendon, 1892, pp.68–73." },
    { id: 'r3', text: "R. Nicole, \"Title of paper with only first word capitalized,\" J. Name Stand. Abbrev., in press." }
  ],
  style: {
    fontFamily: 'Times New Roman',
    baseFontSize: 10,
    lineSpacing: 1.0,
    marginSize: 0.75,
    columnLayout: '2-column'
  }
};
