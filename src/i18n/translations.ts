export type Language = "fr" | "en";

const fr = {
  documentTitle: "Arsène, développeur de sites et d'applications",

  // Header
  homeLabel: "Arsène, retour en haut",
  mainNav: "Navigation principale",
  navMethod: "Méthode",
  navProjects: "Projets",
  contactCta: "Parler de votre projet",
  darkTheme: "Version sombre",

  // Home
  heroTitle: "Je conçois et construis votre site ou votre application.",
  heroText:
    "Vous avez l'idée. Je m'occupe du plan, du design, de la construction et de la mise en ligne, et je vous explique chaque étape simplement.",
  heroProjects: "Voir mes projets",
  heroModel: "Un site web démonté en quatre couches\u00a0: fondations, plan, design, textes et fonctions",
  flatModel: "Le site {name}, sur ordinateur",
  layerTexts: "Textes et fonctions",
  layerDesign: "Design",
  layerPlan: "Plan",
  layerBase: "Fondations",
  planHeading: "Titre",
  planForm: "Formulaire",
  plateDomain: "Nom de domaine",
  plateHosting: "Hébergement",
  plateSecurity: "Sécurité",

  // Method
  methodTitle: "Votre projet en quatre étapes",
  methodModel: "Le site s'assemble couche par couche au fil des étapes",
  step1Title: "On définit votre besoin",
  step1Text:
    "On parle de votre activité et de vos clients. Vous recevez un plan clair de ce que le site doit contenir, avant que je commence.",
  step2Title: "Je dessine les écrans",
  step2Text:
    "Vous voyez à quoi ressemblera le résultat. Vous donnez votre avis pendant que tout est encore facile à changer.",
  step3Title: "Je construis",
  step3Text:
    "J'assemble vos textes, vos photos et les fonctions utiles, comme la réservation ou le paiement. Vous suivez l'avancée.",
  step4Title: "Je mets en ligne",
  step4Text:
    "Nom de domaine, hébergement, sécurité\u00a0: je m'occupe de la partie technique. Votre site fonctionne sur ordinateur et sur téléphone.",

  // Projects
  projectsTitle: "Mes projets",
  projectsModel: "Le projet choisi, sur ordinateur et sur téléphone",
  tukText:
    "Réserver un tricycle à Cotonou. Le client indique son trajet, la date et ses coordonnées, puis reçoit une confirmation par WhatsApp ou par téléphone.",
  tukRole: "J'ai construit le site, les espaces de connexion et tout ce qui les fait fonctionner.",
  calenText:
    "Publier sur ses réseaux sociaux sans y penser. L'utilisateur décrit ce qu'il veut dire, l'IA rédige le message en français et il part à l'heure prévue.",
  calenRole: "J'ai conçu et construit l'outil, aujourd'hui en bêta gratuite.",
  akaText:
    "Une bibliothèque en ligne où l'on lit des livres, où l'on en commande et où l'on propose ses propres textes.",
  akaRole: "J'ai développé l'essentiel de l'application des lecteurs.",
  whatsText:
    "La publicité sur les statuts WhatsApp. Des annonceurs diffusent leurs publicités et des particuliers sont payés pour les publier.",
  whatsRole: "J'ai notamment développé les retraits d'argent, les statistiques et les e-mails.",
  esperText:
    "Une plateforme privée qui propose aux entreprises des projets associatifs en accord avec leur secteur et leurs valeurs.",
  esperRole:
    "J'ai travaillé sur la partie visible\u00a0: construire les écrans à partir des maquettes et les relier aux données de la plateforme.",
  projectLink: "Voir {name} en ligne",
  alsoBefore: "J'ai aussi travaillé sur l'administration de",
  alsoAfter: ", une plateforme de recrutement.",
  viewsLabel: "Changer la vue",
  viewDesktop: "Ordinateur",
  viewPhone: "Téléphone",
  viewExploded: "Vue éclatée",
  previewFailed: "L'aperçu n'a pas pu être chargé.",

  // Contact
  contactTitle: "Parlez-moi de votre projet.",
  contactText: "Quelques phrases suffisent. Pas besoin de vocabulaire technique ni de cahier des charges.",
  nextTitle: "Ce qui se passe ensuite",
  next1: "Je lis votre message et je vous réponds par e-mail.",
  next2: "On échange pour bien comprendre votre besoin.",
  next3: "Vous recevez une proposition écrite, avec un prix.",
  directTitle: "Vous préférez écrire directement\u00a0?",
  place: "Je travaille depuis Abomey-Calavi, au Bénin.",

  // Form
  kindLabel: "Vous voulez",
  kindSite: "Un site",
  kindShop: "Une boutique",
  kindApp: "Une application",
  kindIdea: "Je ne sais pas encore",
  nameLabel: "Votre nom",
  nameError: "Indiquez votre nom.",
  emailLabel: "Votre e-mail",
  emailError: "Indiquez une adresse e-mail valide, par exemple nom@exemple.com.",
  messageLabel: "Votre projet en quelques mots",
  messageError: "Dites-moi en une phrase ce que vous voulez.",
  send: "Envoyer mon message",
  sending: "Envoi…",
  sent: "Merci, votre message est bien parti. Je vous réponds par e-mail.",
  sendFailed: "Votre message n'est pas parti. Réessayez, ou écrivez-moi directement à {email}.",
  sendFailedNoEmail: "Votre message n'est pas parti. Réessayez dans un moment.",
  sendUnsure: "La connexion ne répond pas. Votre message n'est peut-être pas parti : réessayez dans un moment.",
  privacy: "Votre nom et votre e-mail servent uniquement à vous répondre.",

  // Footer
  footer: "Arsène, développeur",
};

export type TextKey = keyof typeof fr;

const en: Record<TextKey, string> = {
  documentTitle: "Arsène, website and app developer",

  homeLabel: "Arsène, back to top",
  mainNav: "Main navigation",
  navMethod: "How it works",
  navProjects: "Projects",
  contactCta: "Discuss your project",
  darkTheme: "Dark version",

  heroTitle: "I design and build your website or your app.",
  heroText:
    "You have the idea. I take care of the plan, the design, the building and the launch, and I explain every step in plain words.",
  heroProjects: "See my projects",
  heroModel: "A website taken apart into four layers: foundations, plan, design, text and features",
  flatModel: "The {name} website, on a computer",
  layerTexts: "Text and features",
  layerDesign: "Design",
  layerPlan: "Plan",
  layerBase: "Foundations",
  planHeading: "Heading",
  planForm: "Form",
  plateDomain: "Domain name",
  plateHosting: "Hosting",
  plateSecurity: "Security",

  methodTitle: "Your project in four steps",
  methodModel: "The website comes together layer by layer as the steps go by",
  step1Title: "We define what you need",
  step1Text:
    "We talk about your business and your customers. You receive a clear plan of what the website should contain, before I start.",
  step2Title: "I draw the screens",
  step2Text: "You see what the result will look like. You give your opinion while everything is still easy to change.",
  step3Title: "I build it",
  step3Text:
    "I put together your text, your photos and the features you need, such as booking or payment. You follow the progress.",
  step4Title: "I put it online",
  step4Text:
    "Domain name, hosting, security: I take care of the technical side. Your website works on computers and on phones.",

  projectsTitle: "My projects",
  projectsModel: "The chosen project, on a computer and on a phone",
  tukText:
    "Booking a tricycle ride in Cotonou. Customers enter their trip, the date and their contact details, then get a confirmation by WhatsApp or by phone.",
  tukRole: "I built the website, the login areas and everything that makes them work.",
  calenText:
    "Posting on social media without having to think about it. Users describe what they want to say, the AI writes the message in French and it goes out at the planned time.",
  calenRole: "I designed and built the tool, now in free beta.",
  akaText: "An online library where people read books, order them and submit their own writing.",
  akaRole: "I built most of the readers' app.",
  whatsText:
    "Advertising on WhatsApp statuses. Advertisers run their ads and ordinary people get paid to post them.",
  whatsRole: "Among other things, I built the money withdrawals, the statistics and the emails.",
  esperText:
    "A private platform that offers companies charity projects matching their industry and their values.",
  esperRole:
    "I worked on the part people see: building the screens from the designs and connecting them to the platform's data.",
  projectLink: "Visit {name}",
  alsoBefore: "I also worked on the admin area of",
  alsoAfter: ", a recruitment platform.",
  viewsLabel: "Change the view",
  viewDesktop: "Computer",
  viewPhone: "Phone",
  viewExploded: "Exploded view",
  previewFailed: "The preview could not be loaded.",

  contactTitle: "Tell me about your project.",
  contactText: "A few sentences are enough. No need for technical words or a formal brief.",
  nextTitle: "What happens next",
  next1: "I read your message and reply by email.",
  next2: "We talk so that I understand what you need.",
  next3: "You receive a written proposal, with a price.",
  directTitle: "Would you rather write to me directly?",
  place: "I work from Abomey-Calavi, in Benin.",

  kindLabel: "You want",
  kindSite: "A website",
  kindShop: "An online shop",
  kindApp: "An app",
  kindIdea: "I don't know yet",
  nameLabel: "Your name",
  nameError: "Enter your name.",
  emailLabel: "Your email",
  emailError: "Enter a valid email address, for example name@example.com.",
  messageLabel: "Your project in a few words",
  messageError: "Tell me in one sentence what you want.",
  send: "Send my message",
  sending: "Sending…",
  sent: "Thank you, your message has been sent. I will reply by email.",
  sendFailed: "Your message was not sent. Try again, or write to me directly at {email}.",
  sendFailedNoEmail: "Your message was not sent. Please try again in a moment.",
  sendUnsure: "The connection is not responding. Your message may not have been sent: please try again in a moment.",
  privacy: "Your name and email are only used to reply to you.",

  footer: "Arsène, developer",
};

export const translations: Record<Language, Record<TextKey, string>> = { fr, en };
