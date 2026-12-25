import { preview } from 'astro';

await preview({ root: '.', server: { port: 4331 }, logLevel: 'error' });
