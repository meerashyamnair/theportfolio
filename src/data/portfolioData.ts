export interface SkillCategory {
  id: string;
  label: string;
  items: string[];
}

export interface ProjectItem {
  id: string;
  number: string;
  title: string;
  status?: string;
  domain: string;
  technologies: string[];
  description: string;
  features: string[];
  pipeline?: string[];
}

export interface ExperienceItem {
  id: string;
  organization: string;
  role: string;
  period: string;
  location: string;
  highlights: string[];
}

export interface EducationItem {
  institution: string;
  degree: string;
  period: string;
  metric: string;
  coursework?: string[];
}

export interface CertificationItem {
  title: string;
  issuer: string;
}

export interface FavoriteMovie {
  title: string;
  year: string;
  posterUrl: string;
}

export interface FavoriteAlbum {
  title: string;
  artist: string;
  coverUrl: string;
  previewTrack?: string;
  previewUrl?: string;
  labelColor?: string;
  labelAccent?: string;
}

export interface FavoriteBook {
  id: string;
  title: string;
  author: string;
  coverUrl: string;
  spineColor: string;
  textColor?: string;
  thickness?: number;
  heightOffset?: number;
  quote?: string;
  description?: string;
}

export const PROFILE = {
  name: 'MEERA S NAIR',
  role: 'Computer Science & Engineering Student',
  tagline: 'The world is merciless, and its also very beautiful.',
  supportingText:
    'A Computer Science student passionate about AI-assisted applications, full-stack development, database-driven systems, and human-centered software design.',
  college: 'Saintgits College of Engineering',
  cgpa: 'CGPA: 9.3/10',
  focusStack: 'Python | Java | Full-Stack Development',
  email: 'meerasn.csb2428@saintgits.org',
  phone: '+91 8590313923',
  linkedin: 'https://linkedin.com/in/meerashyamnair',
  github: 'https://github.com/meerashyamnair',
  location: 'Kottayam, Kerala, India',
};

export const ABOUT_PARAGRAPHS = [
  "I'm a Computer Science and Engineering student at Saintgits College of Engineering with a strong foundation in programming, software development, and database systems.",
  'I enjoy building practical applications that solve real-world problems, particularly in artificial intelligence, productivity, education, and collaborative systems.',
  'My interests lie in intelligent software design, backend architecture, database optimization, and creating technology that adapts to people rather than the other way around.',
];

export const ABOUT_PILLARS = [
  {
    code: '01',
    title: 'Intelligent Systems',
    detail: 'AI-assisted workflows, predictive spoilage modeling, and context-aware study companions.',
  },
  {
    code: '02',
    title: 'Backend & Data',
    detail: 'Normalized relational schemas, optimized SQL retrieval, and modular system pipelines.',
  },
  {
    code: '03',
    title: 'Human-Centered Design',
    detail: 'Accessibility-first interfaces engineered for cognitive ease and real-world clarity.',
  },
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'languages',
    label: 'Programming Languages',
    items: ['Python', 'Java', 'C', 'PHP', 'HTML', 'CSS'],
  },
  {
    id: 'web-db',
    label: 'Web & Database',
    items: [
      'Full-Stack Web Development',
      'SQL',
      'Relational Schema Design',
      'Query Optimization',
    ],
  },
  {
    id: 'core-cs',
    label: 'Core Computer Science',
    items: [
      'Data Structures',
      'Object-Oriented Programming',
      'DBMS',
      'Algorithm Design',
      'Software Development Fundamentals',
    ],
  },
  {
    id: 'ai-data',
    label: 'AI & Data',
    items: [
      'AI-Assisted Application Design',
      'Data-Driven Logic',
      'Predictive System Concepts',
    ],
  },
  {
    id: 'tools',
    label: 'Tools',
    items: ['VS Code', 'Git', 'GitHub', 'Figma (Basics)', 'MS Office'],
  },
];

export const SOFT_SKILLS = [
  'Problem Solving',
  'Team Collaboration',
  'Communication',
  'Time Management',
  'Creative Thinking',
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'adhd-productivity',
    number: '01',
    title: 'ADHD Assistive Productivity Application',
    status: 'Ongoing',
    domain: 'Cognitive Support · Accessibility',
    technologies: ['Java', 'AI Integration', 'UX-Driven Design', 'Productivity Systems'],
    description:
      'A Java-based cognitive support application designed for individuals with ADHD and executive function challenges, targeting task initiation, time blindness, and routine adherence.',
    features: [
      'Adaptive reminders calibrated to user behavior',
      'Habit tracking loops and focus-support features',
      'AI-powered study assistant with content summarization',
      'Personalized learning pathways for academic productivity',
      'Accessibility-first workflows that adapt to the user without rigid cognitive overload',
    ],
  },
  {
    id: 'food-shelf-life',
    number: '02',
    title: 'AI-Based Food Shelf Life Prediction System',
    domain: 'Predictive Modeling · Food Safety',
    technologies: ['Python', 'Predictive Modeling', 'Data-Driven Logic', 'Food Safety Systems'],
    description:
      'An intelligent prediction system that estimates food shelf life using environmental and chemical parameters to support safer storage decisions and reduce waste.',
    pipeline: [
      'Parameter Ingestion',
      'Spoilage Model Processing',
      'Shelf Life Output',
      'Decision Recommendation',
    ],
    features: [
      'Temperature, pH level, humidity, and food category inputs',
      'Data-driven spoilage estimation generating actionable timelines',
      'Food waste reduction and inventory management support',
      'Modular prediction pipeline for scalable, maintainable design',
      'Simulated household, commercial kitchen, and supply chain use cases',
    ],
  },
  {
    id: 'workload-tracker',
    number: '03',
    title: 'Collaborative Project Management & Workload Tracker',
    domain: 'Multi-User Systems · Coordination',
    technologies: ['Java', 'Multi-User Systems', 'Task Distribution', 'Real-Time Tracking'],
    description:
      'A multi-user application that intelligently distributes tasks among team members and monitors individual contributions in real time to improve team accountability.',
    features: [
      'Intelligent task allocation logic with workload balancing',
      'Real-time progress tracking and bottleneck surfacing',
      'Contribution monitoring and performance visibility',
      'Structured task assignment, status updates, and project health views',
    ],
  },
  {
    id: 'curriculum-navigator',
    number: '04',
    title: 'AI-Powered Academic Curriculum Navigator',
    domain: 'Database Systems · EdTech',
    technologies: ['DBMS', 'SQL', 'AI Integration', 'Educational Platform Design'],
    description:
      'A database-driven academic platform that enables students to explore university curricula filtered by institution, program, scheme, and semester.',
    features: [
      'University and institution filtering across programs and academic schemes',
      'Program and semester-based curriculum navigation',
      'AI-powered concise course summaries and interactive AI assistant',
      'Normalized relational database schema',
      'Optimized SQL queries for fast retrieval',
    ],
  },
  {
    id: 'bus-booking',
    number: '05',
    title: 'Smart Bus Ticket Booking & Management System',
    domain: 'Full-Stack Web · Operations',
    technologies: ['HTML', 'CSS', 'PHP', 'Full-Stack Web Development'],
    description:
      'A web-based bus ticket booking platform with dynamic seat selection, route filtering, and a comprehensive administrative management dashboard.',
    features: [
      'Dynamic seat selection and route filtering',
      'Real-time booking interface with clean UI design',
      'Admin dashboard for operational and route performance tracking',
      'Ticket sales and revenue tracking metrics',
      'End-to-end payment confirmation and ticket generation',
    ],
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'tedxsaintgits',
    organization: 'TEDxSaintgits',
    role: 'Media Team',
    period: 'June 2025 – Present',
    location: 'Saintgits College of Engineering, Kottayam, Kerala',
    highlights: [
      'Conceptualizing and creating digital content across platforms.',
      'Designing promotional posters and social media assets for event outreach.',
      'Producing short-form videos aligned with TEDx brand guidelines.',
      'Coordinating with event organizers to meet production deadlines.',
      'Maintaining consistent event branding and post-event digital archiving.',
    ],
  },
  {
    id: 'bvdata',
    organization: 'BVData Solutions',
    role: 'Python Intern',
    period: 'December 2025 – January 2026',
    location: 'Kottayam, Kerala, India (On-site)',
    highlights: [
      'Exposure to professional software development workflows and cross-functional collaboration.',
      'Python programming and data-handling scripting tasks under senior team guidance.',
      'Team collaboration, status reviews, and project management processes.',
      'Understanding software development lifecycle (SDLC) practices.',
      'Code review protocols, version management, and industry documentation standards.',
    ],
  },
];

export const EDUCATION: EducationItem[] = [
  {
    institution: 'Saintgits College of Engineering (Autonomous), Kerala',
    degree: 'B.Tech in Computer Science and Engineering',
    period: '2024 – 2028',
    metric: 'CGPA: 9.3/10',
    coursework: [
      'Data Structures & Algorithms',
      'Database Management Systems',
      'Object-Oriented Programming',
      'Computer Organization',
      'Discrete Mathematics',
    ],
  },
  {
    institution: 'NSS Higher Secondary School, Kidangoor, Kerala',
    degree: 'Higher Secondary Education – Biology Science',
    period: '2022 – 2024',
    metric: 'Score: 98.3%',
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  { title: 'Career Essentials in Generative AI', issuer: 'Microsoft & LinkedIn' },
  { title: 'Streamlining Your Work with Microsoft Copilot', issuer: 'Microsoft' },
  { title: 'Introduction to Artificial Intelligence', issuer: 'LinkedIn Learning' },
  { title: 'Ethics in the Age of Generative AI', issuer: 'LinkedIn Learning' },
  { title: 'Responsible AI: Applying AI Principles with Google Cloud', issuer: 'Google' },
  { title: 'Generative AI: The Evolution of Thoughtful Online Search', issuer: 'LinkedIn Learning' },
  { title: 'Learning Microsoft 365 Copilot for Work (2024)', issuer: 'LinkedIn Learning' },
  { title: 'What Is Generative AI?', issuer: 'LinkedIn Learning' },
];

export const ACHIEVEMENTS = [
  'Participant — ACM Student Chapter Bootcamp, Saintgits College of Engineering (problem-solving, programming, and teamwork)',
  'Participant — Tatva Workshop, Saintgits College of Engineering',
  'Participant — ACM Ideathon, Saintgits College of Engineering',
];

export const VOLUNTEERING = {
  role: 'NSS Volunteer — National Service Scheme',
  period: 'August 2024 – Present',
  location: 'Saintgits College of Engineering, Kottayam, Kerala',
  items: [
    'Community outreach initiatives',
    'Social welfare drives',
    'Campus-based service programs',
    'Awareness campaigns',
    'Cleanliness drives',
    'Team coordination and event management',
  ],
};

export const INTERESTS = [
  {
    title: 'Artificial Intelligence & Machine Learning',
    tag: 'AI / ML',
  },
  {
    title: 'Backend Architecture & REST API Design',
    tag: 'Systems',
  },
  {
    title: 'Database Optimization',
    tag: 'Data',
  },
  {
    title: 'Human-Centered Software Design',
    tag: 'Human UX',
  },
  {
    title: 'UI/UX-Focused Application Development',
    tag: 'Interface',
  },
  {
    title: 'Real-Time System Architecture',
    tag: 'Concurrency',
  },
];

/* =========================================================
   PERSONAL PAGE · MY FAVORITES (Easy to customize)
   Replace titles, years/artists, and image paths or URLs below.
   ========================================================= */
export const FAVORITE_MOVIES: FavoriteMovie[] = [
  {
    title: 'Iruvar',
    year: '1997',
    posterUrl: '/assets/favorites/iruvar.jpg',
  },
  {
    title: 'Dead Poets Society',
    year: '1989',
    posterUrl: '/assets/favorites/dead-poets-society.png',
  },
  {
    title: 'Dial M for Murder',
    year: '1954',
    posterUrl: '/assets/favorites/dial-m-for-murder.jpg',
  },
  {
    title: 'Project Hail Mary',
    year: '2026',
    posterUrl: '/assets/favorites/project-hail-mary.jpg',
  },
];

export const FAVORITE_ALBUMS: FavoriteAlbum[] = [
  {
    title: 'you seem pretty sad for a girl so in love',
    artist: 'Olivia Rodrigo',
    coverUrl: '/assets/favorites/album-olivia-rodrigo.jpg',
    previewTrack: 'the cure',
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/fe/10/4b/fe104b51-350e-0d09-1293-e8b1bb35c4a0/mzaf_12526264002329817464.plus.aac.p.m4a',
    labelColor: '#4a253d',
    labelAccent: '#f3e6cf',
  },
  {
    title: 'Harry Styles',
    artist: 'Harry Styles',
    coverUrl: '/assets/favorites/album-harry-styles.png',
    previewTrack: 'Sweet Creature',
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/41/01/18/41011809-5d2f-4fea-b8a2-b34a65a1e827/mzaf_9324748603234100318.plus.aac.p.m4a',
    labelColor: '#6b4c4b',
    labelAccent: '#f4ece4',
  },
  {
    title: 'For Your Eyez Only',
    artist: 'J. Cole',
    coverUrl: '/assets/favorites/album-for-your-eyez-only.jpg',
    previewTrack: 'Change',
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/ef/d7/d6/efd7d6db-6dec-1fa1-2ea8-eddc0b588ab9/mzaf_4186247589528513876.plus.aac.p.m4a',
    labelColor: '#2c3035',
    labelAccent: '#c4a477',
  },
  {
    title: 'Blonde',
    artist: 'Frank Ocean',
    coverUrl: '/assets/favorites/album-blonde.jpg',
    previewTrack: 'Self Control',
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/67/d5/18/67d5185e-37e4-3e36-d345-0e8075de0407/mzaf_12338821043527808523.plus.aac.p.m4a',
    labelColor: '#324b3a',
    labelAccent: '#efe9df',
  },
  {
    title: 'The Stranger',
    artist: 'Billy Joel',
    coverUrl: '/assets/favorites/album-the-stranger.jpg',
    previewTrack: 'Just the Way You Are',
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/da/a8/77/daa877a9-ea6a-5026-1462-708b22ad1419/mzaf_9295306610003421988.plus.aac.p.m4a',
    labelColor: '#4e1f22',
    labelAccent: '#f2e5cb',
  },
  {
    title: 'Graduation',
    artist: 'Kanye West',
    coverUrl: '/assets/favorites/album-graduation.jpg',
    previewTrack: 'Good Morning',
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/b5/53/34/b55334dc-45c3-dcc5-5b0c-b3e880b69785/mzaf_16441568084654417704.plus.aac.p.m4a',
    labelColor: '#482459',
    labelAccent: '#e8c47a',
  },
];

export const FAVORITE_BOOKS: FavoriteBook[] = [
  {
    id: 'silent-patient',
    title: 'The Silent Patient',
    author: 'Alex Michaelides',
    coverUrl: '/assets/favorites/book-silent-patient.jpg',
    spineColor: '#5c2123',
    textColor: '#f3e7d1',
    thickness: 56,
    heightOffset: 6,
    quote: 'Remember, love that doesn’t include honesty doesn’t deserve to be called love.',
  },
  {
    id: 'normal-people',
    title: 'Normal People',
    author: 'Sally Rooney',
    coverUrl: '/assets/favorites/book-normal-people.jpg',
    spineColor: '#6c7224',
    textColor: '#f7f3e3',
    thickness: 46,
    heightOffset: 12,
    quote: 'Life offers up these moments of joy despite everything.',
  },
  {
    id: 'the-bell-jar',
    title: 'The Bell Jar',
    author: 'Sylvia Plath',
    coverUrl: '/assets/favorites/book-bell-jar.jpg',
    spineColor: '#3a2234',
    textColor: '#f0dfec',
    thickness: 46,
    heightOffset: 14,
    quote: 'I took a deep breath and listened to the old brag of my heart. I am, I am, I am.',
  },
  {
    id: 'norwegian-wood',
    title: 'Norwegian Wood',
    author: 'Haruki Murakami',
    coverUrl: '/assets/favorites/book-norwegian-wood.jpg',
    spineColor: '#1f4434',
    textColor: '#f1ebe0',
    thickness: 50,
    heightOffset: 8,
    quote: 'If you only read the books that everyone else is reading, you can only think what everyone else is thinking.',
  },
  {
    id: 'song-of-achilles',
    title: 'The Song of Achilles',
    author: 'Madeline Miller',
    coverUrl: '/assets/favorites/book-song-of-achilles.jpg',
    spineColor: '#154756',
    textColor: '#f2d699',
    thickness: 54,
    heightOffset: 4,
    quote: 'He is half of my soul, as the poets say.',
  },
  {
    id: 'restore-me',
    title: 'Restore Me',
    author: 'Tahereh Mafi',
    coverUrl: '/assets/favorites/book-restore-me.jpg',
    spineColor: '#364550',
    textColor: '#eef4f7',
    thickness: 48,
    heightOffset: 10,
    quote: 'I cannot revert back to another version of myself. I will not shatter, not again, in the wake of an emotional earthquake.',
  },
  {
    id: 'prisoner-of-azkaban',
    title: 'Harry Potter and the Prisoner of Azkaban',
    author: 'J.K. Rowling',
    coverUrl: '/assets/favorites/book-prisoner-azkaban.jpg',
    spineColor: '#44245a',
    textColor: '#f4d390',
    thickness: 60,
    heightOffset: 0,
    quote: 'I solemnly swear that I am up to no good.',
  },
  {
    id: 'court-of-mist-and-fury',
    title: 'A Court of Mist and Fury',
    author: 'Sarah J. Maas',
    coverUrl: '/assets/favorites/book-acomaf.jpg',
    spineColor: '#163759',
    textColor: '#e8f1fa',
    thickness: 58,
    heightOffset: 2,
    quote: 'To the stars who listen—and the dreams that are answered.',
  },
  {
    id: 'seven-husbands-evelyn-hugo',
    title: 'The Seven Husbands of Evelyn Hugo',
    author: 'Taylor Jenkins Reid',
    coverUrl: '/assets/favorites/book-evelyn-hugo.jpg',
    spineColor: '#124a2e',
    textColor: '#f4ecd6',
    thickness: 56,
    heightOffset: 4,
    quote: 'Never let anyone make you feel ordinary.',
  },
  {
    id: 'daisy-jones-and-the-six',
    title: 'Daisy Jones & The Six',
    author: 'Taylor Jenkins Reid',
    coverUrl: '/assets/favorites/book-daisy-jones.jpg',
    spineColor: '#613127',
    textColor: '#f5eae0',
    thickness: 52,
    heightOffset: 8,
    quote: 'Passion is... it’s fire. And fire is great, man. But we’re made of water. Water is how we keep living. Water is what we need to survive.',
  },
  {
    id: 'hound-of-the-baskervilles',
    title: 'The Hound of the Baskervilles',
    author: 'Arthur Conan Doyle',
    coverUrl: '/assets/favorites/book-hound-baskervilles.jpg',
    spineColor: '#761b18',
    textColor: '#ecd08c',
    thickness: 54,
    heightOffset: 10,
    quote: 'The world is full of obvious things which nobody by any chance ever observes.',
  },
];
