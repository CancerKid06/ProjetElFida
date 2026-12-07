import type { Language } from '../types/portal';

export interface Translations {
  skipToContent: string;
  brandShort: string;
  brandFull: string;
  partnersLabel: string;
  navHome: string;
  navNews: string;
  navTracks: string;
  navStudent: string;
  navAdmin: string;
  langToggleLabel: string;
  studentCta: string;
  adminCta: string;
  bannerAction: string;
  bannerDismiss: string;
  heroImageCaption: string;
  kpis: {
    tracksLabel: string;
    traineesLabel: string;
    formatValue: string;
    formatLabel: string;
    accessValue: string;
    accessLabel: string;
  };
  newsSectionTitle: string;
  newsSectionSubtitle: string;
  newsSearchLabel: string;
  newsSearchPlaceholder: string;
  newsCategories: {
    all: string;
    workshops: string;
    exams: string;
    campus: string;
  };
  newsStatuses: {
    new: string;
    upcoming: string;
    ongoing: string;
  };
  newsReadMore: string;
  newsEmpty: string;
  newsModalClose: string;
  newsModalHighlights: string;
  newsModalInstructor: string;
  tracksSectionTitle: string;
  tracksSectionSubtitle: string;
  tracksViewCompact: string;
  tracksViewDetailed: string;
  tracksModulesUnit: string;
  tracksHoursUnit: string;
  tracksOpenResources: string;
  portalSectionTitle: string;
  portalSectionSubtitle: string;
  loginHeading: string;
  loginSubheading: string;
  loginEmailLabel: string;
  loginEmailPlaceholder: string;
  loginPasswordLabel: string;
  loginPasswordPlaceholder: string;
  showPassword: string;
  hidePassword: string;
  forgotPassword: string;
  forgotPasswordTitle: string;
  forgotPasswordBody: string;
  loginSubmit: string;
  loginInvalidEmail: string;
  loginInvalidPassword: string;
  loginWrongCredentials: string;
  loginLockoutMsg: string;
  registerTab: string;
  signInTab: string;
  registerNameLabel: string;
  registerNamePlaceholder: string;
  registerTrackLabel: string;
  registerSubmit: string;
  registerSuccess: string;
  adminClaimTitle: string;
  adminClaimDesc: string;
  adminClaimButton: string;
  workspaceSignOut: string;
  workspaceRoleStudent: string;
  workspaceRoleAdmin: string;
  workspaceCohort: string;
  workspaceAttendance: string;
  workspaceTabResources: string;
  workspaceTabTimetable: string;
  workspaceTabQuestions: string;
  resourcesFilterTrack: string;
  resourcesAllTracks: string;
  resourcesFilterWeek: string;
  resourcesAllWeeks: string;
  resourcesSearchPlaceholder: string;
  resourcesTypes: {
    all: string;
    pdf: string;
    lab: string;
    link: string;
    assignment: string;
  };
  resourcesMarkDone: string;
  resourcesDoneLabel: string;
  resourcesBookmark: string;
  resourcesBookmarked: string;
  resourcesPreviewBtn: string;
  resourcesSafeLinkBtn: string;
  resourcesEmpty: string;
  timetableHeading: string;
  timetableModeInPerson: string;
  timetableModeHybrid: string;
  questionsHeading: string;
  questionsSubheading: string;
  questionsSubjectLabel: string;
  questionsSubjectPlaceholder: string;
  questionsBodyLabel: string;
  questionsBodyPlaceholder: string;
  questionsSubmit: string;
  questionsSuccess: string;
  questionsValidationError: string;
  adminPanelTitle: string;
  adminPanelSubtitle: string;
  footerMission: string;
  footerAddressTitle: string;
  footerLinksTitle: string;
  footerCopyright: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  fr: {
    skipToContent: 'Aller au contenu principal',
    brandShort: 'Académie El Fida',
    brandFull: 'Académie des Métiers Digitaux — El Fida Mers Sultan',
    partnersLabel: 'INDH Préfecture El Fida - Mers Sultan · Fondation Ibdaa',
    navHome: 'Accueil',
    navNews: 'Actualités',
    navTracks: 'Formations',
    navStudent: 'Espace Étudiant',
    navAdmin: 'Administration',
    langToggleLabel: 'Changer de langue',
    studentCta: 'Espace Étudiant',
    adminCta: 'Panneau Admin',
    bannerAction: 'Voir le programme',
    bannerDismiss: 'Fermer l’annonce',
    heroImageCaption:
      'Rencontre & atelier au centre — Arrondissement 20, Hay Kréïkoua, Casablanca',
    kpis: {
      tracksLabel: 'Parcours certifiants actifs',
      traineesLabel: 'Jeunes accompagnés cette année',
      formatValue: 'Hybride',
      formatLabel: 'Sessions présentielles & en ligne',
      accessValue: 'Gratuit INDH',
      accessLabel: 'Financement intégral INDH & Ibdaa',
    },
    newsSectionTitle: 'Actualités & Infos du Centre',
    newsSectionSubtitle:
      'Suivez les ateliers pratiques, calendriers d’examens, notes de séance et annonces de la vie académique.',
    newsSearchLabel: 'Rechercher une actualité',
    newsSearchPlaceholder: 'Rechercher un atelier, examen, salle...',
    newsCategories: {
      all: 'Toutes',
      workshops: 'Ateliers & Séminaires',
      exams: 'Examens & Certifications',
      campus: 'Vie du Centre',
    },
    newsStatuses: {
      new: 'Nouveau',
      upcoming: 'À venir',
      ongoing: 'En cours',
    },
    newsReadMore: 'Consulter les détails',
    newsEmpty: 'Aucune actualité ne correspond à votre recherche.',
    newsModalClose: 'Fermer la fenêtre',
    newsModalHighlights: 'Points clés de la séance',
    newsModalInstructor: 'Encadrement',
    tracksSectionTitle: 'Nos Filières de Formation',
    tracksSectionSubtitle:
      'Parcours orientés projets concrets, encadrés par des formateurs praticiens et reliés aux ressources de l’Espace Étudiant.',
    tracksViewCompact: 'Normal (Compact)',
    tracksViewDetailed: 'Détaillé',
    tracksModulesUnit: 'modules',
    tracksHoursUnit: 'heures',
    tracksOpenResources: 'Ressources',
    portalSectionTitle: 'Espace Étudiant & Ressources de Séance',
    portalSectionSubtitle:
      'Connectez-vous par e-mail pour accéder à vos supports PDF, ateliers pratiques, emplois du temps et questions.',
    loginHeading: 'Connexion par E-mail',
    loginSubheading:
      'Accès sécurisé pour les stagiaires et l’administration du centre.',
    loginEmailLabel: 'Adresse e-mail',
    loginEmailPlaceholder: 'exemple@gmail.com',
    loginPasswordLabel: 'Mot de passe',
    loginPasswordPlaceholder: 'Saisissez votre mot de passe',
    showPassword: 'Afficher le mot de passe',
    hidePassword: 'Masquer le mot de passe',
    forgotPassword: 'Mot de passe oublié ?',
    forgotPasswordTitle: 'Réinitialisation de l’accès',
    forgotPasswordBody:
      'Pour réinitialiser votre mot de passe, veuillez contacter le secrétariat pédagogique à l’Arrondissement 20, Hay Kréïkoua ou appeler le 07 27 49 82 86.',
    loginSubmit: 'Se connecter',
    loginInvalidEmail: 'Veuillez saisir une adresse e-mail valide.',
    loginInvalidPassword: 'Le mot de passe doit contenir au moins 6 caractères.',
    loginWrongCredentials: 'Adresse e-mail ou mot de passe incorrect.',
    loginLockoutMsg:
      'Trop de tentatives échouées. Veuillez patienter quelques secondes.',
    registerTab: 'Créer un compte stagiaire',
    signInTab: 'Connexion',
    registerNameLabel: 'Nom complet',
    registerNamePlaceholder: 'Ex: Sara Benali',
    registerTrackLabel: 'Filière suivie',
    registerSubmit: 'Créer mon compte',
    registerSuccess: 'Compte créé et connecté.',
    adminClaimTitle: 'Initialisation du compte Administrateur',
    adminClaimDesc:
      'Aucun mot de passe administrateur n’est encore configuré sur le serveur. Définissez le mot de passe pour elfidaadmin01@gmail.com afin de sécuriser et verrouiller l’accès d’administration.',
    adminClaimButton: 'Activer le compte administrateur',
    workspaceSignOut: 'Déconnexion',
    workspaceRoleStudent: 'Stagiaire',
    workspaceRoleAdmin: 'Administrateur',
    workspaceCohort: 'Groupe',
    workspaceAttendance: 'Assiduité',
    workspaceTabResources: 'Ressources & TP',
    workspaceTabTimetable: 'Emploi du temps',
    workspaceTabQuestions: 'Questions au formateur',
    resourcesFilterTrack: 'Filière',
    resourcesAllTracks: 'Toutes les filières',
    resourcesFilterWeek: 'Semaine',
    resourcesAllWeeks: 'Toutes',
    resourcesSearchPlaceholder: 'Filtrer supports, TP, devoirs...',
    resourcesTypes: {
      all: 'Tous',
      pdf: 'Supports PDF',
      lab: 'TP & Code',
      link: 'Liens & Labs',
      assignment: 'Devoirs / Livrables',
    },
    resourcesMarkDone: 'Marquer terminé',
    resourcesDoneLabel: 'Terminé',
    resourcesBookmark: 'Enregistrer',
    resourcesBookmarked: 'Enregistré',
    resourcesPreviewBtn: 'Aperçu du contenu',
    resourcesSafeLinkBtn: 'Ouvrir lien vérifié (HTTPS)',
    resourcesEmpty: 'Aucune ressource trouvée pour ces critères.',
    timetableHeading: 'Séances à venir & Salles de cours',
    timetableModeInPerson: 'Présentiel — Hay Kréïkoua',
    timetableModeHybrid: 'Hybride — Présentiel & En ligne',
    questionsHeading: 'Boîte à questions pédagogique',
    questionsSubheading:
      'Posez une question technique à votre formateur. Tous les messages sont strictement échappés et filtrés.',
    questionsSubjectLabel: 'Objet de la question',
    questionsSubjectPlaceholder: 'Ex: Précision sur le TP React',
    questionsBodyLabel: 'Votre message',
    questionsBodyPlaceholder: 'Décrivez votre question de séance...',
    questionsSubmit: 'Envoyer au formateur',
    questionsSuccess: 'Votre question a bien été enregistrée.',
    questionsValidationError:
      'Veuillez renseigner un objet (min. 4 caractères) et un message (min. 10 caractères).',
    adminPanelTitle: 'Panneau d’Administration — Gestion Complète du Portail',
    adminPanelSubtitle:
      'Ajoutez, modifiez ou supprimez les actualités, événements, filières, ressources, horaires, informations du centre et testez la sécurité.',
    footerMission:
      'Initiative conjointe de l’INDH (Préfecture d’Arrondissements El Fida - Mers Sultan) et de la Fondation Ibdaa pour l’inclusion numérique des jeunes.',
    footerAddressTitle: 'Adresse & Contact',
    footerLinksTitle: 'Navigation rapide',
    footerCopyright:
      '© 2026 Académie des Métiers Digitaux — El Fida Mers Sultan. Tous droits réservés.',
  },
  ar: {
    skipToContent: 'الانتقال إلى المحتوى الرئيسي',
    brandShort: 'أكاديمية الفداء',
    brandFull: 'أكاديمية المهن الرقمية - الفداء مرس السلطان',
    partnersLabel: 'المبادرة الوطنية للتنمية البشرية الفداء مرس السلطان · مؤسسة إبداع',
    navHome: 'الرئيسية',
    navNews: 'المستجدات',
    navTracks: 'التكوينات',
    navStudent: 'فضاء الطالب',
    navAdmin: 'الإدارة',
    langToggleLabel: 'تغيير اللغة',
    studentCta: 'فضاء الطالب',
    adminCta: 'لوحة الإدارة',
    bannerAction: 'عرض البرنامج',
    bannerDismiss: 'إغلاق الإعلان',
    heroImageCaption:
      'لقاء تواصلي وورشة تطبيقية بالمركز — المقاطعة 20، حي قريعكوعة، الدار البيضاء',
    kpis: {
      tracksLabel: 'مسارات تكوينية نشطة',
      traineesLabel: 'شابة وشاباً مستفيداً هذا العام',
      formatValue: 'حضوري وعن بُعد',
      formatLabel: 'حصص تطبيقية ومواكبة مرنة',
      accessValue: 'مجاني INDH',
      accessLabel: 'بتمويل من المبادرة ومؤسسة إبداع',
    },
    newsSectionTitle: 'المستجدات وإعلانات المركز',
    newsSectionSubtitle:
      'تابع الورشات التطبيقية، مواعيد التقييمات، مذكرات الحصص وأهم أخبار الحياة الأكاديمية.',
    newsSearchLabel: 'البحث في المستجدات',
    newsSearchPlaceholder: 'ابحث عن ورشة، امتحان، قاعة...',
    newsCategories: {
      all: 'الكل',
      workshops: 'ورشات وندوات',
      exams: 'امتحانات وشهادات',
      campus: 'حياة المركز',
    },
    newsStatuses: {
      new: 'جديد',
      upcoming: 'قريباً',
      ongoing: 'جارٍ الآن',
    },
    newsReadMore: 'عرض التفاصيل',
    newsEmpty: 'لا توجد مستجدات مطابقة لبحثك.',
    newsModalClose: 'إغلاق النافذة',
    newsModalHighlights: 'أبرز محاور الحصة',
    newsModalInstructor: 'التأطير',
    tracksSectionTitle: 'تخصصاتنا التكوينية',
    tracksSectionSubtitle:
      'مسارات مهنية ترتكز على المشاريع التطبيقية بإشراف مؤطرين خبراء ومرتبطة مباشرة بموارد فضاء الطالب.',
    tracksViewCompact: 'مختصر',
    tracksViewDetailed: 'مفصل',
    tracksModulesUnit: 'وحدات',
    tracksHoursUnit: 'ساعة',
    tracksOpenResources: 'الموارد',
    portalSectionTitle: 'فضاء الطالب وموارد الحصص',
    portalSectionSubtitle:
      'سجل الدخول بالبريد الإلكتروني للوصول إلى دعامات الدروس، التمارين التطبيقية وجدول الحصص.',
    loginHeading: 'تسجيل الدخول عبر البريد الإلكتروني',
    loginSubheading: 'ولوج آمن للمتدربين وإدارة المركز.',
    loginEmailLabel: 'البريد الإلكتروني',
    loginEmailPlaceholder: 'example@gmail.com',
    loginPasswordLabel: 'كلمة المرور',
    loginPasswordPlaceholder: 'أدخل كلمة المرور',
    showPassword: 'إظهار كلمة المرور',
    hidePassword: 'إخفاء كلمة المرور',
    forgotPassword: 'نسيت كلمة المرور؟',
    forgotPasswordTitle: 'استعادة الولوج إلى الحساب',
    forgotPasswordBody:
      'لإعادة تعيين كلمة المرور، يرجى التواصل مع الإدارة التربوية بالمقاطعة 20 حي قريعكوعة أو الاتصال بالرقم 07 27 49 82 86.',
    loginSubmit: 'تسجيل الدخول',
    loginInvalidEmail: 'يرجى إدخال بريد إلكتروني صحيح.',
    loginInvalidPassword: 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.',
    loginWrongCredentials: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
    loginLockoutMsg: 'محاولات دخول فاشلة متكررة. يرجى الانتظار بضع ثوانٍ.',
    registerTab: 'إنشاء حساب متدرب',
    signInTab: 'تسجيل الدخول',
    registerNameLabel: 'الاسم الكامل',
    registerNamePlaceholder: 'مثال: سارة بنعلي',
    registerTrackLabel: 'التخصص المسجل به',
    registerSubmit: 'إنشاء الحساب',
    registerSuccess: 'تم إنشاء الحساب وتسجيل الدخول.',
    adminClaimTitle: 'تفعيل حساب المدير لأول مرة',
    adminClaimDesc:
      'لم يتم تعيين كلمة مرور الإدارة على الخادم بعد. حدد كلمة المرور الخاصة بالحساب elfidaadmin01@gmail.com لتأمين لوحة الإدارة.',
    adminClaimButton: 'تفعيل حساب الإدارة',
    workspaceSignOut: 'تسجيل الخروج',
    workspaceRoleStudent: 'متدرب(ة)',
    workspaceRoleAdmin: 'مدير(ة) البوابة',
    workspaceCohort: 'الفوج',
    workspaceAttendance: 'نسبة المواظبة',
    workspaceTabResources: 'الدروس والتمارين',
    workspaceTabTimetable: 'جدول الحصص',
    workspaceTabQuestions: 'أسئلة للمؤطر',
    resourcesFilterTrack: 'التخصص',
    resourcesAllTracks: 'كل التخصصات',
    resourcesFilterWeek: 'الأسبوع',
    resourcesAllWeeks: 'الكل',
    resourcesSearchPlaceholder: 'ابحث في الدروس والتمارين...',
    resourcesTypes: {
      all: 'الكل',
      pdf: 'دعامات PDF',
      lab: 'أشغال تطبيقية',
      link: 'روابط ومختبرات',
      assignment: 'واجبات ومشاريع',
    },
    resourcesMarkDone: 'تحديد كمكتمل',
    resourcesDoneLabel: 'مكتمل',
    resourcesBookmark: 'حفظ',
    resourcesBookmarked: 'محفوظ',
    resourcesPreviewBtn: 'معاينة المحتوى',
    resourcesSafeLinkBtn: 'فتح رابط موثوق (HTTPS)',
    resourcesEmpty: 'لا توجد موارد مطابقة لمعايير التصفية الحالية.',
    timetableHeading: 'الحصص القادمة والقاعات المبرمجة',
    timetableModeInPerson: 'حضوري — حي قريعكوعة',
    timetableModeHybrid: 'هجين — حضوري وعن بُعد',
    questionsHeading: 'صندوق الأسئلة التربوية',
    questionsSubheading:
      'اطرح سؤالك التقني على مؤطر الحصة. يتم تنقية جميع النصوص وعرضها بأمان تام.',
    questionsSubjectLabel: 'موضوع السؤال',
    questionsSubjectPlaceholder: 'مثال: استفسار حول تمرين React',
    questionsBodyLabel: 'نص الرسالة',
    questionsBodyPlaceholder: 'اشرح سؤالك أو النقطة التي تحتاج إلى توضيح...',
    questionsSubmit: 'إرسال إلى المؤطر',
    questionsSuccess: 'تم تسجيل سؤالك بنجاح.',
    questionsValidationError:
      'يرجى إدخال موضوع (4 أحرف على الأقل) ونص رسالة واضح (10 أحرف على الأقل).',
    adminPanelTitle: 'لوحة الإدارة — التحكم الكامل في محتوى البوابة',
    adminPanelSubtitle:
      'إضافة، تعديل أو حذف المستجدات، التخصصات، الموارد، جدول الحصص، معلومات المركز وإجراء اختبارات الأمان.',
    footerMission:
      'مبادرة مشتركة بين المبادرة الوطنية للتنمية البشرية (عمالة مقاطعات الفداء مرس السلطان) ومؤسسة إبداع من أجل الإدماج الرقمي للشباب.',
    footerAddressTitle: 'العنوان والتواصل',
    footerLinksTitle: 'روابط سريعة',
    footerCopyright:
      '© 2026 أكاديمية المهن الرقمية - الفداء مرس السلطان. جميع الحقوق محفوظة.',
  },
};
