export const stories = {
  sneakers: {
    label: 'Trainers',
    title: 'From Depop to Discord.',
    paragraphs: [
      'My first Depop sale was nearly £50 for my old Air Forces. When I got into limited releases, a guy on Discord helped me get started on my first bot.',
    ],
    model: true,
  },
  store: {
    label: 'Holland &amp; Barrett',
    title: 'My dad’s red jumper.',
    paragraphs: [
      'I still remember what I wore to tell my head of year I was leaving school. Blue chinos and my dad’s red jumper.',
      'I’d landed an apprenticeship building 3D shops. I still <a href="#planogram">play with the shelves</a>.',
    ],
    model: true,
  },
  aws: {
    label: 'AWS',
    title: 'I missed the shop.',
    paragraphs: [
      'At AWS I worked on S3. I missed sitting next to the people who used our 3D shops. They’d point at something annoying, I’d fix it and watch them try again.',
    ],
    model: true,
  },
  whim: {
    label: 'Whim',
    title: 'I burnt my ramen.',
    paragraphs: [
      'Four of us met through <a href="https://www.redwoodfounders.org/" target="_blank" rel="noopener noreferrer">Redwood Founders</a> and built Whim to help creators price brand deals. I forgot about dinner while I was making the site.',
    ],
    media: 'team',
    link: ['Visit Whim', 'https://www.whiiim.co.uk/en'],
  },
  sf: {
    label: 'San Francisco',
    title: 'A few weeks in SF.',
    paragraphs: [
      'I left AWS for <a href="https://www.join-thebridge.com/" target="_blank" rel="noopener noreferrer">The Bridge</a> at <a href="https://www.joinef.com/" target="_blank" rel="noopener noreferrer">Entrepreneurs First</a>. One idea I tried was figuring out why people leave shops empty-handed. I couldn’t find a retailer who’d pay for it.',
    ],
    link: [
      'Read the post',
      'https://www.linkedin.com/feed/update/urn:li:activity:7513656045324390400/',
    ],
  },
  boundry: {
    label: 'Boundry',
    title: 'What if the servers had arms?',
    paragraphs: [
      'At AWS I’d think about how far a bad update could spread. What if it reached a thousand robot arms? That question got me into robot insurance.',
    ],
    media: 'boundry',
    link: ['See Boundry', 'https://tryboundry.com/'],
  },
  ramen: {
    label: 'Whim  /  Outtake',
    title: 'There goes dinner.',
    paragraphs: [
      'I was building Whim’s website. By the time I remembered the ramen, all I could do was film it.',
    ],
    media: 'ramen',
  },
  grass: {
    label: 'A little experiment',
    title: 'I spent ages on the grass.',
    paragraphs: [
      'Run your finger or cursor through the grass.',
      'I named a commit <a href="https://github.com/ik-14/KeyboardControls/commit/80669cb65b598171cb4ddadad79a2f43c39e4326" target="_blank" rel="noopener noreferrer">“grass looking perfect now”</a>.',
      'Two weeks later I was <a href="https://github.com/ik-14/KeyboardControls/commit/2da7eeb30bffdfb0894453b828e2166bf9b1f846" target="_blank" rel="noopener noreferrer">back fiddling with the wind</a>.',
    ],
    link: [
      'The original shader',
      'https://github.com/ik-14/KeyboardControls/blob/main/src/shaders/grassShader.jsx',
    ],
  },
  example: {
    label: 'Boundry  /  Factory example',
    title: 'How quickly would you spot it?',
    paragraphs: [
      'A fictional line makes 10,000 boards an hour. A robot starts fitting plugs at an angle. Move the slider to see how many boards might need checking.',
    ],
  },
}
export const notes = ['notes', 'home', 'basketball']
export function readRoute(hash) {
  const key = hash.slice(1)
  return Object.hasOwn(stories, key) ||
    notes.includes(key) ||
    key === 'story' ||
    key === 'planogram'
    ? key
    : 'board'
}
