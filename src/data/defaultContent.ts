import type {
  InstructorQuestion,
  NewsItem,
  PortalContentPayload,
  PortalSiteInfo,
  SessionResource,
  TimetableSession,
  TrainingTrack,
} from '../types/portal';

export const DEFAULT_SITE_INFO: PortalSiteInfo = {
  bannerVisible: true,
  bannerText: {
    fr: 'Nouveau — Atelier Pratique « IA & Cybersécurité OWASP Top 10:2025 » ouvert aux stagiaires ce jeudi à 14h30 (Salle INDH).',
    ar: 'جديد — ورشة تطبيقية حول «الذكاء الاصطناعي والأمن السيبراني OWASP Top 10:2025» مفتوحة للمتدربين يوم الخميس الساعة 14:30 (قاعة المبادرة).',
  },
  heroEyebrow: {
    fr: 'INDH Préfecture El Fida - Mers Sultan · Fondation Ibdaa · Formation 100% Gratuite',
    ar: 'المبادرة الوطنية للتنمية البشرية عمالة الفداء مرس السلطان · مؤسسة إبداع · التكوين بالمجان 100%',
  },
  heroTitle: {
    fr: 'Des formations pour aujourd’hui, des compétences pour demain.',
    ar: 'تكوينات لليوم، مهارات للغد — نكوّنو اليوم لبني الغد الرقمي.',
  },
  heroSubtitle: {
    fr: 'Portail officiel de l’Académie des Métiers Digitaux — Arrondissement 20, Hay Kréïkoua, Casablanca. Actualités du centre, filières certifiantes et accès sécurisé à vos ressources de séance.',
    ar: 'البوابة الرسمية لأكاديمية المهن الرقمية — المقاطعة 20 حي قريعكوعة، عمالة الفداء مرس السلطان، الدار البيضاء. مستجدات المركز، تخصصات مهنية، وفضاء آمن لدروس وموارد الحصص.',
  },
  address: {
    fr: 'Arrondissement 20, Hay Kréïkoua — Préfecture El Fida, Casablanca',
    ar: 'المقاطعة 20 حي قريعكوعة — عمالة مقاطعات الفداء مرس السلطان، الدار البيضاء',
  },
  phone: '07 27 49 82 86',
  email: 'academiemetierdigitataux@gmail.com',
  traineesCountLabel: {
    fr: '250+ Stagiaires',
    ar: '+250 متدرباً',
  },
};

export const DEFAULT_TRACKS: TrainingTrack[] = [
  {
    id: 'web-dev',
    code: 'DEV-01',
    modulesCount: 14,
    hoursCount: 280,
    schedule: {
      fr: 'Lun · Mer · Ven — 09h00 à 13h00',
      ar: 'الإثنين · الأربعاء · الجمعة — 09:00 إلى 13:00',
    },
    format: {
      fr: 'Présentiel & En ligne',
      ar: 'حضوري وعن بُعد',
    },
    title: {
      fr: 'Développement Web Full-Stack',
      ar: 'تطوير الويب المتكامل (Full-Stack)',
    },
    summary: {
      fr: 'HTML5 sémantique, Tailwind CSS, TypeScript, React, API REST Node.js et accessibilité WCAG 2.1.',
      ar: 'تصميم واجهات الويب الحديثة، TypeScript، React، واجهات برمجة التطبيقات Node.js ومعايير الولوجيات.',
    },
    outcomes: [
      { fr: 'Applications React modulaires & accessibles', ar: 'تطبيقات React متجاوبة وسهلة الولوج' },
      { fr: 'Sécurisation des API & bases de données', ar: 'تأمين واجهات البرمجة وقواعد البيانات' },
    ],
    room: { fr: 'Labo Numérique A1', ar: 'المختبر الرقمي A1' },
  },
  {
    id: 'cybersecurity',
    code: 'SEC-02',
    modulesCount: 12,
    hoursCount: 240,
    schedule: {
      fr: 'Mar · Jeu — 14h00 à 18h00',
      ar: 'الثلاثاء · الخميس — 14:00 إلى 18:00',
    },
    format: {
      fr: 'Labo Présentiel',
      ar: 'مختبر حضوري',
    },
    title: {
      fr: 'Cybersécurité & Défense Applicative',
      ar: 'الأمن السيبراني وحماية التطبيقات',
    },
    summary: {
      fr: 'Référentiel OWASP Top 10:2025, sécurité réseau, analyse de journaux et durcissement web.',
      ar: 'معيار OWASP Top 10:2025، أمن الشبكات، تحليل السجلات وتحصين تطبيقات الويب.',
    },
    outcomes: [
      { fr: 'Audit applicatif & contrôle d’accès', ar: 'تدقيق التطبيقات وضبط الصلاحيات' },
      { fr: 'Réponse aux incidents & journalisation', ar: 'الاستجابة للحوادث ومراقبة السجلات' },
    ],
    room: { fr: 'Labo Cyber S2', ar: 'مختبر الأمن السيبراني S2' },
  },
  {
    id: 'digital-marketing',
    code: 'MKT-03',
    modulesCount: 10,
    hoursCount: 180,
    schedule: {
      fr: 'Lun · Jeu — 09h30 à 12h30',
      ar: 'الإثنين · الخميس — 09:30 إلى 12:30',
    },
    format: {
      fr: 'Hybride',
      ar: 'تكوين هجين',
    },
    title: {
      fr: 'Marketing Digital & Contenu',
      ar: 'التسويق الرقمي وصناعة المحتوى',
    },
    summary: {
      fr: 'Stratégie éditoriale bilingue, SEO local, campagnes sociales et mesure de performance.',
      ar: 'الاستراتيجية التحريرية ثنائية اللغة، تحسين محركات البحث، والحملات الرقمية.',
    },
    outcomes: [
      { fr: 'Plans médias adaptés aux PME locales', ar: 'خطط تسويقية ملائمة للمقاولات المحلية' },
      { fr: 'Analyse ROI & tableaux d’acquisition', ar: 'قياس الأداء ومؤشرات الاستقطاب' },
    ],
    room: { fr: 'Salle B1', ar: 'القاعة B1' },
  },
  {
    id: 'graphic-design',
    code: 'DES-04',
    modulesCount: 12,
    hoursCount: 220,
    schedule: {
      fr: 'Mar · Ven — 09h00 à 13h00',
      ar: 'الثلاثاء · الجمعة — 09:00 إلى 13:00',
    },
    format: {
      fr: 'Studio Présentiel',
      ar: 'استوديو حضوري',
    },
    title: {
      fr: 'Design Graphique, Arts & Infographie',
      ar: 'التصميم الجرافيكي والفنون الرقمية',
    },
    summary: {
      fr: 'Identité visuelle, prototypage UI/UX sous Figma, typographie arabe/latine et design accessible.',
      ar: 'الهوية البصرية، تصميم واجهات المستخدم Figma، والخط العربي واللاتيني المتناسق.',
    },
    outcomes: [
      { fr: 'Chartes graphiques & systèmes visuels', ar: 'دلائل الهوية البصرية وأنظمة التصميم' },
      { fr: 'Maquettes interactives centrées usager', ar: 'نماذج تفاعلية تراعي تجربة المستخدم' },
    ],
    room: { fr: 'Studio Créatif C1', ar: 'الاستوديو الإبداعي C1' },
  },
  {
    id: 'ecommerce',
    code: 'ECM-05',
    modulesCount: 10,
    hoursCount: 190,
    schedule: {
      fr: 'Mer · Sam — 14h00 à 17h30',
      ar: 'الأربعاء · السبت — 14:00 إلى 17:30',
    },
    format: {
      fr: 'Présentiel & En ligne',
      ar: 'حضوري وعن بُعد',
    },
    title: {
      fr: 'Commerce Électronique & Entrepreneuriat',
      ar: 'التجارة الإلكترونية وريادة الأعمال',
    },
    summary: {
      fr: 'Lancement de boutiques en ligne, paiements sécurisés, logistique et gestion coopérative.',
      ar: 'إطلاق المتاجر الإلكترونية، تأمين المعاملات، اللوجستيك ومواكبة التعاونيات.',
    },
    outcomes: [
      { fr: 'Catalogue produit & tunnel de conversion', ar: 'إدارة الكتالوج ومسار الشراء الرقمي' },
      { fr: 'Modèle économique & conformité client', ar: 'نموذج العمل وحماية معطيات الزبناء' },
    ],
    room: { fr: 'Salle A2', ar: 'القاعة A2' },
  },
  {
    id: 'data-analytics',
    code: 'DAT-06',
    modulesCount: 11,
    hoursCount: 210,
    schedule: {
      fr: 'Lun · Mer — 14h30 à 18h00',
      ar: 'الإثنين · الأربعاء — 14:30 إلى 18:00',
    },
    format: {
      fr: 'Hybride',
      ar: 'تكوين هجين',
    },
    title: {
      fr: 'Analyse de Données & Tableaux de Bord',
      ar: 'تحليل البيانات ولوحات القيادة',
    },
    summary: {
      fr: 'Structuration de données, SQL, visualisation décisionnelle et qualité de l’information.',
      ar: 'هيكلة المعطيات، لغة SQL، التصور البياني للبيانات وجودة المعلومات.',
    },
    outcomes: [
      { fr: 'Nettoyage & modélisation de jeux de données', ar: 'تنظيف ونمذجة قواعد البيانات' },
      { fr: 'Rapports interactifs orientés décision', ar: 'تقارير تفاعلية لدعم اتخاذ القرار' },
    ],
    room: { fr: 'Labo Data D2', ar: 'مختبر البيانات D2' },
  },
];

export const DEFAULT_NEWS: NewsItem[] = [
  {
    id: 'news-owasp-workshop',
    category: 'workshops',
    status: 'new',
    dateISO: '2026-12-10',
    dateLabel: { fr: '10 Déc 2026 · 14h30', ar: '10 دجنبر 2026 · 14:30' },
    roomOrLocation: { fr: 'Salle Conférences INDH', ar: 'قاعة الندوات - المبادرة' },
    title: {
      fr: 'Atelier Pratique : IA & Cybersécurité OWASP Top 10:2025',
      ar: 'ورشة تطبيقية: الذكاء الاصطناعي والأمن السيبراني OWASP Top 10:2025',
    },
    summary: {
      fr: 'Session pratique dédiée à la prévention des injections, au contrôle d’accès A01 et à la sécurisation des interfaces modernes.',
      ar: 'حصة تطبيقية موجهة للوقاية من ثغرات الحقن، ضبط الصلاحيات A01 وتأمين واجهات الويب الحديثة.',
    },
    details: {
      fr: 'Animé conjointement par les formateurs de la filière Cybersécurité et Développement Web, cet atelier permet aux stagiaires d’auditer une application React/TypeScript réelle selon les dix risques majeurs OWASP 2025.',
      ar: 'تؤطر هذه الورشة بشكل مشترك من طرف مكوني تخصصي الأمن السيبراني وتطوير الويب، وتمكن المتدربين من تدقيق تطبيق ويب فعلي وفق أحدث معايير OWASP 2025.',
    },
    highlights: [
      {
        fr: 'Contrôle d’accès par rôle (A01) & validation stricte des URL externes',
        ar: 'التحقق من الصلاحيات حسب الدور (A01) وفحص الروابط الخارجية',
      },
      {
        fr: 'Protection contre les injections (A05) et gestion sûre des sessions (A07)',
        ar: 'الحماية من ثغرات الحقن (A05) وتدبير الجلسات بأمان (A07)',
      },
    ],
    instructor: 'Pr. Karim Benjelloun & Pr. Salma El Amrani',
    imageUrl: '/assets/aistudio/Screenshot_2026-12-07_at_10-56-53__6__Instagram_f77e0b2e.png',
  },
  {
    id: 'news-midterm-exams',
    category: 'exams',
    status: 'upcoming',
    dateISO: '2026-12-17',
    dateLabel: { fr: '17–21 Déc 2026', ar: '17–21 دجنبر 2026' },
    roomOrLocation: { fr: 'Labos A1, S2 & Studio C1', ar: 'المختبرات A1 و S2 والاستوديو C1' },
    title: {
      fr: 'Calendrier des évaluations pratiques de mi-parcours',
      ar: 'الجدولة الزمنية للتقييمات التطبيقية لنصف المسار',
    },
    summary: {
      fr: 'Soutenance des mini-projets par groupe et vérification des livrables sur l’Espace Étudiant.',
      ar: 'مناقشة المشاريع المصغرة حسب الأفواج والتحقق من إيداع الأعمال عبر فضاء الطالب.',
    },
    details: {
      fr: 'Les évaluations portent sur des cas pratiques réels liés à l’écosystème économique d’El Fida Mers Sultan.',
      ar: 'ترتكز التقييمات على حالات تطبيقية مرتبطة بالنسيج الاقتصادي المحلي بالفداء مرس السلطان.',
    },
    highlights: [
      {
        fr: 'Présentation orale bilingue de 10 minutes + 5 minutes de questions',
        ar: 'عرض شفهي مدته 10 دقائق يليه نقاش تقني لمدة 5 دقائق',
      },
      {
        fr: 'Critères d’accessibilité et d’ergonomie intégrés à la notation',
        ar: 'احتساب معايير الولوجيات وسهولة الاستخدام ضمن سلم التنقيط',
      },
    ],
    instructor: 'Commission Pédagogique Fondation Ibdaa',
    imageUrl: '/assets/aistudio/Screenshot_2026-12-07_at_10-56-28__6__Instagram_bf109f3b.png',
  },
  {
    id: 'news-session-charter',
    category: 'campus',
    status: 'ongoing',
    dateISO: '2026-12-04',
    dateLabel: { fr: 'Mis à jour · Déc 2026', ar: 'مُحدّث · دجنبر 2026' },
    roomOrLocation: { fr: 'Préfecture El Fida · Hay Kréïkoua', ar: 'عمالة الفداء · حي قريعكوعة' },
    title: {
      fr: 'Règlement intérieur & guide des ressources des séances',
      ar: 'النظام الداخلي ودليل استغلال موارد الحصص التكوينية',
    },
    summary: {
      fr: 'Nouvelles modalités d’accès aux postes informatiques, charte d’assiduité INDH et téléchargement des supports.',
      ar: 'تنظيم الولوج إلى قاعات الحواسيب، ميثاق المواظبة للمبادرة الوطنية وكيفية تحميل الدعامات.',
    },
    details: {
      fr: 'Chaque séance dispose désormais de supports structurés par semaine dans l’Espace Étudiant. La présence minimale requise pour la certification INDH / Fondation Ibdaa est fixée à 85%.',
      ar: 'أصبحت كل حصة مزودة بدعامات أسبوعية مرتبة داخل فضاء الطالب. حُددت نسبة المواظبة الدنيا للحصول على شهادة التكوين في 85%.',
    },
    highlights: [
      {
        fr: 'Horaires d’ouverture du centre : Lundi au Samedi, 08h30 à 18h30',
        ar: 'أوقات عمل المركز: من الإثنين إلى السبت، من 08:30 إلى 18:30',
      },
    ],
    instructor: 'Direction du Centre El Fida Mers Sultan',
    imageUrl: '/assets/aistudio/Screenshot_2026-12-07_at_10-56-37__6__Instagram_2170d8c3.png',
  },
  {
    id: 'news-hackathon-casablanca',
    category: 'workshops',
    status: 'upcoming',
    dateISO: '2026-12-26',
    dateLabel: { fr: '26–27 Déc 2026', ar: '26–27 دجنبر 2026' },
    roomOrLocation: { fr: 'Pôle Innovation El Fida', ar: 'قطب الابتكار الفداء' },
    title: {
      fr: 'Hackathon Territorial : Solutions Digitales pour les Artisans',
      ar: 'هاكاثون محلي: حلول رقمية لدعم الصناع والتجار المحليين',
    },
    summary: {
      fr: '48 heures de co-création réunissant développeurs, designers et profils e-commerce de l’académie.',
      ar: '48 ساعة من الابتكار المشترك تجمع المطورين والمصممين ومتدربي التجارة الإلكترونية.',
    },
    details: {
      fr: 'Les équipes pluridisciplinaires concevront des vitrines numériques accessibles et sécurisées pour les coopératives et artisans du quartier Habous et El Fida.',
      ar: 'ستعمل فرق متعددة التخصصات على تصميم منصات رقمية ميسرة وآمنة لفائدة التعاونيات والصناع التقليديين بحي الأحباس والفداء.',
    },
    highlights: [
      {
        fr: 'Équipes mixtes de 4 stagiaires issues de 3 filières différentes',
        ar: 'فرق مختلطة من 4 متدربين من 3 تخصصات متكاملة',
      },
    ],
    instructor: 'Cellule Entrepreneuriat Fondation Ibdaa',
    imageUrl: '/assets/aistudio/snapshot_f6e56c08.jpg',
  },
];

export const DEFAULT_RESOURCES: SessionResource[] = [
  {
    id: 'res-sec-01',
    trackId: 'cybersecurity',
    week: 'S04',
    type: 'pdf',
    title: {
      fr: 'Guide Pratique OWASP Top 10:2025 — Contrôle d’accès & Validation',
      ar: 'الدليل التطبيقي لمعيار OWASP Top 10:2025 — ضبط الصلاحيات والتحقق',
    },
    description: {
      fr: 'Support illustré couvrant A01:2025 (Broken Access Control), A05 (Injection) et A09 (Logging).',
      ar: 'دعامة مصورة تشرح ثغرات ضبط الصلاحيات A01 والحقن A05 وسجلات المراقبة A09.',
    },
    durationOrSize: 'PDF · 2.4 MB',
    codePreview: `// A01:2025 — Vérification explicite du rôle avant action\nexport function canAccessAdminPanel(role: UserRole): boolean {\n  return role === 'admin';\n}`,
    updatedAt: '2026-12-05',
  },
  {
    id: 'res-sec-02',
    trackId: 'cybersecurity',
    week: 'S04',
    type: 'link',
    title: {
      fr: 'Référentiel Officiel OWASP Top 10 (Portail Sécurisé)',
      ar: 'المرجع الرسمي لـ OWASP Top 10 (رابط آمن)',
    },
    description: {
      fr: 'Documentation officielle vérifiée sur liste blanche HTTPS.',
      ar: 'الوثائق الرسمية المعتمدة عبر رابط HTTPS موثوق.',
    },
    durationOrSize: 'HTTPS · Vérifié',
    safeUrl: 'https://owasp.org/Top10/',
    updatedAt: '2026-12-04',
  },
  {
    id: 'res-web-01',
    trackId: 'web-dev',
    week: 'S04',
    type: 'lab',
    title: {
      fr: 'TP React & Accessibilité RTL/LTR : Composants Bilingues',
      ar: 'تطبيق عملي React والولوجيات: بناء مكونات ثنائية اللغة RTL/LTR',
    },
    description: {
      fr: 'Exercice guidé sur la gestion des attributs lang/dir, la navigation clavier et les modales ARIA.',
      ar: 'تمرين موجه حول ضبط خصائص اللغة والاتجاه والتنقل عبر لوحة المفاتيح ونوافذ الحوار.',
    },
    durationOrSize: 'TP · 90 min',
    codePreview: `useEffect(() => {\n  document.documentElement.lang = lang;\n  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';\n}, [lang]);`,
    updatedAt: '2026-12-06',
  },
  {
    id: 'res-web-02',
    trackId: 'web-dev',
    week: 'S03',
    type: 'link',
    title: {
      fr: 'MDN Web Docs — Guide complet d’accessibilité ARIA',
      ar: 'موسوعة MDN — الدليل الشامل للولوجيات ARIA',
    },
    description: {
      fr: 'Ressource de référence pour les rôles sémantiques, aria-live et gestion du focus.',
      ar: 'مرجع أساسي لفهم الأدوار الدلالية وإشعارات القارئ الصوتي وإدارة التركيز.',
    },
    durationOrSize: 'HTTPS · MDN',
    safeUrl: 'https://developer.mozilla.org/fr/docs/Web/Accessibility/ARIA',
    updatedAt: '2026-12-01',
  },
  {
    id: 'res-des-01',
    trackId: 'graphic-design',
    week: 'S04',
    type: 'assignment',
    title: {
      fr: 'Livrable : Maquette Bilingue d’une Vitrine Artisanale Casablancais',
      ar: 'مشروع تطبيقي: تصميم واجهة ثنائية اللغة لتعاونية حرفية بالدار البيضاء',
    },
    description: {
      fr: 'Concevoir un système typographique associant Plus Jakarta Sans et Cairo avec contraste WCAG AA.',
      ar: 'إعداد نظام خطي يجمع بين Plus Jakarta Sans و Cairo مع احترام معايير التباين WCAG AA.',
    },
    durationOrSize: 'Échéance · 15 Déc',
    updatedAt: '2026-12-03',
  },
  {
    id: 'res-mkt-01',
    trackId: 'digital-marketing',
    week: 'S03',
    type: 'pdf',
    title: {
      fr: 'Stratégie de Contenu Local & Référencement Bilingue',
      ar: 'استراتيجية المحتوى المحلي وتحسين الظهور ثنائي اللغة',
    },
    description: {
      fr: 'Méthodologie de rédaction orientée intention de recherche au Maroc (FR/AR) et calendrier éditorial.',
      ar: 'منهجية صياغة المحتوى الرقمي الملائم للسوق المغربي بالفرنسية والعربية.',
    },
    durationOrSize: 'PDF · 1.8 MB',
    updatedAt: '2026-11-29',
  },
  {
    id: 'res-ecm-01',
    trackId: 'ecommerce',
    week: 'S04',
    type: 'assignment',
    title: {
      fr: 'Étude de Cas : Tunnel de Commande & Confiance Client',
      ar: 'دراسة حالة: مسار الطلب الرقمي وتعزيز ثقة الزبون',
    },
    description: {
      fr: 'Structurer les mentions légales, la transparence des prix en MAD et la sécurité des formulaires.',
      ar: 'هيكلة البيانات القانونية، وضوح الأسعار بالدرهم وتأمين استمارات الطلب.',
    },
    durationOrSize: 'Échéance · 18 Déc',
    updatedAt: '2026-12-02',
  },
  {
    id: 'res-dat-01',
    trackId: 'data-analytics',
    week: 'S04',
    type: 'lab',
    title: {
      fr: 'TP SQL Paramétré & Nettoyage de Données de Suivi',
      ar: 'تمرين عملي: استعلامات SQL الآمنة وتنظيف بيانات التتبع',
    },
    description: {
      fr: 'Atelier pratique sur les requêtes préparées et le calcul des taux d’insertion par cohorte.',
      ar: 'ورشة حول الاستعلامات المحمية وحساب مؤشرات الإدماج المهني حسب الأفواج.',
    },
    durationOrSize: 'TP · 75 min',
    codePreview: `SELECT track_code, COUNT(*) AS trainees_count\nFROM enrollments\nWHERE cohort_year = $1\nGROUP BY track_code;`,
    updatedAt: '2026-12-05',
  },
];

export const DEFAULT_TIMETABLE: TimetableSession[] = [
  {
    id: 'tt-1',
    trackId: 'cybersecurity',
    dayLabel: { fr: 'Jeudi 10 Déc', ar: 'الخميس 10 دجنبر' },
    timeRange: '14:30 — 17:30',
    room: { fr: 'Salle Conférences INDH', ar: 'قاعة الندوات - المبادرة' },
    instructor: 'Pr. Karim Benjelloun',
    topic: {
      fr: 'Atelier Pratique OWASP Top 10:2025 & Audit de Session',
      ar: 'ورشة تطبيقية: معيار OWASP Top 10:2025 وتدقيق الجلسات',
    },
    mode: 'in-person',
  },
  {
    id: 'tt-2',
    trackId: 'web-dev',
    dayLabel: { fr: 'Vendredi 11 Déc', ar: 'الجمعة 11 دجنبر' },
    timeRange: '09:00 — 13:00',
    room: { fr: 'Labo Numérique A1', ar: 'المختبر الرقمي A1' },
    instructor: 'Pr. Salma El Amrani',
    topic: {
      fr: 'Architecture TypeScript, Accessibilité Clavier & Tests',
      ar: 'هندسة TypeScript، الولوجيات عبر لوحة المفاتيح والاختبارات',
    },
    mode: 'hybrid',
  },
  {
    id: 'tt-3',
    trackId: 'graphic-design',
    dayLabel: { fr: 'Vendredi 11 Déc', ar: 'الجمعة 11 دجنبر' },
    timeRange: '09:00 — 13:00',
    room: { fr: 'Studio Créatif C1', ar: 'الاستوديو الإبداعي C1' },
    instructor: 'Pr. Youssef Tazi',
    topic: {
      fr: 'Systèmes de Design Bilingues & Prototypage Figma',
      ar: 'أنظمة التصميم ثنائية اللغة والنماذج التفاعلية عبر Figma',
    },
    mode: 'in-person',
  },
  {
    id: 'tt-4',
    trackId: 'data-analytics',
    dayLabel: { fr: 'Samedi 12 Déc', ar: 'السبت 12 دجنبر' },
    timeRange: '10:00 — 13:00',
    room: { fr: 'Labo Data D2', ar: 'مختبر البيانات D2' },
    instructor: 'Pr. Nadia Chraïbi',
    topic: {
      fr: 'Tableaux de bord décisionnels & Indicateurs INDH',
      ar: 'لوحات القيادة التحليلية ومؤشرات التتبع',
    },
    mode: 'hybrid',
  },
];

export const DEFAULT_QUESTIONS: InstructorQuestion[] = [
  {
    id: 'q-init-1',
    authorName: 'Amina E.',
    trackId: 'cybersecurity',
    subject: 'Validation des URL externes (OWASP A01)',
    message:
      'Faut-il bloquer les liens HTTP non chiffrés même pour des supports documentaires ?',
    createdAt: '06/12/2026 · 11:20',
    status: 'answered',
  },
];

export const DEFAULT_PORTAL_CONTENT: PortalContentPayload = {
  news: DEFAULT_NEWS,
  tracks: DEFAULT_TRACKS,
  resources: DEFAULT_RESOURCES,
  timetable: DEFAULT_TIMETABLE,
  siteInfo: DEFAULT_SITE_INFO,
};
