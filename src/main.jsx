import { StrictMode, useEffect, useLayoutEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  BookOpen,
  CodeXml,
  Sun,
  Moon,
  Menu,
  X,
  Box,
  Waypoints,
  Braces,
  Settings2,
  Save,
  Binary,
} from 'lucide-react'
import { CodeBlock } from './CodeBlock'
import { Docs } from './Docs'
import TransformerArt from './TransformerArt'
import classification from './samples/encoder_only.py?raw'
import generation from './samples/decoder_only.py?raw'
import translation from './samples/encoder_decoder.py?raw'
import vision from './samples/visionTransformer.py?raw'
import './style.css'

const repo = 'https://github.com/Mohammedkalif/transformerFrameWork'
const nav = ['Overview', 'Architecture', 'Examples', 'Docs']
const examples = [
  {
    name: 'Text classification',
    file: 'encoder_only.py',
    code: classification,
    shape: '[2, 3]',
    guide: 'classification',
    text: 'Pool valid tokens in each sentence and predict one of three classes. The padding mask keeps zero tokens out of the mean.',
  },
  {
    name: 'Language modeling',
    file: 'decoder_only.py',
    code: generation,
    shape: '[2, 8, 100]',
    guide: 'quickstart',
    text: 'Predict the next token with grouped-query attention, rotary positions and SwiGLU. Shift the targets by one token before computing the loss.',
  },
  {
    name: 'Translation',
    file: 'encoder_decoder.py',
    code: translation,
    shape: '[2, 5, 120]',
    guide: 'translation',
    text: 'Train on target prefixes with teacher forcing. Cross-attention connects a 32-wide encoder to a 48-wide decoder.',
  },
  {
    name: 'Image classification',
    file: 'visionTransformer.py',
    code: vision,
    shape: '[2, 10]',
    guide: 'vision',
    text: 'Split each 32 × 32 image into 4 × 4 patches. Pool the resulting sequence to predict one of ten classes.',
  },
]
const models = [
  {
    name: 'Encoder-only',
    summary:
      'Use bidirectional attention for text classification or image recognition with patch embeddings.',
  },
  {
    name: 'Decoder-only',
    summary:
      'Predict the next token with causal attention and reuse cached keys and values during generation.',
  },
  {
    name: 'Encoder–decoder',
    summary: 'Connect source and target sequences through cross-attention for tasks like translation.',
  },
]

function Brand() {
  return (
    <a className="brand inline-flex items-center" href="#overview" aria-label="CaliphFlow home">
      <img src="./mark.svg" width="33" height="33" alt="" />
      CaliphFlow
    </a>
  )
}

function GithubIcon() {
  return (
    <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 .65a11.63 11.63 0 0 0-3.68 22.66c.58.1.79-.25.79-.56v-2.17c-3.23.7-3.91-1.37-3.91-1.37-.53-1.35-1.29-1.7-1.29-1.7-1.06-.72.08-.71.08-.71 1.17.08 1.79 1.2 1.79 1.2 1.04 1.78 2.73 1.26 3.4.96.1-.76.41-1.27.74-1.56-2.58-.29-5.3-1.29-5.3-5.75 0-1.27.45-2.31 1.2-3.12-.12-.29-.52-1.48.11-3.08 0 0 .98-.31 3.2 1.19a11.1 11.1 0 0 1 5.82 0c2.22-1.5 3.19-1.19 3.19-1.19.64 1.6.24 2.79.12 3.08.75.81 1.2 1.85 1.2 3.12 0 4.47-2.72 5.45-5.32 5.74.42.36.79 1.07.79 2.17v3.2c0 .31.21.67.8.56A11.63 11.63 0 0 0 12 .65Z" />
    </svg>
  )
}

function Header({ docs }) {
  const [menu, setMenu] = useState(false)
  const [light, setLight] = useState(() => {
    try {
      return localStorage.getItem('theme') === 'light'
    } catch {
      return false
    }
  })
  const [section, setSection] = useState('overview')
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('light', light)
    try {
      localStorage.setItem('theme', light ? 'light' : 'dark')
    } catch {
      /* Storage may be disabled in a local preview. */
    }
  }, [light])
  useEffect(() => {
    if (docs) return
    function update() {
      const visible = ['examples', 'architecture'].find(
        (id) => document.getElementById(id)?.getBoundingClientRect().top <= 170,
      )
      setSection(visible || 'overview')
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [docs])
  return (
    <header
      onKeyDown={(event) => {
        if (event.key === 'Escape') setMenu(false)
      }}
    >
      <div
        className="shell navbar flex items-center justify-between"
        onClick={(event) => {
          if (event.target.closest('a')) setMenu(false)
        }}
      >
        <Brand />
        <nav id="main-nav" className={menu ? 'open' : ''} aria-label="Main">
          {nav.map((label) => {
            const slug = label.toLowerCase()
            return (
              <a
                href={'#' + (slug === 'docs' ? 'docs/guides' : slug)}
                key={slug}
                aria-current={(docs ? 'docs' : section) === slug ? 'location' : undefined}
              >
                {label}
              </a>
            )
          })}
        </nav>
        <div className="flex items-center gap-4">
          <button
            className="theme"
            aria-label={light ? 'Switch to dark mode' : 'Switch to light mode'}
            onClick={() => setLight(!light)}
          >
            {light ? <Moon size={20} /> : <Sun size={20} />}
          </button>
          <a
            className="github inline-flex items-center gap-2"
            href={repo}
            aria-label="CaliphFlow on GitHub"
          >
            <GithubIcon />
            <span>GitHub</span>
          </a>
          <button
            className="menu"
            aria-label={menu ? 'Close menu' : 'Open menu'}
            aria-controls="main-nav"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  )
}

function Hero() {
  return (
    <section className="hero relative" id="overview">
      <div className="shell hero-body grid items-center">
        <div className="intro relative">
          <div className="release flex items-center gap-3">
            <a
              href={repo + '/blob/main/RELEASE_VERIFICATION.md'}
              className="version inline-flex items-center gap-2"
            >
              v0.2.0
            </a>
            <span>Open-source PyTorch framework</span>
          </div>
          <h1>
            Build transformers,
            <br />
            <em>block by block.</em>
          </h1>
          <p>
            CaliphFlow is a modular PyTorch framework for language, vision, and sequence modeling. Swap
            components without rewriting your training loop.
          </p>
          <div className="actions flex items-center gap-3.5">
            <a className="button primary" href="#docs/install">
              <BookOpen size={19} />
              Get started
            </a>
            <a className="button secondary" href="#examples">
              <CodeXml size={20} />
              View examples
            </a>
          </div>
        </div>
        <TransformerArt />
      </div>
    </section>
  )
}

function ModelIcon({ index }) {
  const stack = (
    <g strokeLinejoin="round" strokeWidth="1.5" fill="var(--card)">
      {[16, 8, 0].map((y, i) => (
        <path
          key={y}
          transform={`translate(0 ${y})`}
          d="M1 9 17 1 33 9 17 17Z"
          stroke="currentColor"
          fill={i === index || index === 2 ? 'var(--tint)' : 'var(--card)'}
        />
      ))}
      <path
        d={index === 0 ? 'M9 9h16m-12-2-4 2 4 2m8-4 4 2-4 2' : 'M10 9h14m-4-2 4 2-4 2'}
        stroke="currentColor"
        fill="none"
      />
    </g>
  )
  return (
    <svg width="46" height="40" viewBox="0 0 46 40" aria-hidden="true">
      {index === 2 ? (
        <>
          <g transform="translate(0 3) scale(.83)">{stack}</g>
          <g transform="translate(16 8) scale(.83)">{stack}</g>
        </>
      ) : (
        <g transform="translate(1 2) scale(1.05)">{stack}</g>
      )}
    </svg>
  )
}

function Architecture({ onChoose }) {
  return (
    <section
      className="architecture shell grid md:grid-cols-3"
      id="architecture"
      aria-label="Model architectures"
    >
      {models.map(({ name, summary }, i) => (
        <a href="#examples" onClick={() => onChoose(i)} className="model" key={name}>
          <ModelIcon index={i} />
          <h2>{name}</h2>
          <p>{summary}</p>
          <span className="inline-flex items-center gap-2">
            <CodeXml size={17} />
            View example
          </span>
        </a>
      ))}
    </section>
  )
}

function Examples({ selected, onChoose }) {
  const sample = examples[selected]
  return (
    <section className="examples" id="examples">
      <div className="shell samples-grid grid items-start">
        <div>
          <div className="eyebrow">Examples</div>
          <h2>Build a model</h2>
          <div className="sample-nav grid" role="group" aria-label="Choose example">
            {examples.map((item, i) => (
              <button
                type="button"
                aria-pressed={selected === i}
                key={item.file}
                onClick={() => onChoose(i)}
              >
                <CodeXml size={18} />
                {item.name}
              </button>
            ))}
          </div>
          <div key={sample.file} className="sample-info" aria-live="polite">
            <p>{sample.text}</p>
            <p>
              Logits shape <code>{sample.shape}</code>
            </p>
            <a href={'#docs/' + sample.guide} className="inline-flex items-center gap-2">
              <BookOpen size={17} />
              Read the guide
            </a>
          </div>
        </div>
        <CodeBlock key={selected} title={sample.file} code={sample.code.trim()} numbered />
      </div>
    </section>
  )
}

function Resources() {
  const guides = [
    [
      Box,
      'configuration',
      'Model configuration',
      'Choose embeddings, attention and normalization for each layer.',
    ],
    [
      Braces,
      'components',
      'Custom components',
      'Register your own module or override an existing component.',
    ],
    [Settings2, 'training', 'Training', 'Accumulate gradients and resume from an epoch checkpoint.'],
    [Binary, 'generation', 'Generation', 'Compare greedy decoding, sampling and beam search.'],
    [Save, 'export', 'Model export', 'Save model weights and restore their configuration.'],
    [Waypoints, 'api', 'API reference', 'Look up public classes, tensor shapes and return values.'],
  ]
  return (
    <section className="shell resources">
      <div className="eyebrow">Documentation</div>
      <h2>Framework guides</h2>
      <div className="grid md:grid-cols-2 gap-x-14">
        {guides.map(([Icon, id, title, description]) => (
          <a key={id} className="flex gap-5" href={'#docs/' + id}>
            <Icon size={23} />
            <div>
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}

function App() {
  const [route, setRoute] = useState(location.hash.slice(1))
  const [selected, setSelected] = useState(0)
  const docs = route.startsWith('docs/')
  useEffect(() => {
    function handleRoute() {
      setRoute(location.hash.slice(1))
    }
    window.addEventListener('hashchange', handleRoute)
    return () => window.removeEventListener('hashchange', handleRoute)
  }, [])
  useLayoutEffect(() => {
    document.title = docs
      ? 'Documentation · CaliphFlow'
      : 'CaliphFlow — Modular transformers for PyTorch'
    const target = docs ? route.split('/')[2] : route
    const element = target && document.getElementById(target)
    if (element) element.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [route, docs])
  return (
    <>
      <Header docs={docs} />
      {docs ? (
        <Docs id={route.split('/')[1]} />
      ) : (
        <main>
          <Hero />
          <Architecture onChoose={setSelected} />
          <Examples selected={selected} onChoose={setSelected} />
          <Resources />
        </main>
      )}
      <footer>
        <div className="shell flex items-center justify-between flex-wrap gap-6">
          <Brand />
          <div className="flex items-center flex-wrap gap-x-6 gap-y-3">
            <a href="./framework-license.txt">MIT License</a>
            <a href={repo + '/blob/main/CONTRIBUTING.md'}>Contributing</a>
            <a href={repo + '/issues'}>Issues</a>
            <a href={repo} className="inline-flex items-center gap-2">
              <GithubIcon />
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </>
  )
}
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
