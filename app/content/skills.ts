import type { Skill, SkillCategoryId } from '../types/content';

export const categories = [
  'frontend',
  'backend',
  'tooling',
  'design',
  'testing',
] as const satisfies readonly SkillCategoryId[];

export const skills = [
  { id: 'javascript', name: 'Javascript', categoryId: 'frontend' },
  { id: 'angularjs', name: 'AngularJS', categoryId: 'frontend' },
  { id: 'typescript', name: 'TypeScript', categoryId: 'frontend' },
  { id: 'vue', name: 'Vue', categoryId: 'frontend' },
  { id: 'css', name: 'CSS', categoryId: 'frontend' },
  { id: 'scss', name: 'SCSS', categoryId: 'frontend' },
  { id: 'nodejs', name: 'Node.js', categoryId: 'backend' },
  { id: 'express', name: 'Express', categoryId: 'backend' },
  { id: 'grpc', name: 'gRPC', categoryId: 'backend' },
  { id: 'protobuf', name: 'Protocol Buffers', categoryId: 'backend' },
  { id: 'postgres', name: 'PostgreSQL', categoryId: 'backend' },
  { id: 'mongodb', name: 'MongoDB', categoryId: 'backend' },
  { id: 'remnawave', name: 'Remnawave', categoryId: 'backend' },
  { id: 'telegram-bot', name: 'Telegram Bot', categoryId: 'backend' },
  { id: 'git', name: 'Git', categoryId: 'tooling' },
  { id: 'docker', name: 'Docker', categoryId: 'tooling' },
  { id: 'cordova', name: 'Cordova', categoryId: 'tooling' },
  { id: 'docker-swarm', name: 'Docker Swarm', categoryId: 'tooling' },
  { id: 'portainer', name: 'Portainer', categoryId: 'tooling' },
  { id: 'grafana', name: 'Grafana', categoryId: 'tooling' },
  { id: 'figma', name: 'Figma', categoryId: 'design' },
  { id: 'liquid', name: 'Liquid', categoryId: 'backend' },
  { id: 'vite', name: 'Vite', categoryId: 'tooling' },
  { id: 'grunt', name: 'Grunt', categoryId: 'tooling' },
  { id: 'playwright', name: 'Playwright', categoryId: 'testing' },
  { id: 'websocket', name: 'Websocket', categoryId: 'frontend' },
] as const satisfies readonly Skill[];
