import { toScroll, detourScroll } from './timeline';

export const NAME = 'ADHARSHA';
export const EMAIL = 'adharshajp15@email.com';

export const ROLES = ['Full-Stack Developer', 'AI Enthusiast', 'Problem Solver'];

// `at` = scroll fraction to jump to
export const NAV = [
  { label: 'Intro', at: 0 },
  { label: 'About', at: toScroll(0.25) },
  { label: 'Academics', at: detourScroll('edu', 0.3) },
  { label: 'Skills', at: detourScroll('skills', 0.16) },
  { label: 'Work', at: toScroll(0.5) },
  { label: 'Projects', at: detourScroll('projects', 0.07) },
  { label: 'Achievements', at: toScroll(0.8) },
  { label: 'Contact', at: 1 },
];

export const CHAPTERS = ['Opening', 'About', 'Academics', 'Skills', 'Experience', 'Projects', 'Achievements', 'Finale'];

export const CERTIFICATIONS = [
  {
    title: 'Microsoft Certified: Azure Fundamentals',
    issuer: 'Microsoft',
    date: 'March 2026',
    credentialUrl: 'https://learn.microsoft.com/api/credentials/share/en-us/AdharshaJaganathanPrabha-2861/DA17F98A546EC00C?sharingId=B9109080960C87A4',
  },
];

export const ACHIEVEMENTS = [
  { title: '500+ Problems Solved', description: 'Solved 500+ LeetCode and TUF problems across data structures and algorithms.' },
  { title: 'IBM Qiskit Fall Fest', description: 'Ranked among top 8 teams in IBM Qiskit Fall Fest Hackathon (2024).' },
];

// one planet per category in the skills constellation
export const SKILLS = [
  { title: 'Programming Languages', color: '#ff3d8b', skills: ['Java', 'Python', 'C++', 'C', 'JavaScript', 'SQL'] },
  { title: 'Frontend Development', color: '#ffb347', skills: ['React', 'JavaScript', 'HTML', 'CSS', 'Tailwind CSS', 'Vite'] },
  { title: 'Backend Development', color: '#9b7bff', skills: ['Node.js', 'Express.js', 'FastAPI', 'Spring Boot', 'REST APIs', 'WebSockets'] },
  { title: 'Databases', color: '#4fc3ff', skills: ['PostgreSQL', 'MongoDB', 'Redis', 'ChromaDB'] },
  { title: 'AI / ML / Agentic AI', color: '#ff7a59', skills: ['LangChain', 'LangGraph', 'RAG', 'Vector Databases', 'NLP', 'Machine Learning'] },
  { title: 'Cloud & Developer Tools', color: '#7df0c4', skills: ['Azure', 'GCP', 'Docker', 'Git', 'GitHub', 'Postman', 'Vercel'] },
];

export const EDUCATION = [
  {
    institution: 'Vellore Institute of Technology, Chennai',
    degree: 'B.Tech — Computer Science and Engineering',
    duration: 'August 2023 – July 2027',
    grade: '9.32 / 10',
    gradeLabel: 'CGPA',
    color: '#ff3d8b',
    structure: 'college', // building inside the 3D dial: 'college' or 'school'
    coursework: [
      'Data Structures and Algorithms',
      'Operating Systems',
      'Database Management Systems',
      'Computer Networks',
      'Software Engineering',
    ],
  },
  {
    institution: 'The PSBB Millennium School, OMR, Chennai',
    degree: 'CBSE — Class 12',
    duration: '2022 – 2023',
    grade: '93.4%',
    gradeLabel: 'Score',
    color: '#ffb347',
    structure: 'school',
    coursework: [],
  },
];

// "9.32 / 10" → { value: 9.32, decimals: 2, rest: "/ 10", fraction: 0.932 }
export function parseGrade(grade) {
  const m = grade.match(/[\d.]+/);
  const value = parseFloat(m[0]);
  const rest = grade.slice(m.index + m[0].length).trim();
  const outOf = rest.match(/[\d.]+/);
  const fraction = outOf ? value / parseFloat(outOf[0]) : value / 100;
  return { value, decimals: (m[0].split('.')[1] || '').length, rest, fraction };
}

export const ABOUT = {
  text: 'I enjoy building software that goes beyond functionality — systems that are scalable, intelligent, and built to solve real-world problems. With interests spanning full-stack engineering, backend systems, Agentic AI, and applied NLP, I explore the intersection of solid engineering and emerging technologies.',
};

export const EXPERIENCE = [
  {
    tag: 'Fly through the gates',
    title: 'AI Intern',
    company: 'EinNel Technologies',
    duration: 'May 2026 – Sept 2026',
    highlights: [
      'Developed multi-stage request-routing workflows using LangGraph.',
      'Built sensitivity-aware RAG pipelines using ChromaDB.',
      'Implemented autonomous review workflows with Human-in-the-Loop checkpoints.',
      'Integrated Gmail draft generation into agentic workflows.',
      'Achieved approximately 90% workflow automation.',
    ],
    tags: ['LangGraph', 'ChromaDB', 'RAG'],
  },
  {
    tag: 'Gate 02',
    title: 'Web Developer',
    company: 'Bionary Club, VIT Chennai',
    duration: 'Sep 2024 – Jun 2026',
    tags: ['MERN'],
  },];

// Images live in public/projects/. Titles with " — " are split into a name and a subtitle.
const PROJECT_LIST = [
  {
    number: '01',
    title: 'MentorAI — Stateful Agentic Coding Mentor',
    category: 'Agentic AI',
    description: 'An AI-powered coding mentor built using LangGraph with a multi-stage workflow, misconception tracking, and personalized learning assistance.',
    tech: ['FastAPI', 'React', 'Monaco Editor', 'LangGraph', 'Groq Llama 3.3'],
    github: 'https://github.com/AdharshaJP/MentorAI',
    featured: true,
    image: '/projects/mentor.png',
  },
  {
    number: '02',
    title: 'Finote — AI-Powered Personal Finance Management',
    category: 'Full-Stack / AI',
    description: 'A personal finance platform with OCR bill scanning, affordability analysis, and intelligent financial insights, deployed as cloud microservices.',
    tech: ['React', 'Node.js', 'FastAPI', 'MongoDB Atlas', 'OCR'],
    github: 'https://github.com/AdharshaJP/finote-ai',
    live: 'https://finote-ai.vercel.app/',
    image: '/projects/finote-ai.png',
    featured: true,
  },
  {
    number: '03',
    title: 'News4me — Personalized Daily Newspaper',
    category: 'Full-Stack / AI',
    description: 'A personalized news platform designed around finite daily editions, interest-based recommendations, and community discussions.',
    tech: ['React', 'Node.js', 'PostgreSQL', 'pgvector', 'AI/RAG'],
    image: '/projects/news4me.png',
    featured: true,
  },
  {
    number: '05',
    title: 'EasyDoc — Telemedicine Platform',
    category: 'Full-Stack',
    description: 'A full-stack telemedicine platform for real-time doctor–patient appointment booking with distributed concurrency control, async event processing, and observability.',
    tech: ['Node.js', 'React', 'Concurrency Control', 'Observability'],
    github: 'https://github.com/AdharshaJP/easydoc-telemedicine',
    image: '/projects/easydoc.png',
    fit: 'contain', // show the whole screenshot instead of cropping it
  },
  {
    number: '07',
    title: 'Intrusion Detection System',
    category: 'Security / ML',
    description: 'A hybrid intrusion detection system combining signature-based and anomaly-based detection, using a Random Forest classifier with 99.87% accuracy.',
    tech: ['Python', 'Random Forest', 'Signature-Based Detection', 'Anomaly Detection'],
    github: 'https://github.com/AdharshaJP/Intrusion-detection-system',
    image: '/projects/intrusion.png',
  },
  {
    number: '09',
    title: 'Brain Tumor Detection',
    category: 'AI / ML',
    description: 'A deep learning system that classifies MRI scans across four tumor types via a trained CNN, exposed through a FastAPI backend and a simple web interface.',
    tech: ['Python', 'FastAPI', 'CNN', 'Deep Learning'],
    github: 'https://github.com/AdharshaJP/brain-tumor-detection',
    image: '/projects/detection.png',
  },
  {
    number: '11',
    title: 'AI Talent Intelligence — Explainable Candidate Ranking',
    category: 'AI / NLP',
    description: 'An explainable candidate-ranking system that scores and ranks job applicants with transparent, interpretable reasoning instead of black-box scoring.',
    tech: ['Python', 'Explainable AI', 'Candidate Ranking'],
    github: 'https://github.com/AdharshaJP/AI-Talent-Intelligence-Explainable-Candidate-Ranking-System',
    image: '/projects/resume.png',
  },
  {
    number: '13',
    title: 'IoT Smart Solar Panel & Rainwater Harvesting System',
    category: 'IoT / Hardware',
    description: 'An IoT-based system that protects solar panels and automates rainwater harvesting through embedded sensor control.',
    tech: ['C++', 'IoT', 'Embedded Systems'],
    image: '/projects/iot.jpeg',
    github: 'https://github.com/AdharshaJP/IoT-Based-Smart-Solar-Panel-Protection-Rainwater-Harvesting-System',
  },
];

const PROJECT_COLORS = ['#ff3d8b', '#ffb347', '#7dd3ff', '#9b7bff', '#ff7a59', '#7df0c4'];
export const PROJECTS = PROJECT_LIST.map((p, i) => {
  const [name, subtitle] = p.title.split(' — ');
  return { ...p, name, subtitle, color: PROJECT_COLORS[i % PROJECT_COLORS.length] };
});
