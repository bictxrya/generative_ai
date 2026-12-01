import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { CaptionReview } from './components/caption-review';
import { InputWizard } from './components/input-wizard';

type Photo = { id: string; name: string; src: string; demo: boolean };
type Fact = { text: string; found: boolean; claim?: boolean; note?: string };
type Caption = { text: string; facts: Fact[]; highlight?: string };
const replacementCaptions: Caption[] = [
  {
    text: 'A few moments from our community gathering.',
    facts: [{ text: 'community gathering', found: true }],
  },
  {
    text: 'Neighbors, shared moments, and time together.',
    facts: [{ text: 'Neighbors spent time together', found: true }],
  },
  {
    text: 'A look back at a day of shared effort.',
    facts: [{ text: 'shared effort', found: true }],
  },
];
type ResultMode = 'standard' | 'special' | null;

const demoScenes = [
  ['Market morning', '#d3a677', '#68826a', '#f1d8a8'],
  ['Shared harvest', '#77927a', '#e2ba72', '#4f6252'],
  ['Garden gathering', '#c98167', '#b9c398', '#f0d7b7'],
  ['Community table', '#9a7058', '#d9b987', '#727c61'],
  ['Fresh-picked greens', '#52785d', '#c7d3a0', '#eccb83'],
  ['Neighbors at work', '#cf9970', '#536f64', '#ebd7b5'],
  ['Local growers', '#748b72', '#ddbd83', '#916a53'],
  ['A good afternoon', '#d5a378', '#8a9a77', '#f0d6ae'],
  ['Garden details', '#6b8469', '#b9c58e', '#c77d60'],
  ['The long table', '#bd8662', '#5e755c', '#e1c391'],
  ['Hands in the soil', '#688268', '#a46f50', '#e6c985'],
  ['All are welcome', '#cf9b75', '#74886b', '#ead6bd'],
] as const;

const photoReasons = [
  'A clear opening image with a sense of place.',
  'Shows people taking part, not just watching.',
  'A warm detail that adds a human scale.',
  'The shared table gives the set a natural center.',
  'Fresh produce makes the activity easy to read.',
  'A candid moment adds variety to the sequence.',
  'A strong portrait of the people behind the day.',
  'A wide view helps the story breathe.',
  'A useful close-up to break up wider frames.',
  'A welcoming scene to close the set.',
];

const notesSample =
  'We’re at the flea market selling clothes made with recycled materials. Neighbors stopped by to browse the racks.';
const voiceSample =
  'Warm, neighborly, and specific. Sound like a person who was there. Keep it plainspoken; celebrate the people, not the organization. Avoid grand claims, jargon, and too many exclamation points.';
const samplesSample = [
  'https://www.instagram.com/p/EXAMPLE1/',
  'https://www.instagram.com/p/EXAMPLE2/',
  '',
];

function svgPhoto(index: number): string {
  const [label, sky, middle, foreground] = demoScenes[index % demoScenes.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 250"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${middle}"/></linearGradient></defs><rect width="360" height="250" fill="url(#g)"/><circle cx="${270 - (index % 4) * 30}" cy="48" r="24" fill="#f3d797" opacity=".84"/><path d="M0 145 Q80 102 150 145 T360 128 V250 H0Z" fill="${foreground}"/><path d="M0 185 Q95 155 181 190 T360 173 V250 H0Z" fill="${middle}" opacity=".8"/><path d="M28 209h304" stroke="#f1dfbd" stroke-width="3" opacity=".65"/><g fill="#f5e3c8" opacity=".94"><circle cx="118" cy="113" r="10"/><path d="M108 126h20l8 49h-35z"/><circle cx="201" cy="122" r="9"/><path d="M192 134h19l7 43h-34z"/></g><path d="M116 174v34m88-30v34" stroke="#514c3b" stroke-width="5" stroke-linecap="round"/><text x="18" y="232" fill="#fff9e9" font-family="sans-serif" font-size="12" letter-spacing="1.1">${label.toUpperCase()}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function Icon({ kind }: { kind: 'mark' | 'upload' | 'spark' }) {
  if (kind === 'mark') return <span className="brand-mark" aria-hidden="true">R</span>;
  if (kind === 'upload') return <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5"/><path d="M4 14v5a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-5"/></svg>;
  return <svg aria-hidden="true" width="30" height="30" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M16 3.5 18.4 12l8.1 3.6-8.1 3.1L16 27l-2.9-8.3L5 15.6l8.1-3.5L16 3.5Z"/><path d="m25 21 1.2 3.2L29 25.5l-2.8 1.1L25 30l-1.1-3.4-2.9-1.1 2.9-1.3L25 21Z"/></svg>;
}

function App() {
  const [notes, setNotes] = useState('');
  const [sampleNotesUntouched, setSampleNotesUntouched] = useState(false);
  const [captionRevisions, setCaptionRevisions] = useState<Record<number, number>>({});
  const [voice, setVoice] = useState('');
  const [samples, setSamples] = useState(['', '', '']);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [mode, setMode] = useState<ResultMode>(null);
  const [loading, setLoading] = useState(false);
  const [inputStep, setInputStep] = useState(1);
  const [inputSession, setInputSession] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const objectUrls = useRef(new Set<string>());
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nextId = useRef(1);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
    objectUrls.current.clear();
  }, []);

  const addFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []).filter((file) => file.type.startsWith('image/'));
    const additions = files.map((file) => {
      const src = URL.createObjectURL(file);
      objectUrls.current.add(src);
      return { id: `upload-${nextId.current++}`, name: file.name, src, demo: false };
    });
    setPhotos((current) => [...current, ...additions]);
    setMode(null);
    event.target.value = '';
  };

  const removePhoto = (photo: Photo) => {
    if (!photo.demo) {
      URL.revokeObjectURL(photo.src);
      objectUrls.current.delete(photo.src);
    }
    setPhotos((current) => current.filter((item) => item.id !== photo.id));
    setMode(null);
  };

  const useSample = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
    setLoading(false);
    objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
    objectUrls.current.clear();
    setNotes(notesSample);
    setSampleNotesUntouched(true);
    setVoice(voiceSample);
    setSamples(samplesSample);
    setPhotos(demoScenes.map(([name], index) => ({
      id: `demo-${index + 1}-${Date.now()}`,
      name: `${name}.svg`,
      src: svgPhoto(index),
      demo: true,
    })));
    setMode(null);
    setInputStep(4);
    setInputSession((current) => current + 1);
  };

  const startOver = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
    objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
    objectUrls.current.clear();
    setNotes('');
    setSampleNotesUntouched(false);
    setVoice('');
    setSamples(['', '', '']);
    setPhotos([]);
    setMode(null);
    setLoading(false);
    setInputStep(1);
    setInputSession((current) => current + 1);
    if (inputRef.current) inputRef.current.value = '';
  };

  const draft = () => {
    if (loading) return;
    setCaptionRevisions({});
    setMode(null);
    if (!notes.trim() || photos.length === 0 || samples.every((link) => !link.trim()) ||
      samples.some((link) => link.trim() && !link.trim().startsWith('https://'))) {
      return;
    }
    setLoading(true);
    timerRef.current = setTimeout(() => {
      setLoading(false);
      timerRef.current = null;
      if (!sampleNotesUntouched && /very sustainable|recycled/i.test(notes)) {
        setMode('special');
      } else {
        setMode('standard');
      }
    }, 2000);
  };

  const special = mode === 'special';
  const captionData: Caption[] = (special ? [
    {
      text: 'Made with recycled materials and ready for a new home. Find us at the flea market.',
      highlight: 'Made with recycled materials',
      facts: [
        { text: 'made with recycled materials', found: true, claim: true, note: 'kept as written, no numbers added' },
        { text: 'at the flea market', found: true },
      ],
    },
    {
      text: 'Clothes made with recycled materials, now at the flea market.',
      highlight: 'made with recycled materials',
      facts: [
        { text: 'made with recycled materials', found: true, claim: true, note: 'kept as written, no numbers added' },
        { text: 'at the flea market', found: true },
      ],
    },
    {
      text: 'Come see what we made with recycled materials at the flea market.',
      highlight: 'made with recycled materials',
      facts: [
        { text: 'made with recycled materials', found: true, claim: true, note: 'kept as written, no numbers added' },
        { text: 'at the flea market', found: true },
      ],
    },
  ] : [
    {
      text: 'Clothes made with recycled materials, now at the flea market.',
      facts: [
        { text: 'Selling clothes at the flea market', found: true },
        { text: 'Clothes made with recycled materials', found: true },
      ],
    },
    {
      text: 'Thanks to everyone who stopped by to browse the racks.',
      facts: [
        { text: 'People stopped by to browse', found: true },
      ],
    },
    {
      text: 'Our most sustainable market day yet.',
      facts: [
        { text: 'Most sustainable market day yet', found: false, note: 'unsupported claim, not in notes' },
      ],
    },
  ]).map((caption, index) => {
    const revision = captionRevisions[index] ?? 0;
    return revision > 0
      ? replacementCaptions[(index + revision - 1) % replacementCaptions.length]
      : caption;
  });

  const setAside = photos.length > 2 ? [photos[photos.length - 1], photos[photos.length - 2]] : [];
  const suggested = photos.filter((photo) => !setAside.some((item) => item.id === photo.id)).slice(0, 8);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner" style={{ display: 'flex', alignItems: 'center' }}>
          <a href={import.meta.env.BASE_URL} className="brand" data-testid="link-brand-home">
            <Icon kind="mark" />
            <span className="brand-name">RackRecap</span>
          </a>
          <span className="prototype-chip">Team prototype</span>
        </div>
      </header>

      <main className="page-wrap">
        <section className="intro" aria-labelledby="page-title">
          <div>
            <div className="eyebrow">A little help telling your story</div>
            <h1 id="page-title">RackRecap</h1>
            <p className="intro-tagline">Event photos and notes in, a photo order and honest captions out.</p>
            <p className="intro-copy">For founders of small, sustainability-focused brands: turn event photos and rough notes into a suggested photo order and captions that use only the facts you provide.</p>
          </div>
          {inputStep === 1 && <aside className="tip-card prototype-guide" aria-labelledby="prototype-guide-title">
            <h2 id="prototype-guide-title">How this prototype works</h2>
            <ul>
              <li><strong>Working</strong>photo upload, input checks, copy and review</li>
              <li><strong>Simulated</strong>photo ordering, captions, fact checks, voice matching</li>
              <li><strong>Planned</strong>live AI, swap and reorder photos</li>
            </ul>
          </aside>}
        </section>

        <div className="workspace">
          <section className="panel" aria-labelledby="input-title">
            <div className="panel-head">
              <div>
                <h2 className="panel-title" id="input-title">Your story ingredients</h2>
                <p className="panel-subtitle">A few notes in, a starting point out.</p>
              </div>
              <span className="step-number">01 / INPUT</span>
            </div>
            <InputWizard
              key={inputSession}
              step={inputStep}
              onStepChange={setInputStep}
              photos={photos}
              notes={notes}
              voice={voice}
              links={samples}
              onNotesChange={(value) => { setNotes(value); setSampleNotesUntouched(false); setMode(null); }}
              onVoiceChange={setVoice}
              onLinkChange={(index, value) => { setSamples((current) => current.map((item, itemIndex) => itemIndex === index ? value : item)); setMode(null); }}
              onFilesChange={addFiles}
              onRemovePhoto={removePhoto}
              inputRef={inputRef}
              uploadIcon={<Icon kind="upload" />}
              onUseSample={useSample}
              onStartOver={startOver}
              onDraft={draft}
              loading={loading}
            />
          </section>

          <section className="panel result-panel" aria-labelledby="result-title" aria-live="polite">
            <div className="panel-head">
              <div>
                <h2 className="panel-title" id="result-title">Your draft space</h2>
                <p className="panel-subtitle">A starting point, never the final word.</p>
              </div>
              <span className="step-number">02 / REVIEW</span>
            </div>
            {loading ? (
              <div className="result-body">
                <div className="analyzing" data-testid="status-analyzing"><span className="analyzing-dot" />Analyzing photos…</div>
              </div>
            ) : mode === 'standard' || mode === 'special' ? (
              <div className="result-body">
                <div className="result-kicker">Ready for your edit</div>
                <h3 className="result-heading" data-testid="text-result-heading">{special ? 'A story worth sharing' : 'A first pass at your story'}</h3>
                <p className="result-intro">Review every detail, then shape it to sound like your team.</p>
                <div className="full-results-grid">
                  <div className="photo-column">
                    <div className="section-label"><span>Suggested photos (in order)</span><small>{suggested.length} photos</small></div>
                    <div className="suggested-grid">
                      {suggested.map((photo, index) => (
                        <article className="suggested-card" key={`suggest-${photo.id}`} data-testid={`suggested-photo-${photo.id}`}>
                          <div className="suggested-image">
                            <img src={photo.src} alt={`${photo.name}, suggested photo ${index + 1}`} />
                          </div>
                          {special && index === 0 && <div className="person-flag" data-testid="flag-person-prominent">person prominent, not identified</div>}
                          <div className="suggested-reason">{photoReasons[index % photoReasons.length]}</div>
                        </article>
                      ))}
                    </div>
                    <div className="section-label"><span>Set aside</span><small>Worth another look</small></div>
                    <div className="set-aside">
                      {setAside.map((photo, index) => (
                        <div className="aside-row" key={`aside-${photo.id}`} data-testid={`set-aside-photo-${photo.id}`}>
                          <img src={photo.src} alt={`${photo.name}, set aside`} />
                          <div><div className="aside-name">{photo.name}</div><div className="aside-reason">{index === 0 ? 'Blurry; a sharper frame may tell this moment better.' : 'Near-duplicate; the other frame gives the set more variety.'}</div></div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="caption-column">
                    <div className="section-label"><span>Caption options</span><small>3 starting points</small></div>
                    <div className="caption-list">
                      {captionData.map((caption, index) => (
                        <CaptionReview
                          key={`caption-${index}-${captionRevisions[index] ?? 0}`}
                          index={index + 1}
                          text={caption.text}
                          onReject={() => setCaptionRevisions((current) => ({
                            ...current,
                            [index]: (current[index] ?? 0) + 1,
                          }))}
                          highlight={caption.highlight}
                          unsupportedFacts={caption.facts.filter((fact) => !fact.found).map((fact) => fact.text)}
                        >
                          <div className="caption-facts">
                            <div className="fact-label">Facts in this caption</div>
                            <div className="fact-chips">
                              {caption.facts.map((fact, factIndex) => {
                                const found = fact.found;
                                return <span className={`fact-chip ${found ? 'found' : 'not-found'} ${fact.claim ? 'sustainability-fact' : ''}`} key={`fact-${index}-${factIndex}`} data-testid={`fact-${index + 1}-${factIndex + 1}`}>
                                  {fact.claim ? <span className="claim-highlight">{fact.text}</span> : fact.text}
                                  {' — '}{found ? 'Found in notes' : 'Not in notes'}
                                  {fact.note && <strong className={`claim-note${fact.claim ? ' claim-highlight' : ''}`}>{fact.note}</strong>}
                                </span>;
                              })}
                            </div>
                          </div>
                        </CaptionReview>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="result-empty">
                <div className="empty-art"><Icon kind="spark" /></div>
                <h3>A good story starts here.</h3>
                <p>Add event notes and photos, then draft a few caption ideas for your team to review.</p>
              </div>
            )}
          </section>
        </div>
        <footer className="footer-note" data-testid="text-prototype-disclaimer">RackRecap prototype: results are prewritten. Nothing posts automatically.</footer>
      </main>
    </div>
  );
}

export default App;
