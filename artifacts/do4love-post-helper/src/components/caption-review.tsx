import { useState, type ReactNode } from 'react';

type CaptionReviewProps = {
  text: string;
  highlight?: string;
  unsupportedFacts: string[];
  index: number;
  children?: ReactNode;
  textTestId?: string;
  onReject?: () => void;
};

export function CaptionReview({ text, highlight, unsupportedFacts, index, children, textTestId, onReject }: CaptionReviewProps) {
  const [reviewing, setReviewing] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editedText, setEditedText] = useState(text);
  const [rejected, setRejected] = useState(false);
  const [copyStatus, setCopyStatus] = useState('');
  const needsReview = unsupportedFacts.length > 0 && !editing;

  async function copyCaption() {
    setCopyStatus('');
    try {
      const value = editing ? editedText : text;
      try {
        if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(value);
      } catch {
        const field = document.createElement('textarea');
        field.value = value;
        field.style.position = 'fixed';
        field.style.left = '-9999px';
        document.body.appendChild(field);
        try {
          field.select();
          if (!document.execCommand('copy')) throw new Error('Copy failed');
        } finally {
          field.remove();
        }
      }
      setCopyStatus('Copied!');
    } catch {
      setCopyStatus('Could not copy. Please select and copy the caption text.');
    }
  }

  if (rejected) {
    return (
      <div data-testid={`rejected-caption-${index}`}>
        <button type="button" className="caption-restore" onClick={() => {
          setRejected(false);
          setReviewing(false);
          setCopyStatus('');
        }}>Restore</button>
      </div>
    );
  }

  return (
    <article className="caption-card" data-testid={`caption-card-${index}`}>
      <div className="caption-text">
        {editing ? (
          <textarea
            className="text-field"
            aria-label={`Edit caption ${index}`}
            value={editedText}
            onChange={(event) => { setEditedText(event.target.value); setCopyStatus(''); }}
            autoFocus
          />
        ) : (
          <div data-testid={textTestId}>
            {highlight && text.includes(highlight)
              ? text.split(highlight).map((part, partIndex, parts) => (
                <span key={partIndex}>{part}{partIndex < parts.length - 1 && (
                  <mark className="claim-highlight" data-testid={`highlight-sustainability-${index}`}>{highlight}</mark>
                )}</span>
              ))
              : text}
          </div>
        )}
        <div className="caption-review-actions">
          <button
            type="button"
            className={`quiet-button${needsReview ? ' unsupported-review-button' : ''}`}
            data-testid={`button-${needsReview ? 'review' : 'copy'}-caption-${index}`}
            aria-expanded={needsReview ? reviewing : undefined}
            aria-controls={needsReview ? `caption-review-options-${index}` : undefined}
            onClick={() => needsReview ? setReviewing((current) => !current) : void copyCaption()}
          >{needsReview ? 'Review unsupported claim' : 'Copy caption'}</button>
          {unsupportedFacts.length > 0 && (
            <span className="caption-claim-warning">
              Contains a claim not in your notes: {unsupportedFacts.join('; ')}.
            </span>
          )}
        </div>
        {needsReview && reviewing && (
          <div className="caption-review-actions" id={`caption-review-options-${index}`}>
            <button type="button" className="quiet-button" onClick={() => void copyCaption()}>Copy anyway</button>
            <button type="button" className="quiet-button" onClick={() => {
              setEditing(true);
              setReviewing(false);
              setCopyStatus('');
            }}>Edit caption</button>
            <button type="button" className="quiet-button" onClick={() => {
              if (onReject) {
                onReject();
              } else {
                setRejected(true);
                setReviewing(false);
              }
            }}>Reject caption</button>
          </div>
        )}
        {copyStatus && <div className="field-helper" role="status">{copyStatus}</div>}
      </div>
      {children}
    </article>
  );
}
