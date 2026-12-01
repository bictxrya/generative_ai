import { useEffect, useRef, useState, type ChangeEvent, type ReactNode, type RefObject } from 'react';

const stepNames = ['Photos', 'Event notes', 'Your voice', 'Review and draft'];
type Photo = { id: string; name: string; src: string; demo: boolean };

type InputWizardProps = {
  step: number;
  onStepChange: (step: number) => void;
  photos: Photo[];
  notes: string;
  voice: string;
  links: string[];
  onNotesChange: (notes: string) => void;
  onVoiceChange: (voice: string) => void;
  onLinkChange: (index: number, link: string) => void;
  onFilesChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onRemovePhoto: (photo: Photo) => void;
  inputRef: RefObject<HTMLInputElement | null>;
  uploadIcon: ReactNode;
  onUseSample: () => void;
  onStartOver: () => void;
  onDraft: () => void;
  loading: boolean;
};

export function InputWizard({
  step, onStepChange, photos, notes, voice, links, onNotesChange, onVoiceChange,
  onLinkChange, onFilesChange, onRemovePhoto, inputRef, uploadIcon,
  onUseSample, onStartOver, onDraft, loading,
}: InputWizardProps) {
  const [attempted, setAttempted] = useState<number[]>([]);
  const [completed, setCompleted] = useState<number[]>(step === 4 ? [1, 2, 3] : []);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const invalidLinks = links.map((link) => Boolean(link.trim()) && !link.trim().startsWith('https://'));
  const missingLink = links.every((link) => !link.trim());
  const validity = [photos.length > 0, Boolean(notes.trim()), !missingLink && !invalidLinks.some(Boolean)];
  const showError = attempted.includes(step);

  useEffect(() => { headingRef.current?.focus({ preventScroll: true }); }, [step]);

  function next() {
    setAttempted((current) => [...new Set([...current, step])]);
    if (!validity[step - 1]) return;
    setCompleted((current) => [...new Set([...current, step])]);
    onStepChange(step + 1);
  }

  function draft() {
    const invalidStep = validity.findIndex((valid) => !valid);
    if (invalidStep >= 0) {
      setAttempted((current) => [...new Set([...current, invalidStep + 1])]);
      onStepChange(invalidStep + 1);
      return;
    }
    onDraft();
  }

  return (
    <div className="form-content">
      <h3 className="wizard-progress-title" tabIndex={-1} ref={headingRef} data-testid="wizard-progress-title">
        Step {step} of 4: {stepNames[step - 1]}
      </h3>
      <nav aria-label="Input progress" className="wizard-progress">
        {stepNames.map((name, index) => {
          const number = index + 1;
          const checked = completed.includes(number) && validity.slice(0, number).every(Boolean);
          return (
            <button
              type="button"
              className={`wizard-step${step === number ? ' current' : ''}`}
              key={name}
              aria-current={step === number ? 'step' : undefined}
              aria-label={`${checked ? 'Completed: ' : ''}${name}`}
              disabled={loading || number >= step || !checked}
              onClick={() => onStepChange(number)}
              data-testid={`wizard-step-${number}`}
            >
              <span aria-hidden="true">{checked ? '✓' : number}</span> {name}
            </button>
          );
        })}
      </nav>

      {step === 1 && (
        <div className="field">
          <div className="field-top"><label htmlFor="photo-upload">Photos</label></div>
          <p className="result-intro">Add the photos from your event. Any number works.</p>
          <div className="upload-zone">
            <div className="upload-symbol">{uploadIcon}</div>
            <div className="upload-copy"><strong>Bring the moments</strong><span>Choose image files from your device.</span></div>
            <input ref={inputRef} id="photo-upload" className="file-input" aria-label="Choose image files"
              aria-invalid={showError && !validity[0]} aria-describedby={showError && !validity[0] ? 'error-photos' : undefined}
              data-testid="input-photo-upload" type="file" accept="image/*" multiple onChange={onFilesChange} />
            <button type="button" className="upload-button" data-testid="button-choose-photos" onClick={() => inputRef.current?.click()}>Choose photos</button>
          </div>
          {photos.length > 0 ? (
            <>
              <div className="photo-strip" aria-label={`${photos.length} selected photos`}>
                {photos.map((photo, index) => (
                  <div className="photo-thumb" key={photo.id} data-testid={`photo-preview-${photo.id}`}>
                    <img src={photo.src} alt={`${photo.name}, photo ${index + 1}`} />
                    <span className="photo-index">{index + 1}</span>
                    <button type="button" className="remove-photo" aria-label={`Remove ${photo.name}`} data-testid={`button-remove-photo-${photo.id}`} onClick={() => onRemovePhoto(photo)}>×</button>
                  </div>
                ))}
              </div>
              <div className="photo-count" data-testid="text-photo-count">{photos.length} {photos.length === 1 ? 'photo' : 'photos'} ready</div>
            </>
          ) : <div className="photo-count" data-testid="text-photo-count">No photos added yet</div>}
          {showError && !validity[0] && <div className="field-error" id="error-photos" data-testid="error-photos" role="alert">Add photos before continuing</div>}
          <div className="wizard-sample"><button type="button" className="quiet-button" data-testid="button-use-sample" onClick={onUseSample}>Use sample event</button></div>
        </div>
      )}

      {step === 2 && (
        <div className="field">
          <div className="field-top"><label htmlFor="event-notes">Event notes</label></div>
          <p className="result-intro">Describe what happened in a few lines: where, when, what you sold or showed.</p>
          <textarea id="event-notes" className="text-field" data-testid="input-event-notes" value={notes}
            aria-invalid={showError && !validity[1]} aria-describedby={showError && !validity[1] ? 'error-event-notes' : undefined}
            onChange={(event) => onNotesChange(event.target.value)}
            placeholder="Who was there? What did you do? Anything worth remembering?" />
          {showError && !validity[1] && <div className="field-error" id="error-event-notes" data-testid="error-event-notes" role="alert">Add event notes before continuing</div>}
        </div>
      )}

      {step === 3 && (
        <>
          <p className="result-intro" id="post-link-helper">Optional: describe how your brand sounds. Add at least one link to a past post as a voice reference. The prototype saves it but doesn't read it yet.</p>
          <div className="field">
            <div className="field-top"><label htmlFor="voice-guide">Voice guide</label></div>
            <textarea id="voice-guide" className="text-field short-field" data-testid="input-voice-guide" value={voice} onChange={(event) => onVoiceChange(event.target.value)} placeholder="For example: warm, direct, neighborly." />
          </div>
          <div className="field">
            <div className="field-top"><label htmlFor="sample-post-1">Sample posts</label></div>
            <div className="wizard-links">
              {links.map((link, index) => (
                <div key={index}>
                  <label htmlFor={`sample-post-${index + 1}`}>Sample post {index + 1}</label>
                  <input id={`sample-post-${index + 1}`} type="text" inputMode="url" className="text-field link-input"
                    data-testid={`input-sample-post-${index + 1}`} value={link}
                    aria-invalid={showError && (invalidLinks[index] || (missingLink && index === 0))}
                    aria-describedby={showError && invalidLinks[index] ? `error-sample-post-${index + 1}` : showError && missingLink ? 'error-missing-post-link' : 'post-link-helper'}
                    onChange={(event) => onLinkChange(index, event.target.value)}
                    placeholder="Paste an Instagram post link, e.g. https://www.instagram.com/p/..." />
                  {showError && invalidLinks[index] && <div className="field-error" id={`error-sample-post-${index + 1}`} data-testid={`error-sample-post-${index + 1}`} role="alert">Paste a full link starting with https://</div>}
                </div>
              ))}
            </div>
            {showError && missingLink && <div className="field-error" id="error-missing-post-link" data-testid="error-missing-post-link" role="alert">Paste a full link starting with https://</div>}
          </div>
        </>
      )}

      {step === 4 && (
        <div className="wizard-summary" data-testid="wizard-summary">
          <div>
            <div className="field-top"><strong>Photos</strong><button type="button" className="caption-restore" aria-label="Edit photos" onClick={() => onStepChange(1)}>Edit</button></div>
            <p>{photos.length} {photos.length === 1 ? 'photo' : 'photos'}</p>
          </div>
          <div>
            <div className="field-top"><strong>Event notes</strong><button type="button" className="caption-restore" aria-label="Edit event notes" onClick={() => onStepChange(2)}>Edit</button></div>
            <p>{notes}</p>
          </div>
          <div>
            <div className="field-top"><strong>Past post links</strong><button type="button" className="caption-restore" aria-label="Edit past post links" onClick={() => onStepChange(3)}>Edit</button></div>
            {links.filter((link) => link.trim()).map((link, index) => <p key={index}>{link.trim()}</p>)}
          </div>
        </div>
      )}

      <div className="actions">
        <div className="wizard-navigation">
          {step > 1 && <button type="button" className="quiet-button" data-testid="button-back" disabled={loading} onClick={() => onStepChange(step - 1)}>Back</button>}
          {step < 4
            ? <button type="button" className="primary-button" data-testid="button-next" onClick={next}>Next</button>
            : <button type="button" className="primary-button" data-testid="button-draft" disabled={loading} onClick={draft}>Draft</button>}
        </div>
        <button type="button" className="quiet-button" data-testid="button-start-over" onClick={onStartOver}>Start over</button>
      </div>
    </div>
  );
}
