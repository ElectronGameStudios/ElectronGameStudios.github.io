const nav = document.querySelector('#navigation');
const menu = document.querySelector('.menu');
const sections = [...nav.querySelectorAll('a')];

function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
}

menu.hidden = false;
menu.closest('header').addEventListener('focusout', event => {
  if (!event.currentTarget.contains(event.relatedTarget)) toggleMenu(false);
});
menu.addEventListener('click', () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggleMenu(false);
    menu.focus();
  }
});

const showcase = document.querySelector('.showcase');
const slides = [...showcase.querySelectorAll('.slide')];
const dots = [...showcase.querySelectorAll('.dots button')];
let current = 0;

function feature(index) {
  current = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => {
    slide.hidden = current !== i;
    dots[i].setAttribute('aria-pressed', String(current === i));
  });
}

showcase.querySelector('.controls').hidden = false;
showcase.querySelector('.prev').addEventListener('click', () => feature(current - 1));
showcase.querySelector('.next').addEventListener('click', () => feature(current + 1));
dots.forEach((dot, index) => dot.addEventListener('click', () => feature(index)));
showcase.addEventListener('keydown', event => {
  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
  event.preventDefault();
  feature(current + (event.key === 'ArrowRight' ? 1 : -1));
  if (dots.includes(event.target)) dots[current].focus();
  if (event.target.closest('.slide')) showcase.focus({ preventScroll: true });
});
let startX;
showcase.addEventListener('pointerdown', event => {
  if (event.isPrimary && event.pointerType !== 'mouse') startX = event.clientX;
});
showcase.addEventListener('pointercancel', () => { startX = undefined; });
showcase.addEventListener('pointerup', event => {
  if (event.isPrimary && startX !== undefined && Math.abs(event.clientX - startX) > 54) {
    feature(current + (event.clientX < startX ? 1 : -1));
  }
  startX = undefined;
});

const cards = [...document.querySelectorAll('.game')];

function navigate() {
  const target = location.hash === '#coming-soon' ? '#games' : location.hash || '#home';
  for (const link of sections) {
    if (link.hash === target) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('hashchange', navigate);
navigate();

const games = {
  veilborn: {
    genre: 'Creature Collection RPG',
    description: 'Name your first companion and head into the forest. Hatch eggs, pair elemental attacks to take down guardians, and send a scout out to find supplies while you’re away.',
    release: 'Available on Android · Coming soon to iOS',
    support: 'veilborn',
    shots: ['Meet your first companions', 'Hatch a companion', 'Watch your team evolve', 'Link attacks against guardians']
  },
  legends: {
    genre: 'Turn-based RPG',
    description: 'A map spreads its wings and challenges you to battle. Follow a fallen star across six regions. Piece together clues to find rare creatures and switch companions to leave an Echo behind.',
    release: 'Coming soon to Android and iOS',
    support: 'veilborn-legends',
    shots: ['Rare creature encounter', 'Double battle', 'Companions in the sanctuary', 'Hidden clues']
  },
  witchmark: {
    description: 'Explore the Ashen Parish by candlelight. Prepare your tarot deck before each expedition and choose the relics that will shape your next battle.',
    release: 'Coming soon · Release date to be announced'
  },
  neon: {
    description: 'Play blackjack against a dealer who fights back. Build a hand to deal damage, choose a route through the city, and combine relics and ability cards to outwit six bosses.',
    shots: ['Neon Grunt at the blackjack table', 'Card and relic choices', 'Branching paths', 'Deal damage with your hand']
  },
  cascade: {
    description: 'Place blocks on an eight-by-eight board and clear a line. Gravity pulls the remaining pieces down, so one move can trigger a chain of combos. Try a daily challenge or see how long you can keep an endless run going.',
    shots: ['Chain reactions', 'Setting up combos', 'Puzzle board', 'Big clears']
  },
  casebook: {
    description: 'Search a crime scene, question the suspects and find the evidence that breaks an alibi. Take each case from the first clue to the final accusation in 15 to 30 minutes.',
    shots: ['Suspect files', 'Spot a lie', 'Evidence and interviews', 'Search a crime scene']
  },
  cathedral: {
    description: 'Fit relics into the cathedral grid and set off cascades. Draft a power-up between floors in Adventure mode or tackle a fresh board in the Daily Challenge.',
    shots: ['Cascading blocks', 'Game modes', 'Adventure map', 'Power-up selection']
  },
  color: {
    description: 'Swipe matching tiles together to reveal the next shade. Chain merges, unlock new board themes and try the hex board to slide in six directions.',
    shots: ['Merge puzzle', 'Color combinations', 'Hex mode', 'Two merges in one swipe']
  }
};

const dialog = document.querySelector('dialog');
const screens = dialog.querySelector('.screens');
const previous = dialog.querySelector('.prev');
const next = dialog.querySelector('.next');

function updateArrows() {
  previous.disabled = screens.scrollLeft < 2;
  next.disabled = screens.scrollLeft + screens.clientWidth >= screens.scrollWidth - 2;
}
screens.addEventListener('scroll', updateArrows);
new ResizeObserver(updateArrows).observe(screens);
for (const button of [previous, next]) {
  button.addEventListener('click', () => {
    if (screens.children.length < 2) return;
    const step = screens.children[1].offsetLeft - screens.children[0].offsetLeft;
    screens.scrollBy({left: button === next ? step : -step, behavior: 'auto'});
  });
}

function showGame(card) {
  const id = card.dataset.game;
  const game = games[id];
  const title = card.querySelector('h3').textContent;
  const available = card.closest('#games') !== null;
  const store = dialog.querySelector('.download');
  const official = dialog.querySelector('.official');
  const policy = dialog.querySelector('.policy');
  dialog.querySelector('#game-name').textContent = title;
  dialog.querySelector('.genre').textContent = game.genre || card.querySelector('.caption p').textContent;
  dialog.querySelector('.app').src = card.dataset.icon || 'assets/games/' + id + '-icon.webp';
  dialog.querySelector('.description').textContent = game.description;
  dialog.querySelector('.release').textContent = game.release || 'Available now on Android';
  store.hidden = !available;
  if (available) store.href = card.href;
  else store.removeAttribute('href');
  official.href = game.support ? game.support + '.html' : document.querySelector('.email').href + '?subject=' + encodeURIComponent(title + ' support');
  official.textContent = game.support ? 'Game support' : 'Contact the studio';
  policy.href = game.support ? game.support + '-privacy.html' : id === 'witchmark' ? 'witchmark-privacy.html' : 'privacy.html#games';

  dialog.querySelector('.gallery').hidden = !game.shots;
  screens.replaceChildren(...(game.shots || []).map((alt, i) => {
    const image = new Image();
    image.src = 'assets/games/' + id + '-' + (i + 1) + '.webp';
    image.alt = alt;
    image.addEventListener('load', updateArrows);
    const link = document.createElement('a');
    link.href = image.src;
    link.target = '_blank';
    link.rel = 'noopener';
    link.setAttribute('aria-label', 'Open full-size screenshot in a new tab: ' + alt);
    link.append(image);
    return link;
  }));
  dialog.showModal();
  dialog.scrollTop = 0;
  screens.scrollLeft = 0;
  updateArrows();
}

if (dialog.showModal) {
  for (const link of [...cards, ...document.querySelectorAll('.details')]) {
    const card = cards.find(item => item.dataset.game === link.closest('[data-game]').dataset.game);
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showGame(card);
    });
  }
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
}
