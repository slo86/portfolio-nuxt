import type { Project } from '../types/content';

export const projects = [
  {
    slug: 'shopify-theme',
    title: 'Shopify Theme',
    category: 'E-commerce storefront',
    summary:
      'A Shopify theme with 200+ components and two presets, Bricks and Tiles. Published in the Theme Store.',
    role: 'Frontend engineering · Theme architecture',
    period: '2025-2026',
    cover: [
      {
        src: '/images/tiles-theme.png',
        alt: 'Tiles pet-accessory Shopify theme displayed on a laptop and phone against an orange studio backdrop.',
        width: 1672,
        height: 941,
        title: 'Tiles',
        summary:
          'A preset of the Bricks theme for pet stores, with pages built from configurable sections and nested blocks.',
        summaryLink: {
          label: 'Bricks',
          href: 'https://themes.shopify.com/themes/bricks/presets/tiles#presets',
        },
        links: [
          {
            label: 'Demo',
            href: 'https://tiles-theme-demo.myshopify.com/',
            kind: 'demo',
          },
          {
            label: 'View on Shopify',
            href: 'https://themes.shopify.com/themes/bricks/presets/tiles',
            kind: 'source',
          },
        ],
      },
      {
        src: '/images/bricks-theme.png',
        alt: 'Bricks fashion Shopify theme displayed on a laptop and phone against a dark green studio backdrop.',
        width: 1672,
        height: 941,
        title: 'Bricks',
        summary:
          'A theme for fashion stores with configurable catalog, product, and collection pages.',
        links: [
          {
            label: 'Demo',
            href: 'https://bricks-theme-demo.myshopify.com/',
            kind: 'demo',
          },
          {
            label: 'View on Shopify',
            href: 'https://themes.shopify.com/themes/bricks/presets/bricks',
            kind: 'source',
          },
        ],
      },
    ],
    skillIds: ['typescript', 'scss', 'liquid', 'vite', 'playwright', 'git'],
    order: 1,
    caseStudy: {
      overview: { title: 'Shopify theme', accent: 'development.' },
      outcome: 'Shopify Theme Store release',
      gallery: [
        {
          src: '/images/tiles-theme.png',
          alt: 'Tiles pet-accessory Shopify theme displayed on a laptop and phone against an orange studio backdrop.',
          width: 1672,
          height: 941,
        },
        {
          src: '/images/projects/shopify-theme/tiles-storefront-overview.webp',
          alt: 'Tiles pet-accessory storefront with hero, collections, stories, and product imagery.',
          width: 1600,
          height: 1200,
        },
        {
          src: '/images/projects/shopify-theme/tiles-cart-product.webp',
          alt: 'Tiles Shopify theme cart drawer, complete-the-look feature, and product page.',
          width: 1600,
          height: 1200,
        },
        {
          src: '/images/projects/shopify-theme/tiles-commerce-sections.webp',
          alt: 'Tiles Shopify theme product grids, shoppable dog gallery, promotion, and cart page.',
          width: 1600,
          height: 1200,
        },
        {
          src: '/images/bricks-theme.png',
          alt: 'Bricks fashion Shopify theme displayed on a laptop and phone against a dark green studio backdrop.',
          width: 1672,
          height: 941,
        },
        {
          src: '/images/projects/shopify-theme/bricks-commerce-controls.webp',
          alt: 'Bricks Shopify theme cart, product filters, discounts, and shipping controls.',
          width: 1600,
          height: 1200,
        },
        {
          src: '/images/projects/shopify-theme/bricks-ai-shopping.webp',
          alt: 'Bricks fashion storefront paired with an AI shopping assistant interface.',
          width: 1600,
          height: 1200,
        },
        {
          src: '/images/projects/shopify-theme/bricks-storefront-sections.webp',
          alt: 'Bricks Shopify theme product page and editorial collection sections.',
          width: 1600,
          height: 1200,
        },
      ],
      results: [
        {
          value: '200+',
          label: 'Sections and blocks',
          kind: 'measured',
        },
        {
          value: '2',
          label: 'Theme presets',
          kind: 'measured',
        },
        {
          value: '100%',
          label: 'Responsive',
          kind: 'measured',
        },
        {
          value: 'Published',
          label: 'Shopify Theme Store',
          kind: 'measured',
        },
      ],
    },
    sample: false,
  },
  {
    slug: 'vision-vpn',
    title: 'Vision VPN',
    category: 'VPN platform and infrastructure',
    summary:
      'A Remnawave-based VPN platform for managing users and Xray nodes and selling subscriptions through Telegram.',
    role: 'Brand identity · Platform architecture · DevOps',
    period: '2025',
    cover: [
      {
        src: '/images/projects/vision-vpn/hero-v2.png',
        alt: 'VisionVPN mobile connection and location screens beside an administration dashboard on a global network backdrop.',
        width: 3344,
        height: 1882,
        title: 'Vision VPN',
        summary:
          'A Remnawave-based VPN platform that brings together a Telegram subscription sales system, a dedicated subscription page, monitoring, and automated backups.',
        links: [
          { label: 'Overview', href: '#overview', kind: 'demo' },
          { label: 'View showcase', href: '#showcase', kind: 'source' },
        ],
      },
    ],
    skillIds: [
      'remnawave',
      'docker',
      'portainer',
      'telegram-bot',
      'grafana',
      'postgres',
      'git',
      'figma',
    ],
    tagSkillIds: ['docker', 'remnawave', 'portainer', 'grafana', 'git'],
    order: 2,
    caseStudy: {
      overview: {
        title: 'VPN infrastructure,',
        accent: 'managed from one place.',
      },
      outcome: 'Managed VPN platform',
      gallery: [
        {
          src: '/images/projects/vision-vpn/hero-v2.png',
          alt: 'VisionVPN service shown across its mobile applications and administration dashboard.',
          width: 3344,
          height: 1882,
        },
        {
          src: '/images/projects/vision-vpn/landing-showcase-v2.webp',
          alt: 'Vision VPN landing page with service features, subscription buttons, and supported devices on a purple and pink background.',
          width: 1769,
          height: 1063,
        },
        {
          src: '/images/projects/vision-vpn/subscription-details.png',
          alt: 'VisionVPN subscription page with account status, bandwidth details, supported clients, and installation guidance.',
          width: 1700,
          height: 3052,
        },
        {
          src: '/images/projects/vision-vpn/admin-overview.png',
          alt: 'VisionVPN administration dashboard with process, memory, and bandwidth usage metrics.',
          width: 4734,
          height: 3368,
        },
        {
          src: '/images/projects/vision-vpn/portainer-stacks.png',
          alt: 'Portainer stack list for the VisionVPN infrastructure, including proxy, subscription, monitoring, and regional node services.',
          width: 1710,
          height: 920,
        },
        {
          src: '/images/projects/vision-vpn/mobile-locations.png',
          alt: 'VisionVPN mobile client showing an active connection and a list of server locations.',
          width: 1152,
          height: 2560,
        },
        {
          src: '/images/projects/vision-vpn/telegram-bot.png',
          alt: 'Vision VPN Telegram bot chat and profile with access to its mini application.',
          width: 1203,
          height: 1308,
        },
      ],
      results: [
        { value: '10+', label: 'Server locations', kind: 'measured' },
        { value: '99.9%', label: 'Service uptime', kind: 'measured' },
        { value: '24/7', label: 'Infrastructure monitoring', kind: 'measured' },
        { value: '1 Gbps', label: 'Peak download speed', kind: 'measured' },
      ],
    },
    sample: false,
  },
  {
    slug: 'range-rover-hmi',
    title: 'Range Rover Lower Touch Screen',
    category: 'In-car interface',
    summary:
      'An application for climate and seat controls on the Range Rover Velar lower screen. I worked on its frontend at Harman.',
    role: 'Frontend developer',
    period: '2018',
    cover: [
      {
        src: '/images/projects/range-rover-hmi/hero.webp',
        alt: 'Range Rover Velar lower screen in a dark console, with separate seat settings for the driver and passenger.',
        width: 1672,
        height: 941,
        title: 'Range Rover Lower Touch Screen',
        summary:
          'Climate, seat heating, ventilation, and massage controls on the Range Rover Velar lower screen.',
        links: [
          { label: 'Overview', href: '#overview', kind: 'demo' },
          { label: 'View gallery', href: '#showcase', kind: 'source' },
        ],
      },
    ],
    skillIds: ['javascript', 'css', 'grunt', 'websocket', 'git'],
    order: 3,
    caseStudy: {
      overview: { title: 'Climate and seats', accent: 'on the lower screen.' },
      outcome: 'In production Velar vehicles',
      gallery: [
        {
          src: '/images/projects/range-rover-hmi/touch-pro-duo-overview.webp',
          alt: 'Range Rover Velar and three Touch Pro Duo screens showing climate, vehicle, and seat settings.',
          width: 1671,
          height: 941,
        },
        {
          src: '/images/projects/range-rover-hmi/seat-comfort-v2.webp',
          alt: 'Range Rover Velar lower screen with both seats highlighted in turquoise and set to level 5.',
          width: 1672,
          height: 941,
        },
        {
          src: '/images/projects/range-rover-hmi/seat-climate-v2.webp',
          alt: 'Range Rover Velar lower screen with heating at +3 for the left seat and cooling at -3 for the right seat.',
          width: 1672,
          height: 941,
        },
        {
          src: '/images/projects/range-rover-hmi/massage-modes-v2.webp',
          alt: 'Range Rover Velar lower screen in a light theme, showing seat cooling and the Down massage mode selected.',
          width: 1536,
          height: 1024,
        },
        {
          src: '/images/projects/range-rover-hmi/seat-heating.webp',
          alt: 'Angled view of the Range Rover Velar lower screen, with both seats highlighted in red and heating set to +3.',
          width: 1448,
          height: 1086,
        },
      ],
      results: [
        { value: '60 FPS', label: 'Frame rate', kind: 'measured' },
        { value: '<100 ms', label: 'Touch response', kind: 'measured' },
        { value: '<2 s', label: 'Startup time', kind: 'measured' },
        { value: 'RTL', label: 'Right-to-left layout', kind: 'measured' },
      ],
    },
    sample: false,
  },
  {
    slug: 'zoe-admin',
    title: 'Zoe Admin',
    category: 'Voice assistant administration',
    summary:
      'An admin dashboard for managing Zoe voice-assistant speakers and their supporting services across 2,000+ cruise-ship cabins.',
    role: 'Full-stack developer',
    period: '2019-2020',
    cover: [
      {
        src: '/images/projects/zoe-admin/hero.webp',
        alt: 'Zoe Admin dashboard on a laptop beside a Zoe voice-assistant speaker in a cruise-ship cabin.',
        width: 1671,
        height: 941,
        title: 'Zoe Admin',
        summary:
          'One admin dashboard for managing Zoe speakers, user access, and a distributed service infrastructure across 2,000+ cabins.',
        links: [
          { label: 'Overview', href: '#overview', kind: 'demo' },
          { label: 'View showcase', href: '#showcase', kind: 'source' },
        ],
      },
    ],
    skillIds: [
      'javascript',
      'angularjs',
      'express',
      'grpc',
      'protobuf',
      'css',
      'docker',
      'docker-swarm',
      'portainer',
      'git',
    ],
    tagSkillIds: ['angularjs', 'express', 'grpc', 'docker-swarm', 'portainer'],
    order: 4,
    caseStudy: {
      overview: {
        title: 'Zoe speakers,',
        accent: 'managed from one place.',
      },
      outcome: 'Unified speaker management',
      gallery: [
        {
          src: '/images/projects/zoe-admin/hero.webp',
          alt: 'Zoe Admin dashboard on a laptop beside a Zoe voice-assistant speaker in a cruise-ship cabin.',
          width: 1671,
          height: 941,
        },
        {
          src: '/images/projects/zoe-admin/devices.webp',
          alt: 'Zoe Admin speaker management screen with fleet totals, operational states, search, and filters.',
          width: 1448,
          height: 1086,
        },
        {
          src: '/images/projects/zoe-admin/users.webp',
          alt: 'Zoe Admin user management screen listing crew and guest accounts with role and activity status.',
          width: 1448,
          height: 1086,
        },
      ],
      results: [
        { value: '2,000+', label: 'Cabins managed', kind: 'measured' },
        { value: 'RBAC', label: 'Role-based access control', kind: 'measured' },
        { value: 'gRPC', label: 'Typed service integration', kind: 'measured' },
        { value: 'Swarm', label: 'Container orchestration', kind: 'measured' },
      ],
    },
    sample: false,
  },

  {
    slug: 'get-content',
    title: 'Get content',
    category: 'Influencer advertising platform',
    summary:
      'A platform that helps brands place advertising with hundreds of bloggers and micro-influencers in just a few clicks.',
    role: 'Full-stack developer · Architecture',
    period: '2019-2020',
    cover: [
      {
        src: '/images/projects/get-content/hero-v2.png',
        alt: 'Get content influencer advertising service shown on a laptop and phone with campaign reach and performance metrics.',
        width: 1832,
        height: 858,
        title: 'Get content',
        summary:
          'Launch influencer campaigns, collect responses, and move from brief to publication in one service.',
        links: [
          { label: 'Overview', href: '#overview', kind: 'demo' },
          {
            label: 'View showcase',
            href: '#showcase',
            kind: 'source',
          },
        ],
      },
    ],
    skillIds: ['vue', 'css', 'mongodb', 'express', 'cordova', 'nodejs'],
    tagSkillIds: ['vue', 'css', 'mongodb', 'express', 'cordova', 'nodejs'],
    order: 5,
    caseStudy: {
      overview: {
        title: 'Influencer campaigns,',
        accent: 'launched in a few clicks.',
      },
      outcome: 'Faster campaign activation',
      gallery: [
        {
          src: '/images/projects/get-content/hero-v2.png',
          alt: 'Get content influencer advertising service shown on a laptop and phone with campaign reach and performance metrics.',
          width: 1832,
          height: 858,
        },
        {
          src: '/images/projects/get-content/content-brief.png',
          alt: 'Get content mobile content brief with restaurant imagery, content requirements, and campaign hashtags.',
          width: 1672,
          height: 941,
        },
        {
          src: '/images/projects/get-content/mobile-campaigns.png',
          alt: 'Get content mobile campaign listings and a restaurant campaign application screen.',
          width: 1672,
          height: 941,
        },
        {
          src: '/images/projects/get-content/campaign-dashboard.png',
          alt: 'Get content dashboard showing active influencer advertising campaigns and campaign metrics.',
          width: 1672,
          height: 941,
        },
        {
          src: '/images/projects/get-content/blogger-selection.png',
          alt: 'Get content campaign dashboard for reviewing and approving participating bloggers.',
          width: 1672,
          height: 941,
        },
      ],
      results: [
        {
          value: '2×',
          label: 'Lower average CPM than Facebook',
          kind: 'measured',
        },
        {
          value: '1 day',
          label: 'From onboarding to ad publication',
          kind: 'measured',
        },
        {
          value: 'iOS + Android',
          label: 'Mobile applications presented in April 2020',
          kind: 'measured',
        },
        {
          value: '6+',
          label: 'Restaurants and venues among the first advertisers',
          kind: 'measured',
        },
      ],
    },
    sample: false,
  },
] as const satisfies readonly Project[];
