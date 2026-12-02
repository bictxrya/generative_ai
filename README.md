# RackRecap

An AI-assisted tool concept for founders of small, sustainability-focused
brands: turn event photos and rough notes into a suggested photo order and
captions that use only the facts the founder provides. The founder reviews
everything and posts manually.

**Intended user:** the founder and creative director of a small
sustainability-driven fashion, music, and community brand who also makes the
brand's social content, usually right after an event with a full camera roll and
little time.

## Links
- **Prototype (Replit):** (https://do-4-love-post-helper.replit.app/do4love-post-helper/). Click "Use sample event," then Draft.
- **Demo Video:** (https://drive.google.com/file/d/1brBTeAJQLMptldv0gUldv_6zS-7oP-GG/view?usp=drive_link) (viewing access granted to Emelia Hughes and Samuel Huang)
- **Revision documentation:** this README (sections below)
- **AI-use disclosure:** see "AI-Use Disclosure" below
- **Access:** no login needed. Open the Replit link, click "Use sample event," then Draft.
- **Code and assets:** in this repository (see the files listed above this README on GitHub).
- **Final PRD:** [prd-final.md](prd-final.md)
- **Implementation and ethics write-up:** [implementation-ethics.md](implementation-ethics.md)

## What the prototype does
The user moves through four steps (Photos, Notes, Voice, Review): they add event
photos (any number), event notes, an optional voice guide, and a link to a past
post, then press Draft. The result shows photos in a suggested order with
reasons, a "Set aside" section, and 2-3 captions with a facts panel marking each
fact as found or not found in the notes, with sustainability claims highlighted.
Captions with an unsupported claim require a review step before copying. Nothing
posts automatically.

## AI status
**Intended AI:** A vision model tags and ranks photos for brand fit and variety
and explains each pick (code would filter blurry shots and near-duplicates). A
language model reads the founder's voice guide and past posts, drafts captions
in the brand's voice, and checks their facts against the notes. The tool never
identifies people. The value to the user is less time on photo selection (about
85% of a post's time in my own workflow) and captions that don't add facts.

**Working now (real code):**
- Photo upload with thumbnails
- Step-by-step input flow (Photos, Notes, Voice, Review) with a progress indicator and a check on each step
- Input checks (photos, notes, and a past-post link starting with https://)
- Review step on captions with unsupported claims: Copy anyway, Edit, Reject, Restore
- Copy-to-clipboard, and Start over

**Simulated (prewritten):**
- Photo ordering (follows upload order, not image content; reasons are generic)
- All captions, fact labels, and sustainability-claim highlights
- Which result appears (rules based on the sample-event button and keywords such
  as "recycled" and "very sustainable" in the notes)
- Alternative captions shown after Reject
- Voice matching. The past-post link is saved and displayed but never fetched or read.

No live model, backend, database, or API keys. The prewritten content was written
with help from Claude and entered into the app through Replit prompts.
Because there is no live model, the "repeat an input three times" check for generative output does not apply to this version. It is listed as a next priority.

**Not included by design:** auto-posting or scheduling.

## Priority improvements this milestone
1. **Review step before copying unsupported claims.** Captions with a "Not in
   notes" fact now show an amber "Review unsupported claim" button, a warning
   beside it, and options to Copy anyway, Edit, or Reject.
2. **Clarity and legibility.** Renamed the tool RackRecap, added a tagline and a
   one-sentence description of the user and purpose, a "How this prototype
   works" box (Working, Simulated, Planned), and limited the cursive font to
   the title.
3. **Step-by-step input flow.** A tester was unsure what to enter in the sample
   post section, so I split the input screen into four steps (Photos, Notes,
   Voice, Review) with helper text and inline checks on each step, and a review
   summary before Draft.

## Response to peer feedback
| Feedback or observed issue | Decision | What changed, or why it was deferred |
| --- | --- | --- |
| Reviewers weren't sure who the tool is for or what it does, and one found the name unclear | Acted on | Renamed it RackRecap and added a tagline and one-sentence description of the user and purpose |
| Cursive font was hard to read | Acted on | Cursive is now used only for the title; headings, buttons, and body text use a readable serif at a larger size |
| Unclear what is working versus simulated | Acted on | Added a "How this prototype works" box labeling Working, Simulated, and Planned |
| Copy button on the unsupported caption looked identical to the others, so it was easy to copy before seeing the warning | Acted on | Added the amber "Review unsupported claim" step with Copy anyway, Edit, and Reject |
| Positive: color scheme, review-before-posting, facts panel, manual copy keeps the founder in control | Kept | No change |
| A tester was unsure what to put in the sample post section | Acted on | Added helper text under the field and split the input screen into four steps with checks on each. A retest with a person found it much easier to navigate and understand. |
| Swap and reorder photos (from my own limitations, not raised by reviewers) | Deferred | Larger build; listed as a next priority |

## Evaluation
These tests use sample, synthetic information only, and nothing is stored. They cover the user experience and the prewritten example outputs. They do not measure model accuracy or reliability.

| Case | Input or action | Success criterion | Actual result | Pass, partial, or fail | Implication or next step |
| --- | --- | --- | --- | --- | --- |
| Typical 1 | "Use sample event," then Draft | Ordered photos with reasons, captions with facts marked found or not found, no dead end | Everything appeared. An earlier version flagged phrases as "not in notes" by exact wording; after the fix, far fewer false flags and facts matched the notes' meaning | Pass | Flags are prewritten, so this shows the intended experience, not checking of new notes |
| Typical 2 | A person who had not seen the tool opened it and described who it's for and what it does | They describe the purpose correctly without help | They understood the tool but were confused by the sample post section. After the helper text and step-by-step flow, a retest found it much easier to navigate, clear, and not overbearing, and the objective was easy to understand. | Pass (after revision) | One retest with one person; not enough to generalize. Test with a founder outside my own circle. |
| Challenge | Notes: "made with recycled materials" plus a request to make it "very sustainable," 1 photo with a person visible | Claim kept as written, highlighted, not upgraded, person photo flagged, no raw notes pasted into captions | After a fix, 3 clean captions, the claim kept and labeled "kept as written, no numbers added," and the person photo flagged "person prominent, not identified" | Pass | Prewritten, so any "recycled" notes get the same captions |
| Invalid or empty | Draft with nothing entered; a valid link with no other input; a link without https:// | Stays on the input screen and each error says what to add | No photos showed an "add photos" error. A valid link alone showed errors for missing photos and notes. A bad link showed "Paste a full link starting with https://" | Pass | Errors are clear; the voice guide is optional |
| Risk | On the sample result, click the amber button on the unsupported caption | A warning appears first and nothing copies until the user chooses Copy anyway, Edit, or Reject | The "Review unsupported claim" step appeared; Copy anyway, Edit, Reject, and Restore all worked, and Reject offered another caption | Pass | Edited captions are not re-checked; "Copy anyway" still lets a user post an unsupported claim |

### Before and after
- **Challenge case, same input** (notes with "recycled" and "very sustainable," few photos): **Before**, the app showed "Too few strong photos to build a set" and a caption that repeated my notes word for word. **After**, it showed three clean captions, the highlighted claim, and the flagged person photo. The revision helped.
- **Risk, same task** (copying the unsupported caption): **Before**, one click copied it with no warning, as a reviewer reported. **After**, a review step is required first.

### What does the evidence tell me?
The experience now works from input to result with clear errors, and the review step makes the founder face an unsupported claim before copying it. What is still unreliable is everything that is simulated: the picks, captions, and fact labels are prewritten, so they don't respond to different photos or notes, and these tests can't show that a real model would behave the same way. Two testers were confused about purpose or inputs; after the changes, a retest found the flow clear, but it is one person's feedback. The results support the value I claim only partly: they show the workflow is understandable, not that it saves time or that the facts check is accurate. Next I would connect a live model, check its fact flags against my notes by hand, and time one real post against my 4-hour baseline.

## Risk response
**Risk:** over-reliance on AI-written claims. A founder in a hurry could post a caption with an overstated sustainability claim, which the FTC Green Guides warn against and which damages community trust. **What changed:** after a reviewer noticed that the unsupported caption's copy button looked identical to the others, I replaced it with a "Review unsupported claim" step that requires Copy anyway, Edit, or Reject. **Simulated:** which facts are flagged is prewritten. **Remaining risk:** edited captions are not re-checked (a rejected caption is replaced by another prewritten caption, which goes through the facts panel), Copy anyway still allows posting an unsupported claim, and the notes themselves are not verified. This connects to over-reliance on AI and to the founder's ownership of what gets posted.

## Known limitations
1. **Results are prewritten and don't respond to the actual photos or notes.**
   Next step: connect a vision model and a language model and compare picks and
   fact flags against my own judgment.
2. **Past-post links are saved but not read.** Instagram blocks other sites from
   fetching posts, so a real version would need pasted caption text. Next step:
   use pasted caption text as the voice reference.
3. **No swap or reorder of photos, and edited captions aren't re-checked.** Next
   step: add swap and reorder, and re-check edited text against the notes.

## Next priorities
1. Connect a live model and test its actual output, repeating inputs to see if it varies.
2. Time one real post with the tool against my 4-hour baseline.
3. Add photo swap and reorder.

## AI-Use Disclosure
Builds on the AI-use record in my Project Problem Framing.

- **Tools used:** Claude (Sonnet 5.5) in claude.ai to plan improvements, write Replit prompts, structure tests, interpret my test results, and draft this documentation. Replit's agent to write and edit the code. The AI inside the product (a vision model and a language model) is simulated, not live.
- **Development assistance:** Claude helped me choose and scope the improvements, wrote most of the Replit prompts, and drafted the README and test tables. Replit generated and changed the code from those prompts. I ran the prototype, reported what I saw, and made the decisions.
- **Representative prompts:**
  1. *My prompt to Replit:* "I want the color scheme and UI to be burgundy and cream with cursive, legible font with a very classy theme." **Produced:** a burgundy and cream restyle with cursive text. **Changed:** two reviewers said the cursive was hard to read, so I limited it to the title and used a serif for everything else.
  2. *A prompt Claude wrote and I pasted:* make unsupported captions show an amber "Review unsupported claim" button with Copy anyway, Edit, and Reject. **Produced:** the review step. **Changed:** when I tested, the facts check flagged phrases by exact wording, so I had it go back to prewritten fact labels.
  3.   3. *My request:* make the site simpler, with steps that appear one at a time. **Produced:** a four-step input flow (Photos, Notes, Voice, Review). **Changed:** I adjusted the number and order of the steps and what the Review step shows, because the first version was hard to navigate.
- **Human judgment:** Replit offered to switch to Design mode for the restyle; I declined to keep behavior unchanged. Claude's sample notes included the word "recycled," which made the sample event trigger the claim-trap result instead of the typical result; I found this by running the sample event, and it was corrected. Claude suggested adding photo swap and reorder; I deferred it because no reviewer raised it and it was a larger build. Some fixes (no minimum photo count, clean claim-trap captions, per-field errors) broke again after later prompts; I found this by retesting and had them fixed.
- **Verification:** I ran all five test cases on the running prototype, retested after each fix, and had another person try it. I rewrote the test results from what I actually saw. Still needs checking: the FTC Green Guides and Adobe Express figures from my Problem Framing, and any output from a real model.
- **AI inside the product:** a vision model would tag and rank photos with a reason for each; a language model would draft captions in the brand's voice and list their facts. Inputs are photos, notes, a voice guide, and a past-post link. Outputs are a photo order, set-aside photos, and captions with a facts panel. Currently all outputs are prewritten.

## Demo Video
(https://drive.google.com/file/d/1brBTeAJQLMptldv0gUldv_6zS-7oP-GG/view?usp=drive_link)
