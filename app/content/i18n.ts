import type { Locale } from '../lib/locales';
import type { ProjectContactCardContent } from '../types/content';

export interface Dictionary {
  metadata: {
    role: string;
    description: string;
    siteName: string;
    ogImageAlt: string;
  };
  skipToContent: string;
  languageSwitcherLabel: string;
  header: {
    tagline: string;
    homeAriaLabel: string;
    mainNavigation: string;
    mobileNavigation: string;
    navigation: string;
    menu: string;
    openMenu: string;
    closeMenu: string;
    letsTalk: string;
    links: {
      home: string;
      work: string;
      about: string;
      contact: string;
    };
  };
  footer: {
    madeWithIntention: string;
    backToTop: string;
  };
  hero: {
    experience: string;
    title: string;
    description: string;
    detail: string;
    exploreWork: string;
    downloadCv: string;
    sideNote: string;
  };
  projects: {
    kicker: string;
    title: string;
    accent: string;
    intro: string;
    cta: string;
    conceptProject: string;
    contactCard: ProjectContactCardContent;
  };
  skills: {
    kicker: string;
    title: string;
    accent: string;
    description: string;
    cta: string;
    note: string;
    imageAlt: string;
  };
  approach: {
    kicker: string;
    title: string;
    accent: string;
    intro: string;
    cta: string;
    steps: readonly {
      title: string;
      description: string;
    }[];
  };
  contact: {
    kicker: string;
    title: string;
    accent: string;
    titleAriaLabel: string;
    intro: string;
    optionsLabel: string;
    copyAddress: string;
    addressCopied: string;
    copyFailed: string;
    note: string;
  };
  caseStudy: {
    projects: string;
    projectLinks: string;
    details: string;
    facts: {
      role: string;
      stack: string;
      period: string;
      outcome: string;
    };
    overview: string;
    showcase: string;
    results: string;
    letsTalk: string;
    contactTitle: string;
    contactAccent: string;
    contactDescription: string;
    contactButton: string;
    covers: string;
    cover: string;
    coverNavigation: string;
    previousCover: string;
    nextCover: string;
    visualShowcase: string;
    showcaseImage: string;
    openImagePreview: string;
    showcaseNavigation: string;
    previousShowcaseImage: string;
    nextShowcaseImage: string;
    lightbox: {
      previous: string;
      next: string;
      close: string;
      carousel: string;
      label: string;
      counter: string;
      zoomIn: string;
      zoomOut: string;
    };
  };
  notFound: {
    eyebrow: string;
    title: string;
    description: string;
    backHome: string;
    backHomeAriaLabel: string;
  };
}

const ru: Dictionary = {
  metadata: {
    role: 'Старший инженер-программист',
    description:
      'Портфолио разработчика: продуманные интерфейсы, ясные технические решения и доступные веб-продукты.',
    siteName: 'Oleg Slepov / Портфолио',
    ogImageAlt: 'Продуманный код. Полезные продукты.',
  },
  skipToContent: 'Перейти к содержимому',
  languageSwitcherLabel: 'Выбор языка',
  header: {
    tagline: 'Портфолио',
    homeAriaLabel: 'Oleg Slepov, главная',
    mainNavigation: 'Основная навигация',
    mobileNavigation: 'Мобильная навигация',
    navigation: 'Навигация',
    menu: 'Меню',
    openMenu: 'Открыть меню',
    closeMenu: 'Закрыть меню',
    letsTalk: 'Обсудить проект',
    links: {
      home: 'Главная',
      work: 'Проекты',
      about: 'Обо мне',
      contact: 'Контакты',
    },
  },
  footer: {
    madeWithIntention: 'Сделано с вниманием к деталям.',
    backToTop: 'Наверх',
  },
  hero: {
    experience: '10+ лет опыта',
    title: 'Привет',
    description:
      'Превращаю сложные идеи в простые, быстрые и тщательно продуманные продукты.',
    detail:
      'Объединяю дизайн и сильную инженерную основу, чтобы создавать цифровые продукты, которые хорошо выглядят, стабильно работают и развиваются вместе с задачами.',
    exploreWork: 'Смотреть проекты',
    downloadCv: 'Резюме',
    sideNote: 'Продуктовое мышление · Инженерный подход',
  },
  projects: {
    kicker: 'Избранные работы',
    title: 'Избранные',
    accent: 'проекты.',
    intro:
      'Продуктовый подход, ясные интерфейсы и аккуратная разработка на всём пути от идеи до готового продукта.',
    cta: 'О моём подходе',
    conceptProject: 'Концепт',
    contactCard: {
      eyebrow: 'Открыт к новым проектам',
      title: 'Ваш проект может быть здесь',
      summary:
        'От продуктовых интерфейсов и фронтенда до полноценных веб-приложений — обсудим вашу задачу.',
      tags: ['Frontend', 'Full-stack', 'UI/UX', 'Performance', 'Consulting'],
      linkLabel: 'Ваш проект может быть здесь — обсудить проект',
    },
  },
  skills: {
    kicker: 'О моей работе',
    title: 'Больше, чем',
    accent: 'код.',
    description:
      'Мой подход — это чистая архитектура, масштабируемые решения и внимание к деталям. Я создаю надёжные, простые в поддержке продукты, которые приносят реальную пользу, отличаются высокой производительностью и адаптируются к новым задачам.',
    cta: 'ОБСУДИТЬ ПРОЕКТ',
    note: 'Инструменты и технологии, которые я использую',
    imageAlt:
      'Композиция из логотипов React, TypeScript, Node.js, Vue, PostgreSQL, GitHub, Docker, OpenAI, Vite, Tailwind CSS и Linux.',
  },
  approach: {
    kicker: 'Подход',
    title: 'От идеи',
    accent: 'к результату.',
    intro:
      'Я смотрю на продукт целиком: на пользовательский опыт, производительность и масштабирование. Люблю превращать сложные задачи в ясные и надёжные решения.',
    cta: 'Обсудить проект',
    steps: [
      {
        title: 'Понять',
        description: 'Разобраться в задаче и найти верное направление.',
      },
      {
        title: 'Создать',
        description:
          'Собрать ясное и поддерживаемое решение на современных технологиях.',
      },
      {
        title: 'Улучшить',
        description: 'Измерять, уточнять и масштабировать то, что работает.',
      },
      {
        title: 'Сотрудничать',
        description:
          'Открыто делиться контекстом и вместе принимать сильные решения.',
      },
    ],
  },
  contact: {
    kicker: 'Контакты',
    title: 'Давайте создадим',
    accent: 'что-то великое.',
    titleAriaLabel: 'Давайте создадим что-то великое.',
    intro:
      'Есть интересный проект, предложение или просто хотите поздороваться? Буду рад обсудить.',
    optionsLabel: 'Способы связи',
    copyAddress: 'Копировать адрес',
    addressCopied: 'Адрес скопирован',
    copyFailed: 'Не удалось скопировать. Выделите адрес вручную.',
    note: 'Хорошие проекты начинаются с разговора.',
  },
  caseStudy: {
    projects: 'Проекты',
    projectLinks: 'Ссылки проекта',
    details: 'Информация о проекте',
    facts: {
      role: 'Роль',
      stack: 'Стек',
      period: 'Период',
      outcome: 'Результат',
    },
    overview: 'Обзор',
    showcase: 'Визуальная галерея',
    results: 'Результаты',
    letsTalk: 'Обсудим проект',
    contactTitle: 'Давайте создадим',
    contactAccent: 'что-то вместе.',
    contactDescription:
      'Есть проект или просто хотите познакомиться? Я всегда открыт хорошему разговору.',
    contactButton: 'Обсудить проект',
    covers: 'обложки проекта',
    cover: 'Обложка проекта',
    coverNavigation: 'Навигация по обложкам проекта',
    previousCover: 'Предыдущая обложка проекта',
    nextCover: 'Следующая обложка проекта',
    visualShowcase: 'визуальная галерея',
    showcaseImage: 'Изображение галереи',
    openImagePreview: 'Открыть изображение',
    showcaseNavigation: 'Навигация по галерее',
    previousShowcaseImage: 'Предыдущее изображение',
    nextShowcaseImage: 'Следующее изображение',
    lightbox: {
      previous: 'Предыдущее',
      next: 'Следующее',
      close: 'Закрыть',
      carousel: 'Карусель',
      label: 'Просмотр изображений',
      counter: '{index} из {total}',
      zoomIn: 'Увеличить',
      zoomOut: 'Уменьшить',
    },
  },
  notFound: {
    eyebrow: '404 / НЕБОЛЬШОЕ ОТКЛОНЕНИЕ',
    title: 'Эта страница пока только идея.',
    description:
      'Страницы, которую вы ищете, не существует. Вернитесь в портфолио — там есть что посмотреть.',
    backHome: 'Вернуться в портфолио',
    backHomeAriaLabel: 'Вернуться на главную страницу портфолио',
  },
};

const en: Dictionary = {
  metadata: {
    role: 'Senior software engineer',
    description:
      'A developer portfolio exploring thoughtful interfaces, clear technical decisions, and accessible web experiences.',
    siteName: 'Oleg Slepov / Portfolio',
    ogImageAlt: 'Thoughtful code. Useful products.',
  },
  skipToContent: 'Skip to content',
  languageSwitcherLabel: 'Choose language',
  header: {
    tagline: 'Portfolio',
    homeAriaLabel: 'Oleg Slepov, home',
    mainNavigation: 'Main navigation',
    mobileNavigation: 'Mobile navigation',
    navigation: 'Navigation',
    menu: 'Menu',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    letsTalk: "Let's talk",
    links: {
      home: 'Home',
      work: 'Work',
      about: 'About',
      contact: 'Contact',
    },
  },
  footer: {
    madeWithIntention: 'Made with intention.',
    backToTop: 'Back to top',
  },
  hero: {
    experience: '10+ years',
    title: 'Hello',
    description:
      'I turn complex ideas into simple, fast, and beautifully crafted experiences.',
    detail:
      'Combining thoughtful design with solid engineering to create digital products that look great, work flawlessly, and last.',
    exploreWork: 'Explore my work',
    downloadCv: 'CV',
    sideNote: 'Product minded · Engineering driven',
  },
  projects: {
    kicker: 'Featured work',
    title: 'Selected',
    accent: 'projects.',
    intro:
      'A product-focused approach, clear interfaces, and thoughtful development at every stage from idea to finished product.',
    cta: 'About my work',
    conceptProject: 'Concept project',
    contactCard: {
      eyebrow: 'Available for new projects',
      title: 'Your project here',
      summary:
        'From product interfaces and front-end systems to complete web applications — let’s discuss your project.',
      tags: ['Frontend', 'Full-stack', 'UI/UX', 'Performance', 'Consulting'],
      linkLabel: 'Your project here — let’s discuss your project',
    },
  },
  skills: {
    kicker: 'About my work',
    title: 'More than',
    accent: 'code.',
    description:
      'My approach focuses on clean architecture, scalable solutions, and attention to detail — building reliable, maintainable products that deliver real value, perform exceptionally, and evolve with changing needs.',
    cta: 'LET’S TALK',
    note: 'Tools and technologies I use',
    imageAlt:
      'Layered technology tiles featuring React, TypeScript, Node.js, Vue, PostgreSQL, GitHub, Docker, OpenAI, Vite, Tailwind CSS and Linux.',
  },
  approach: {
    kicker: 'Approach',
    title: 'From idea',
    accent: 'to impact.',
    intro:
      'I care about the full picture — product, performance, scalability and user experience. I enjoy turning complex problems into clear, dependable experiences.',
    cta: "Let's talk",
    steps: [
      {
        title: 'Understand',
        description: 'Start with the problem and find the right path forward.',
      },
      {
        title: 'Build',
        description: 'Create clear, maintainable solutions with modern tools.',
      },
      {
        title: 'Improve',
        description: 'Measure, refine and scale what works.',
      },
      {
        title: 'Collaborate',
        description:
          'Work openly, share context and make better decisions together.',
      },
    ],
  },
  contact: {
    kicker: 'Contact',
    title: "Let's build",
    accent: 'something great.',
    titleAriaLabel: "Let's build something great.",
    intro:
      "Have an interesting project, opportunity, or just want to say hello? I'd love to hear about it.",
    optionsLabel: 'Contact options',
    copyAddress: 'Copy address',
    addressCopied: 'Address copied',
    copyFailed: 'Could not copy. Select the address manually.',
    note: 'Good things start with a conversation.',
  },
  caseStudy: {
    projects: 'Projects',
    projectLinks: 'Project links',
    details: 'Project details',
    facts: {
      role: 'Role',
      stack: 'Stack',
      period: 'Period',
      outcome: 'Outcome',
    },
    overview: 'Overview',
    showcase: 'Visual showcase',
    results: 'Results',
    letsTalk: "Let's talk",
    contactTitle: "Let's build",
    contactAccent: 'something.',
    contactDescription:
      "Have a project in mind or just want to say hello? I'm always up for a good conversation.",
    contactButton: "Let's talk",
    covers: 'project covers',
    cover: 'Project cover',
    coverNavigation: 'Project cover navigation',
    previousCover: 'Previous project cover',
    nextCover: 'Next project cover',
    visualShowcase: 'visual showcase',
    showcaseImage: 'Showcase image',
    openImagePreview: 'Open image preview',
    showcaseNavigation: 'Visual showcase navigation',
    previousShowcaseImage: 'Previous showcase image',
    nextShowcaseImage: 'Next showcase image',
    lightbox: {
      previous: 'Previous',
      next: 'Next',
      close: 'Close',
      carousel: 'Carousel',
      label: 'Lightbox',
      counter: '{index} of {total}',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
    },
  },
  notFound: {
    eyebrow: '404 / A SMALL DETOUR',
    title: 'This page is still an idea.',
    description:
      'The page you’re looking for doesn’t exist. There’s plenty to explore back home.',
    backHome: 'Back to the portfolio',
    backHomeAriaLabel: 'Back home to the portfolio',
  },
};

const dictionaries: Record<Locale, Dictionary> = { ru, en };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
