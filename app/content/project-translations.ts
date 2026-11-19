import type { Locale } from '../lib/locales';
import type {
  Project,
  ProjectCover,
  ProjectImage,
  ProjectResult,
} from '../types/content';
import type { CaseStudySlug } from './case-studies/registry';

interface ProjectTranslation {
  category: string;
  summary: string;
  role: string;
  period: string;
  covers: readonly {
    alt: string;
    summary: string;
    linkLabels: readonly string[];
  }[];
  galleryAlts: readonly string[];
  overview: { title: string; accent: string };
  outcome: string;
  resultValues?: readonly [string, string, string, string];
  resultLabels: readonly [string, string, string, string];
}

const ruProjects: Record<CaseStudySlug, ProjectTranslation> = {
  'shopify-theme': {
    category: 'Интернет-магазин',
    summary:
      'Тема Shopify с 200+ компонентами и двумя вариантами оформления — Bricks и Tiles. Опубликована в Theme Store.',
    role: 'Frontend-разработка · Архитектура темы',
    period: '2025-2026',
    covers: [
      {
        alt: 'Тема Shopify Tiles для аксессуаров питомцев на ноутбуке и телефоне на оранжевом студийном фоне.',
        summary:
          'Вариант темы Bricks для магазинов товаров для питомцев. Страницы настраиваются через секции и вложенные блоки.',
        linkLabels: ['Демо', 'Открыть в Shopify'],
      },
      {
        alt: 'Модная тема Shopify Bricks на ноутбуке и телефоне на тёмно-зелёном студийном фоне.',
        summary:
          'Тема для магазинов одежды с настраиваемыми страницами каталога, товаров и коллекций.',
        linkLabels: ['Демо', 'Открыть в Shopify'],
      },
    ],
    galleryAlts: [
      'Тема Tiles на ноутбуке и телефоне на оранжевом студийном фоне.',
      'Витрина Tiles с главным экраном, коллекциями, историями и фотографиями товаров.',
      'Корзина, блок Complete the Look и страница товара в теме Tiles.',
      'Сетки товаров, галерея, промо-блок и страница корзины темы Tiles.',
      'Тема Bricks на ноутбуке и телефоне на тёмно-зелёном студийном фоне.',
      'Корзина, фильтры товаров, скидки и настройки доставки темы Bricks.',
      'Витрина одежды Bricks рядом с интерфейсом ИИ-помощника по покупкам.',
      'Страница товара и редакционные секции коллекции темы Bricks.',
    ],
    overview: { title: 'Разработка темы', accent: 'для Shopify.' },
    outcome: 'Публикация в Shopify Theme Store',
    resultValues: ['200+', '2', '100%', 'Опубликовано'],
    resultLabels: [
      'Секции и блоки',
      'Пресеты темы',
      'Адаптивность',
      'Shopify Theme Store',
    ],
  },
  'vision-vpn': {
    category: 'VPN-платформа и инфраструктура',
    summary:
      'VPN-платформа на базе Remnawave для управления пользователями и Xray-нодами, продажи подписок через Telegram.',
    role: 'Брендинг · Архитектура платформы · DevOps',
    period: '2025',
    covers: [
      {
        alt: 'Мобильные экраны подключения и выбора локации VisionVPN рядом с административной панелью на фоне глобальной сети.',
        summary:
          'VPN-платформа на базе Remnawave объединяет систему продажи подписок через Telegram, отдельную страницу подписки, мониторинг и автоматическое резервное копирование.',
        linkLabels: ['Обзор', 'Смотреть галерею'],
      },
    ],
    galleryAlts: [
      'Сервис VisionVPN в мобильных приложениях и административной панели.',
      'Лендинг Vision VPN с преимуществами сервиса, кнопками подписки и поддерживаемыми устройствами на фиолетово-розовом фоне.',
      'Страница подписки VisionVPN со статусом, трафиком, клиентами и инструкциями.',
      'Административная панель VisionVPN с метриками процессов, памяти и трафика.',
      'Список стеков Portainer для прокси, подписок, мониторинга и региональных узлов VisionVPN.',
      'Мобильный клиент VisionVPN с активным подключением и списком локаций.',
      'Telegram-бот Vision VPN с доступом к мини-приложению.',
    ],
    overview: {
      title: 'VPN-инфраструктура,',
      accent: 'под единым управлением.',
    },
    outcome: 'Управляемая VPN-платформа',
    resultValues: ['10+', '99,9%', '24/7', '1 Гбит/с'],
    resultLabels: [
      'Серверных локаций',
      'Доступность сервиса',
      'Мониторинг инфраструктуры',
      'Максимальная скорость загрузки',
    ],
  },
  'range-rover-hmi': {
    category: 'Автомобильный интерфейс',
    summary:
      'Приложение для управления климатом и сиденьями с нижнего экрана Range Rover Velar. Работал над фронтендом в Harman.',
    role: 'Фронтенд-разработчик',
    period: '2018',
    covers: [
      {
        alt: 'Нижний экран Range Rover Velar в тёмной консоли: отдельные настройки сидений водителя и пассажира.',
        summary:
          'Управление климатом, подогревом, вентиляцией и массажем сидений с нижнего экрана Range Rover Velar.',
        linkLabels: ['Обзор', 'Смотреть галерею'],
      },
    ],
    galleryAlts: [
      'Range Rover Velar и три экрана Touch Pro Duo с настройками климата, автомобиля и сидений.',
      'Нижний экран Range Rover Velar: оба сиденья подсвечены бирюзовым, для каждого выбран уровень 5.',
      'Нижний экран Range Rover Velar: подогрев левого сиденья на уровне +3, охлаждение правого на уровне -3.',
      'Светлая тема нижнего экрана Range Rover Velar: охлаждение сиденья и выбранный режим массажа Down.',
      'Нижний экран Range Rover Velar под углом: оба сиденья подсвечены красным, подогрев на уровне +3.',
    ],
    overview: { title: 'Климат и сиденья', accent: 'на нижнем экране.' },
    outcome: 'В серийных Range Rover Velar',
    resultValues: ['60 FPS', '<100 мс', '<2 с', 'RTL'],
    resultLabels: [
      'Частота кадров',
      'Отклик на нажатие',
      'Время запуска',
      'Интерфейс справа налево',
    ],
  },
  'zoe-admin': {
    category: 'Управление голосовыми ассистентами',
    summary:
      'Админка для управления колонками с голосовым ассистентом Zoe и связанными сервисами в 2 000+ каютах круизного судна.',
    role: 'Full-stack-разработчик',
    period: '2019-2020',
    covers: [
      {
        alt: 'Панель Zoe Admin на ноутбуке рядом с колонкой Zoe в каюте круизного судна.',
        summary:
          'Единая админка для управления колонками Zoe, доступом пользователей и распределённой сервисной инфраструктурой в 2 000+ каютах.',
        linkLabels: ['Обзор', 'Смотреть галерею'],
      },
    ],
    galleryAlts: [
      'Панель Zoe Admin на ноутбуке рядом с колонкой Zoe в каюте круизного судна.',
      'Управление колонками Zoe с общими показателями, состояниями, поиском и фильтрами.',
      'Список пользователей Zoe с ролями экипажа и гостей и статусами активности.',
    ],
    overview: { title: 'Колонки Zoe,', accent: 'под единым управлением.' },
    outcome: 'Единое управление колонками',
    resultLabels: [
      'Кают под управлением',
      'Ролевое управление доступом',
      'Типизированная интеграция сервисов',
      'Оркестрация контейнеров',
    ],
  },
  'get-content': {
    category: 'Платформа рекламы у блогеров',
    summary:
      'Платформа, с помощью которой бренды могут разместить рекламу у сотен блогеров и микроинфлюенсеров всего за несколько кликов.',
    role: 'Full-stack-разработчик · Архитектура',
    period: '2019-2020',
    covers: [
      {
        alt: 'Сервис Get content на ноутбуке и телефоне с подбором блогеров, охватом кампании и метриками эффективности.',
        summary:
          'Запуск кампаний у блогеров, сбор откликов и путь от брифа до публикации в одном сервисе.',
        linkLabels: ['Обзор', 'Смотреть галерею'],
      },
    ],
    galleryAlts: [
      'Сервис Get content на ноутбуке и телефоне с подбором блогеров, охватом кампании и метриками эффективности.',
      'Мобильный бриф Get content с фотографиями ресторана, требованиями к контенту и хештегами кампании.',
      'Список мобильных кампаний Get content и экран подачи заявки на ресторанную кампанию.',
      'Панель Get content с активными рекламными кампаниями и показателями кампаний.',
      'Панель кампании Get content для просмотра и одобрения блогеров.',
    ],
    overview: {
      title: 'Рекламные кампании,',
      accent: 'за несколько кликов.',
    },
    outcome: 'Быстрый запуск кампаний',
    resultValues: ['2×', '1 день', 'iOS + Android', '6+'],
    resultLabels: [
      'Средний CPM в 2 раза ниже, чем в Facebook',
      'От подключения до публикации рекламы',
      'Мобильные приложения, представленные в апреле 2020 года',
      'Рестораны и площадки среди первых рекламодателей',
    ],
  },
};

function translateProject(
  project: Project,
  translation: ProjectTranslation,
): Project {
  if (
    translation.covers.length !== project.cover.length ||
    translation.covers.some(
      (cover, index) =>
        cover.linkLabels.length !== project.cover[index]?.links.length ||
        cover.linkLabels.some((label) => !label.trim()),
    ) ||
    project.caseStudy.gallery.length !== translation.galleryAlts.length
  ) {
    throw new Error(
      `Incomplete Russian translation for project "${project.slug}".`,
    );
  }
  const translateCover = (
    item: ProjectCover,
    coverIndex: number,
  ): ProjectCover => {
    const translatedCover = translation.covers[coverIndex]!;

    return {
      ...item,
      alt: translatedCover.alt,
      summary: translatedCover.summary,
      links: item.links.map((link, linkIndex) => ({
        ...link,
        label: translatedCover.linkLabels[linkIndex]!,
      })),
    };
  };
  const cover: Project['cover'] = [
    translateCover(project.cover[0], 0),
    ...project.cover
      .slice(1)
      .map((item, index) => translateCover(item, index + 1)),
  ];

  const results = project.caseStudy.results.map((result, index) => ({
    ...result,
    value: translation.resultValues?.[index] ?? result.value,
    label: translation.resultLabels[index],
  })) as [ProjectResult, ProjectResult, ProjectResult, ProjectResult];
  const gallery = project.caseStudy.gallery.map((image, index) => ({
    ...image,
    alt: translation.galleryAlts[index]!,
  })) as [ProjectImage, ...ProjectImage[]];

  return {
    ...project,
    category: translation.category,
    summary: translation.summary,
    role: translation.role,
    period: translation.period,
    cover,
    caseStudy: {
      ...project.caseStudy,
      overview: translation.overview,
      outcome: translation.outcome,
      results,
      gallery,
    },
  } satisfies Project;
}

export function localizeProjects(
  projects: readonly Project[],
  locale: Locale,
): readonly Project[] {
  if (locale === 'en') return projects;

  return projects.map((project) => {
    if (!Object.hasOwn(ruProjects, project.slug)) {
      throw new Error(
        `Missing Russian translation for project "${project.slug}".`,
      );
    }
    return translateProject(project, ruProjects[project.slug as CaseStudySlug]);
  });
}
