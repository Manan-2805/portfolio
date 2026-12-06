import { element } from './dom.js';
import { getProject, projectCards, projectContent } from './data/projects.js';
import { skills } from './data/skills.js';
import { setTheme } from './theme.js';

const getText = (selector) => document.querySelector(selector).textContent.trim().replace(/\s+/g, ' ');
const action = (label, href) => element('a', { href }, [label]);
const commandHelp = [
  'help  whoami  about  skills  projects  project <name>',
  'experience  education  architecture  pipeline  contact  github  resume',
  'theme <dark|light|system>  clear  history  ls  pwd  date  echo <text>',
];

export function initTerminal(terminal) {
  const output = terminal.querySelector('.terminal-output');
  const form = terminal.querySelector('form');
  const input = form.elements.command;
  const shortcuts = terminal.querySelector('.terminal-shortcuts');
  const history = [];
  let cursor = 0;
  let draft = '';

  function say(...lines) {
    for (const line of lines) output.append(element('p', {}, [line]));
    while (output.childElementCount > 120) output.firstElementChild.remove();
    output.scrollTop = output.scrollHeight;
  }

  function openSection(id) {
    const section = document.getElementById(id);
    section.tabIndex = -1;
    location.hash = id;
    section.focus({ preventScroll: true });
    return 'Opened ' + section.querySelector('h2').textContent + '.';
  }

  const commands = {
    help: () => commandHelp,
    whoami: () => [getText('#name').replace(/\.$/, '') + ' | ' + getText('.hero-role')],
    about: () => [getText('.hero-intro')],
    skills,
    projects: () => projectCards().map((card) => card.dataset.project + ' — ' + projectContent(card).name),
    project: (argument) => {
      const card = getProject(argument.toLowerCase());
      if (!card) return ['Use project grocerygenie, sheetmind, spendwise, or todosphere.'];
      const { name, summary, stack, href } = projectContent(card);
      return [name, summary, stack.join(' · '), action('View ' + name + ' on GitHub', href)];
    },
    experience: () => {
      const container = document.querySelector('[data-experience]');
      const heading = getText('[data-experience] h3');
      const bullets = [...container.querySelectorAll('li')].map((li) => li.textContent.trim());
      return [heading + ' · ' + getText('.experience-date'), getText('.experience-role'), ...bullets];
    },
    education: () => [...document.querySelectorAll('[data-education]')].map((entry) => (
      [...entry.querySelectorAll('time, h3, p')].map((item) => item.textContent.trim()).join(' · ')
    )),
    architecture: () => [openSection('architecture')],
    pipeline: () => [openSection('pipeline')],
    contact: () => [...document.querySelectorAll('.contact-methods a')].map((link) => action(link.textContent.trim(), link.href)),
    github: () => [action('GitHub profile', document.querySelector('[data-github-link]').href)],
    resume: () => {
      const link = document.querySelector('#resume-link');
      return [link ? action('Download resume', link.href) : 'No resume is available for download. Use contact to get in touch.'];
    },
    theme: (argument) => [setTheme(argument.toLowerCase()) ? 'Theme set to ' + argument.toLowerCase() + '.' : 'Use theme dark, theme light, or theme system.'],
    clear: () => {
      output.replaceChildren();
      return [];
    },
    history: () => history.slice(-20).map((item, index) => String(Math.max(0, history.length - 20) + index + 1) + '  ' + item),
    ls: () => ['projects  architecture  pipeline  skills  experience  journey  terminal  contact'],
    pwd: () => ['/portfolio'],
    date: () => [new Intl.DateTimeFormat(undefined, {
      dateStyle: 'full', timeStyle: 'long',
    }).format(new Date())],
    echo: (argument) => [argument],
  };

  function run(raw) {
    const line = raw.trimStart();
    if (!line.trim()) return;
    history.push(line);
    if (history.length > 100) history.shift();
    cursor = history.length;
    draft = '';
    input.value = '';
    output.append(element('p', { class: 'terminal-command' }, ['$ ' + line]));
    const [, command, argument = ''] = line.match(/^(\S+)(?:\s+(.*))?$/s);
    const name = command.toLowerCase();
    const action = Object.hasOwn(commands, name) ? commands[name] : null;
    if (!action) say('Unknown command: ' + command + '. Type help to list available commands.');
    else say(...action(name === 'echo' ? argument : argument.trim()));
  }

  function candidate() {
    const start = input.value.toLowerCase();
    const options = start.startsWith('project ')
      ? projectCards().map((card) => 'project ' + card.dataset.project)
      : start.startsWith('theme ')
        ? ['theme system', 'theme dark', 'theme light']
        : Object.keys(commands);
    const matches = options.filter((name) => name.startsWith(start));
    if (matches.length === 1 && matches[0] !== start) return matches[0];
    return null;
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    run(input.value);
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Tab' && !event.shiftKey) {
      const completion = candidate();
      if (completion) {
        event.preventDefault();
        input.value = completion;
      }
    }
    if ((event.key !== 'ArrowUp' && event.key !== 'ArrowDown') || history.length === 0) return;
    event.preventDefault();
    if (cursor === history.length) draft = input.value;
    cursor = Math.max(0, Math.min(history.length, cursor + (event.key === 'ArrowUp' ? -1 : 1)));
    input.value = cursor === history.length ? draft : history[cursor];
    input.setSelectionRange(input.value.length, input.value.length);
  });

  for (const name of ['help', 'projects', 'skills', 'architecture', 'pipeline']) {
    const button = element('button', { type: 'button', class: 'button' }, [name]);
    button.addEventListener('click', () => run(name));
    shortcuts.append(button);
  }
  terminal.hidden = false;
  terminal.parentElement.querySelector('[data-fallback]').hidden = true;
  say('Portfolio commands are ready. Type help to get started.');
}
