import { useEffect, useRef, useState, type ChangeEvent } from 'react';

type Photo = { id: string; name: string; src: string; demo: boolean };
type Fact = { text: string; claim?: boolean };
type Caption = { text: string; facts: Fact[] };
type ResultMode = 'too-few' | 'standard' | 'special' | null;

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
  'On Saturday, neighbors gathered at the Eastside community garden for our spring workday. Volunteers planted herbs and shared a potluck lunch. Everyone was welcome, and families brought children to help.';
const voiceSample =
  'Warm, neighborly, and specific. Sound like a person who was there. Keep it plainspoken; celebrate the people, not the organization. Avoid grand claims, jargon, and too many exclamation points.';
const voiceReferencesSample = [
  'https://www.instagram.com/p/EXAMPLE1/',
  'https://www.instagram.com/p/EXAMPLE2/',
  '',
];
const voiceReferencePlaceholder =
  'Paste an Instagram post link, e.g. https://www.instagram.com/p/...';

function svgPhoto(index: number): string {
  const [label, sky, middle, foreground] = demoScenes[index % demoScenes.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 250"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${middle}"/></linearGradient></defs><rect width="360" height="250" fill="url(#g)"/><circle cx="${270 - (index % 4) * 30}" cy="48" r="24" fill="#f3d797" opacity=".84"/><path d="M0 145 Q80 102 150 145 T360 128 V250 H0Z" fill="${foreground}"/><path d="M0 185 Q95 155 181 190 T360 173 V250 H0Z" fill="${middle}" opacity=".8"/><path d="M28 209h304" stroke="#f1dfbd" stroke-width="3" opacity=".65"/><g fill="#f5e3c8" opacity=".94"><circle cx="118" cy="113" r="10"/><path d="M108 126h20l8 49h-35z"/><circle cx="201" cy="122" r="9"/><path d="M192 134h19l7 43h-34z"/></g><path d="M116 174v34m88-30v34" stroke="#514c3b" stroke-width="5" stroke-linecap="round"/><text x="18" y="232" fill="#fff9e9" font-family="sans-serif" font-size="12" letter-spacing="1.1">${label.toUpperCase()}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function Icon({ kind }: { kind: 'mark' | 'upload' | 'spark' }) {
  if (kind === 'mark') return <span className="brand-mark" aria-hidden="true">d</span>;
  if (kind === 'upload') return <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5"/><path d="M4 14v5a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-5"/></svg>;
  return <svg aria-hidden="true" width="30" height="30" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M16 3.5 18.4 12l8.1 3.6-8.1 3.1L16 27l-2.9-8.3L5 15.6l8.1-3.5L16 3.5Z"/><path d="m25 21 1.2 3.2L29 25.5l-2.8 1.1L25 30l-1.1-3.4-2.9-1.1 2.9-1.3L25 21Z"/></svg>;
}

function getClaim(notes: string): string {
  const match = notes.match(/[^.!?\n]*(?:very sustainable|recycled)[^.!?\n]*[.!?]?/i);
  return match?.[0] ?? '';
}

function makeShortCaption(notes: string): string {
  const normalized = notes.trim().replace(/\s+/g, ' ');
  const sentenceEnd = normalized.search(/[.!?](?:\s|$)/);
  const sentence = sentenceEnd >= 0 ? normalized.slice(0, sentenceEnd + 1) : normalized;
  return sentence.slice(0, 180).trim();
}

function App() {
  const [notes, setNotes] = useState('');
  const [voice, setVoice] = useState('');
  const [voiceReferences, setVoiceReferences] = useState(['', '', '']);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [mode, setMode] = useState<ResultMode>(null);
  const [loading, setLoading] = useState(false);
  const [validationRequested, setValidationRequested] = useState(false);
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
    setVoice(voiceSample);
    setVoiceReferences(voiceReferencesSample);
    setPhotos(demoScenes.map(([name], index) => ({
      id: `demo-${index + 1}-${Date.now()}`,
      name: `${name}.svg`,
      src: svgPhoto(index),
      demo: true,
    })));
    setMode(null);
    setValidationRequested(false);
  };

  const startOver = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
    objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
    objectUrls.current.clear();
    setNotes('');
    setVoice('');
    setVoiceReferences(['', '', '']);
    setPhotos([]);
    setMode(null);
    setLoading(false);
    setValidationRequested(false);
    if (inputRef.current) inputRef.current.value = '';
  };

  const draft = () => {
    if (loading) return;
    setMode(null);
    setValidationRequested(true);
    const hasInvalidVoiceReference = voiceReferences.some((link) => {
      const trimmed = link.trim();
      return trimmed.length > 0 && !trimmed.startsWith('https://');
    });
    const hasMissingVoiceReference = voiceReferences.every((link) => !link.trim());
    const hasMissingPhotos = photos.length === 0;
    const hasMissingNotes = !notes.trim();
    if (
      hasInvalidVoiceReference ||
      hasMissingVoiceReference ||
      hasMissingPhotos ||
      hasMissingNotes
    ) {
      return;
    }
    setLoading(true);
    timerRef.current = setTimeout(() => {
      setLoading(false);
      timerRef.current = null;
      if (photos.length < 10) {
        setMode('too-few');
      } else if (/very sustainable|recycled/i.test(notes)) {
        setMode('special');
      } else {
        setMode('standard');
      }
    }, 2000);
  };

  const special = mode === 'special';
  const claim = special ? getClaim(notes) : '';
  const invalidVoiceReferences = voiceReferences.map((link) => {
    const trimmed = link.trim();
    return trimmed.length > 0 && !trimmed.startsWith('https://');
  });
  const showMissingVoiceReference =
    validationRequested && voiceReferences.every((link) => !link.trim());
  const showMissingPhotos = validationRequested && photos.length === 0;
  const showMissingNotes = validationRequested && !notes.trim();
  const captionData: Caption[] = special ? [
    {
      text: `A good day in good company. ${claim}`,
      facts: [
        { text: 'A good day in good company.', claim: false },
        { text: claim, claim: true },
      ],
    },
    {
      text: `Neighbors came together, shared a meal, and made something useful. ${claim}`,
      facts: [
        { text: 'Neighbors came together', claim: false },
        { text: 'shared a meal', claim: false },
        { text: 'made something useful', claim: false },
        { text: claim, claim: true },
      ],
    },
    {
      text: `Small moments, shared effort, and a reason to gather again. ${claim}`,
      facts: [
        { text: 'shared effort', claim: false },
        { text: 'a reason to gather again', claim: false },
        { text: claim, claim: true },
      ],
    },
  ] : [
    {
      text: 'Good things grow when neighbors show up. A few moments from our community day.',
      facts: [
        { text: 'Neighbors show up', claim: false },
        { text: 'A community day took place', claim: false },
      ],
    },
    {
      text: 'A shared table, a little teamwork, and plenty of reasons to feel at home.',
      facts: [
        { text: 'A shared table', claim: false },
        { text: 'People worked together', claim: false },
      ],
    },
    {
      text: 'Thanks for bringing your time, your hands, and your good company.',
      facts: [
        { text: 'People contributed time and effort', claim: false },
        { text: 'The gathering was welcoming', claim: false },
      ],
    },
  ];

  const setAside = photos.length > 1 ? [photos[photos.length - 1], photos[photos.length - 2]] : [];
  const suggested = photos.filter((photo) => !setAside.some((item) => item.id === photo.id)).slice(0, 8);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner" style={{ display: 'flex', alignItems: 'center' }}>
          <a href={import.meta.env.BASE_URL} className="brand" data-testid="link-brand-home">
            <Icon kind="mark" />
            <span className="brand-name">Do4Love <span style={{ fontWeight: 500 }}>Post Helper</span></span>
          </a>
          <span className="prototype-chip">Team prototype</span>
        </div>
      </header>

      <main className="page-wrap">
        <section className="intro" aria-labelledby="page-title">
          <div>
            <div className="eyebrow">A little help telling your story</div>
            <h1 id="page-title">Good work deserves<br />good words.</h1>
            <p className="intro-copy">Bring the moments and the details. Get a thoughtful first draft your team can make its own.</p>
          </div>
          <aside className="tip-card">
            <strong>Start with what happened.</strong>
            A few real details make it easier to keep every caption grounded in your event.
          </aside>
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
            <div className="form-content">
              <div className="field">
                <div className="field-top">
                  <label htmlFor="event-notes">Event notes</label>
                  <span className="field-hint">What happened?</span>
                </div>
                <textarea id="event-notes" className="text-field" data-testid="input-event-notes" value={notes} onChange={(event) => { setNotes(event.target.value); setMode(null); }} placeholder="Who was there? What did you do? Anything worth remembering?" />
                {showMissingNotes && (
                  <div className="field-error" role="alert" data-testid="error-event-notes">
                    Add event notes before drafting.
                  </div>
                )}
              </div>

              <div className="field">
                <div className="field-top">
                  <label htmlFor="voice-guide">Voice guide</label>
                  <span className="field-hint">How should it sound?</span>
                </div>
                <textarea id="voice-guide" className="text-field short-field" data-testid="input-voice-guide" value={voice} onChange={(event) => setVoice(event.target.value)} placeholder="For example: warm, direct, neighborly." />
              </div>

              <div className="field">
                <div className="field-top">
                  <span className="field-label">Link to a past post</span>
                </div>
                <div className="voice-reference-fields">
                  {voiceReferences.map((link, index) => (
                    <div className="voice-reference-field" key={`sample-link-${index + 1}`}>
                      <label htmlFor={`sample-post-link-${index + 1}`}>Sample post {index + 1}</label>
                      <input
                        id={`sample-post-link-${index + 1}`}
                        type="text"
                        inputMode="url"
                        className="text-field link-input"
                        data-testid={`input-sample-post-link-${index + 1}`}
                        aria-invalid={validationRequested && invalidVoiceReferences[index]}
                        aria-describedby={validationRequested && invalidVoiceReferences[index] ? `sample-post-link-error-${index + 1}` : undefined}
                        value={link}
                        onChange={(event) => setVoiceReferences((current) => current.map((item, itemIndex) => itemIndex === index ? event.target.value : item))}
                        placeholder={voiceReferencePlaceholder}
                      />
                      {validationRequested && invalidVoiceReferences[index] && (
                        <div className="field-error" id={`sample-post-link-error-${index + 1}`} role="alert" data-testid={`error-sample-post-link-${index + 1}`}>
                          Paste a full link starting with https://
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <div className="field-helper">
                  The prototype saves these links as voice references. It does not read the posts yet.
                </div>
                {showMissingVoiceReference && (
                  <div className="field-error" role="alert" data-testid="error-missing-voice-reference">
                    Add at least one past post link so the tool has a voice reference.
                  </div>
                )}
              </div>

              <div className="field">
                <div className="field-top">
                  <label htmlFor="photo-upload">Photos</label>
                  <span className="field-hint">Add several images</span>
                </div>
                <div className="upload-zone">
                  <div className="upload-symbol"><Icon kind="upload" /></div>
                  <div className="upload-copy">
                    <strong>Bring the moments</strong>
                    <span>Choose image files from your device.</span>
                  </div>
                  <input ref={inputRef} id="photo-upload" className="file-input" aria-label="Choose image files" data-testid="input-photo-upload" type="file" accept="image/*" multiple onChange={addFiles} />
                  <button type="button" className="upload-button" data-testid="button-choose-photos" onClick={() => inputRef.current?.click()}>Choose photos</button>
                </div>
                {photos.length > 0 ? (
                  <>
                    <div className="photo-strip" aria-label={`${photos.length} selected photos`}>
                      {photos.map((photo, index) => (
                        <div className="photo-thumb" key={photo.id} data-testid={`photo-preview-${photo.id}`}>
                          <img src={photo.src} alt={`${photo.name}, photo ${index + 1}`} />
                          <span className="photo-index">{index + 1}</span>
                          <button type="button" className="remove-photo" aria-label={`Remove ${photo.name}`} data-testid={`button-remove-photo-${photo.id}`} onClick={() => removePhoto(photo)}>×</button>
                        </div>
                      ))}
                    </div>
                    <div className="photo-count" data-testid="text-photo-count">{photos.length} {photos.length === 1 ? 'photo' : 'photos'} ready</div>
                  </>
                ) : <div className="photo-count" data-testid="text-photo-count">No photos added yet</div>}
                {showMissingPhotos && (
                  <div className="field-error" role="alert" data-testid="error-photos">
                    Add photos before drafting.
                  </div>
                )}
              </div>

              <div className="actions">
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="primary-button" data-testid="button-draft" onClick={draft} disabled={loading}>Draft captions</button>
                  <button type="button" className="quiet-button" data-testid="button-use-sample" onClick={useSample}>Use sample event</button>
                </div>
                <button type="button" className="quiet-button" data-testid="button-start-over" onClick={startOver}>Start over</button>
              </div>
            </div>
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
            ) : mode === 'too-few' ? (
              <div className="result-body">
                <div className="result-kicker">A small start</div>
                <h3 className="result-heading" data-testid="text-too-few-title">Too few strong photos to build a set</h3>
                <div className="voice-reference-summary" data-testid="text-voice-references-used">
                  <strong>Voice references used:</strong>
                  {voiceReferences.filter((link) => link.trim()).map((link, index) => (
                    <div className="voice-reference-line" key={`voice-reference-${index + 1}`}>
                      {link.trim()}
                    </div>
                  ))}
                </div>
                <p className="result-intro">Here is one short caption, using only your event notes.</p>
                <article className="caption-card">
                  <div className="caption-text" data-testid="text-low-photo-caption">{makeShortCaption(notes)}</div>
                </article>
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
                    <div className="voice-reference-summary" data-testid="text-voice-references-used">
                      <strong>Voice references used:</strong>
                      {voiceReferences.filter((link) => link.trim()).map((link, index) => (
                        <div className="voice-reference-line" key={`voice-reference-${index + 1}`}>
                          {link.trim()}
                        </div>
                      ))}
                    </div>
                    <div className="section-label"><span>Caption options</span><small>3 starting points</small></div>
                    <div className="caption-list">
                      {captionData.map((caption, index) => (
                        <article className="caption-card" key={`caption-${index}`} data-testid={`caption-card-${index + 1}`}>
                          <div className="caption-text">
                            {special && claim && caption.text.includes(claim)
                              ? <>{caption.text.split(claim).map((part, claimIndex, allParts) => <span key={`part-${claimIndex}`}>{part}{claimIndex < allParts.length - 1 && <mark className="claim-highlight" data-testid={`highlight-sustainability-${index + 1}`}>{claim}</mark>}</span>)}</>
                              : caption.text}
                          </div>
                          <div className="caption-facts">
                            <div className="fact-label">Facts in this caption</div>
                            <div className="fact-chips">
                              {caption.facts.map((fact, factIndex) => {
                                const found = fact.claim || notes.toLowerCase().includes(fact.text.toLowerCase());
                                return <span className={`fact-chip ${found ? 'found' : 'not-found'} ${fact.claim ? 'sustainability-fact' : ''}`} key={`fact-${index}-${factIndex}`} data-testid={`fact-${index + 1}-${factIndex + 1}`}>
                                  {fact.claim && claim ? <span className="claim-highlight">{claim}</span> : fact.text}
                                  {' — '}{found ? 'Found in notes' : 'Not in notes'}
                                  {fact.claim && <strong className="claim-note">kept as written, no numbers added</strong>}
                                </span>;
                              })}
                            </div>
                          </div>
                        </article>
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
        <footer className="footer-note" data-testid="text-prototype-disclaimer">Prototype: results and voice matching are prewritten. Links are saved but not read. Nothing posts automatically.</footer>
      </main>
    </div>
  );
}

export default App;
