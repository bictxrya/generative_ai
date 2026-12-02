# RackRecap: Final Product Requirements Document

## 1. Problem and primary user
**User:** the founder and creative director of a small sustainability-driven fashion, music, and community brand who also makes the brand's social content.
**Context:** right after an event, with a full camera roll, rough notes, and little time.
**Problem:** choosing photos takes about 85% of the time on a post (about 4 hours for a recap post, from my own workflow), and caption shortcuts sound generic or add details that weren't true. Overstated sustainability claims are also a trust risk (the FTC Green Guides advise against unqualified claims like "eco-friendly").
**Intended benefit:** a reviewable photo order and captions that use only the founder's facts, so the founder keeps control and spends less time.

## 2. Central user journey
1. The user moves through a step-by-step input flow: adds event photos (any number), event notes, an optional voice guide, and a link to a past post.
2. They press Draft and see a short "Analyzing photos" screen.
3. The result shows photos in a suggested order with a reason each, set-aside photos, and 2-3 captions with a facts panel (found or not found in the notes, sustainability claims highlighted).
4. Captions with an unsupported claim require a review step (Copy anyway, Edit, or Reject) before copying.
5. The founder copies a caption and posts manually. Nothing posts automatically.

## 3. Features and status
| Feature | Status |
| --- | --- |
| Photo upload with thumbnails | Functional |
| Step-by-step input flow and input checks (photos, notes, https:// link) | Functional |
| Review step on unsupported captions (Copy anyway, Edit, Reject, Restore) | Functional |
| Copy to clipboard, Start over | Functional |
| Photo ordering and reasons | Simulated (follows upload order; generic reasons) |
| Captions, fact labels, claim highlights, alternative captions after Reject | Simulated (prewritten) |
| Voice matching from past-post link | Simulated (link saved, never read) |
| Re-checking edited captions | Not implemented |
| Photo swap and reorder | Planned |
| Live vision and language models | Planned |
| Auto-posting or scheduling | Excluded by design |

## 4. AI role
**Task:** a vision model tags and ranks photos for brand fit and variety and explains each pick; a language model drafts captions in the brand's voice and lists their facts so they can be checked against the notes.
**Inputs:** photos, event notes, a voice guide, and past-post references.
**Outputs:** ordered photos with reasons, set-aside photos, 2-3 captions with a facts panel.
**Place in the flow:** after the input steps and before the founder's review.
**User control:** every pick and caption can be overridden, unsupported claims need an explicit choice, and nothing posts automatically.
**Why AI instead of rules, search, or templates:** code can filter blur and duplicates, but judging whether photos fit a brand's look and tell a varied story is a visual judgment fixed rules can't make, and templates help with structure but not voice.

## 5. Implementation overview
The prototype is a single-page web app built in Replit with no backend, database, or API keys. The interface handles uploads, validation, and the review step in code. Results are prewritten and chosen by simple rules: the sample-event button, or keywords such as "recycled" and "very sustainable" in the notes. The prewritten content was written with help from Claude and entered through Replit prompts. No live model is connected, and nothing is stored.

## 6. Evidence and decisions
Links: [test table](README.md#evaluation), [peer feedback response](README.md#response-to-peer-feedback), [before-and-after](README.md#before-and-after).
- **Review step before copying (decision from feedback):** a reviewer noted the unsupported caption's copy button looked identical to the others. Before, one click copied it; after, a review step is required. The risk test passed in the prototype.
- **Retesting caught regressions:** fixes for the minimum-photo message, claim-trap captions, and per-field errors broke again after later prompts, and retesting found them. This shows why each change needs a retest.
- **Clarity (feedback):** two reviewers were unsure of the purpose or inputs, and one was confused by the sample post field. A step-by-step flow with helper text made a retest with one person easier to follow.
- **What the evidence supports:** the workflow is understandable and the review step works.
- **What remains uncertain:** whether real model output would pick photos I'd choose, keep the brand's voice, or catch invented facts, and whether the tool saves time.

## 7. Limitations and next priorities
**Supported use:** one event's photos and notes, with sample or synthetic data, reviewed by the founder.
**Limits:** results don't respond to different photos or notes, links aren't read, edited captions aren't re-checked, and no swap or reorder.
**Next priorities:** (1) connect a live model and compare its picks and fact flags with my own judgment, repeating inputs to see if output varies; (2) time one real post against my 4-hour baseline; (3) add photo swap and reorder.
