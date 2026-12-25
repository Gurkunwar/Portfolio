export interface TerminalData {
  whoami: string;
  email: string;
  resume: string;
  github: string;
  skills: string[];
  projects: { id: string; title: string; url: string }[];
}

export type Line = string | { text: string; href: string };

/** What a command prints, and optionally where it goes. `clear` empties the screen. */
export interface Result {
  lines: Line[];
  goTo?: string;
  clear?: boolean;
}

const HELP = [
  'whoami        who I am',
  'projects      what I have built',
  'open <name>   open a project',
  'skills        what I work with',
  'resume        open my resume',
  'contact       get in touch',
  'github        see my code',
  'clear         empty the screen',
];

export function run(input: string, data: TerminalData): Result {
  const [command, ...rest] = input.trim().toLowerCase().split(/\s+/);
  const argument = rest.join(' ');

  switch (command) {
    case '':
      return { lines: [] };
    case 'help':
    case 'ls':
      return { lines: HELP };
    case 'whoami':
      return { lines: [data.whoami] };
    case 'projects':
      return { lines: data.projects.map(({ id, title, url }) => ({ text: `${id}  (${title})`, href: url })) };
    case 'open': {
      const project = data.projects.find(({ id }) => id === argument);
      return project
        ? { lines: [`Opening ${project.title}...`], goTo: project.url }
        : { lines: [argument ? `No project called "${argument}". Try: projects` : 'Usage: open <name>. Try: projects'] };
    }
    case 'skills':
      return { lines: [data.skills.join(', ')] };
    case 'resume':
      return { lines: ['Opening my resume...'], goTo: data.resume };
    case 'contact':
      return { lines: [{ text: data.email, href: `mailto:${data.email}` }], goTo: '#contact' };
    case 'github':
      return { lines: ['Opening GitHub...'], goTo: data.github };
    case 'clear':
      return { lines: [], clear: true };
    case 'sudo':
      return { lines: ['Permission granted. Let’s talk.'], goTo: '#contact' };
    default:
      return { lines: [`Command not found: ${command}. Try: help`] };
  }
}
