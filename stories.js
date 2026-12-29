export const stories = {
  sneakers: {
    label: 'Trainers',
    title: 'From Depop to Discord.',
    paragraphs: [
      'I sold my old Air Forces for nearly £50 on Depop. I started flipping trainers, but limited releases sold out before I could check out. A developer on Discord helped me get started on my own bot.',
    ],
    model: true,
  },
  store: {
    label: 'Holland &amp; Barrett',
    title: 'A digital twin for every store.',
    paragraphs: [
      'Taking the apprenticeship meant dropping out of high school at 17. I wanted to write software every day, so I did.',
      'Our digital twin platform let planners test store layouts in 3D. I fixed a memory leak in the renderer.',
    ],
    model: true,
  },
  aws: {
    label: 'AWS',
    title: 'When a server fails.',
    paragraphs: [
      'On S3, one kind of failure meant an engineer had to switch to a backup by hand.',
      'I automated that switch, and we rolled it out across the S3 fleet.',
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
    title: 'What should I build next?',
    paragraphs: [
      'I left AWS for <a href="https://www.join-thebridge.com/" target="_blank" rel="noopener noreferrer">The Bridge</a> at <a href="https://www.joinef.com/" target="_blank" rel="noopener noreferrer">Entrepreneurs First</a> in San Francisco.',
      'After prototyping tools for growth teams and retailers, I realised I wanted to work on something just taking off. That led me to <a href="#boundry">robotics</a>.',
    ],
    link: [
      'Read the post',
      'https://www.linkedin.com/feed/update/urn:li:activity:7513656045324390400/',
    ],
  },
  boundry: {
    label: 'Boundry',
    title: 'Who insures a fleet of robots?',
    paragraphs: [
      'At AWS I thought a lot about how far one bad update could spread. If it reached every robot arm in a factory, it could stop the whole production line.',
      'I started Boundry to help robotics companies get insured.',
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
