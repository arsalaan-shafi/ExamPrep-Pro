# MODULE SPECIFICATIONS
## ExamPrep Pro — Deep-Dive Module Behavior

**Document Version:** 1.0  
**Status:** Approved  
**Last Updated:** 2026-07-27  

---

## MODULE 1 — VIDEO INTERVIEW

### Overview
The Video Interview module presents behavioral interview questions to the candidate. The candidate has a preparation period to read and think about the question, then a recording period to deliver their response to camera. All responses are uploaded and stored for admin review.

### Flow Sequence
```
[Consent] ? [Instructions] ? [Device Check] ? [Permission Grant]
  ? For each question:
      [Preparation Phase] ? [Recording Phase] ? [Upload] ? [Next Question]
  ? [Review] ? [Submit]
```

### Consent Content (Template)
> This module records audio and video via your webcam. Your responses will be stored securely and reviewed by the assessment administrator. By continuing, you consent to this recording.

### Instructions Content (Template)
> You will answer a series of behavioral interview questions on camera. For each question, you will have [PREP_TIME] to prepare your response and [RECORD_TIME] to record it. Speak clearly and directly into the camera. Recording begins automatically after the preparation period.

### Device Check Requirements
- Camera stream must be active and returning video frames
- Microphone stream must be active and returning audio data
- Audio level meter must show > 0 signal (mic is not muted)
- Browser must support `MediaRecorder` API

### Permission States
| State | UI Behavior |
|-------|------------|
| Not yet requested | "Allow Camera & Microphone" button shown |
| Granted | Proceed to device check preview |
| Denied | Error message with instructions to enable in browser settings |
| Error | Generic error with retry option |

### Question Configuration (Per Question)
| Field | Type | Description |
|-------|------|-------------|
| text | string | The behavioral question text |
| prepSeconds | number | Duration of preparation phase (e.g., 30) |
| recordSeconds | number | Duration of recording phase (e.g., 180) |
| order | number | Display order within the module |

### Preparation Phase
- Question text is prominently displayed
- Webcam preview is shown (mirrored)
- Prep timer counts down visibly
- "Skip Prep" link available (immediately starts recording)
- No recording occurs during prep phase
- MediaRecorder is initialized but NOT started

### Recording Phase
- Prep timer disappears; recording timer takes its place
- Red recording dot/badge displayed
- MediaRecorder.start() called
- Webcam preview remains visible
- "Stop Early" button available
- On timer expiry OR early stop: MediaRecorder.stop() called
- `ondataavailable` collects Blob chunks
- `onstop` fires ? assemble final Blob ? trigger upload

### Upload Behavior
- Upload is POST multipart/form-data to `/api/v1/video-responses`
- Payload: `attemptId`, `questionId`, `file` (video Blob)
- Upload progress shown as a percentage bar
- On success: "Next Question" button appears (or "Review" on last question)
- On failure: "Retry Upload" button with error message
- File is NOT deleted from memory until upload succeeds

### Navigator Behavior
- All question numbers displayed in sidebar
- Questions are linear — clicking a different question does NOT navigate
- Completed questions shown with a checkmark icon
- Current question shown with active state

### Scoring
- No automated scoring in Phase 1
- Admin reviews recordings manually via the admin panel

---

## MODULE 2 — SITUATIONAL JUDGMENT TEST (SJT)

### Overview
The SJT module presents workplace scenarios and asks candidates to identify the most effective (BEST) and least effective (WORST) response from four options. This tests professional judgment and workplace reasoning.

### Flow Sequence
```
[Consent] ? [Instructions] ? For each question:
  [Scenario + Options] ? [Select Best] ? [Select Worst] ? [Submit] ? [Next]
? [Review] ? [Submit Module]
```

### Consent Content (Template)
> This section assesses your judgment in workplace situations. There are no objectively right or wrong answers. Answer based on your professional judgment.

### Instructions Content (Template)
> You will be presented with [N] workplace scenarios. For each scenario, read all four responses carefully, then select the response you think is BEST and the response you think is WORST. You must select both before proceeding. You have [TIME] to complete this section.

### Question Configuration
| Field | Type | Description |
|-------|------|-------------|
| scenario | string | The workplace situation description |
| options[4] | string[] | Exactly four response options |
| order | number | Display order |

### Option Display Layout
```
Scenario text (card/panel, prominent)

[ ] Option A — [response text]
[ ] Option B — [response text]
[ ] Option C — [response text]
[ ] Option D — [response text]

Row 1: BEST Response   ? A  ? B  ? C  ? D
Row 2: WORST Response  ? A  ? B  ? C  ? D

[Submit]   [Next ?]
```

### Mutual Exclusivity Logic
- Best and Worst cannot be the same option
- If a candidate selects A for Best and then A for Worst ? Best resets to unselected
- If a candidate selects A for Worst and then A for Best ? Worst resets to unselected
- Both fields must be filled before Submit is enabled

### Timer Rules
- Module timer starts when the candidate clicks "Begin" on the instructions page
- Timer is stored server-side (`attemptSectionStart`, `durationSeconds`)
- On expiry: current unsaved state is submitted, module is locked
- Timer shown in the header at all times

### Navigator Behavior
- All question numbers shown in sidebar
- States: `Unanswered` (grey), `Answered` (green), `Current` (blue)
- Clicking any question number navigates to that question
- Returning to an answered question shows the previously selected Best/Worst

### Scoring Criteria
- Not automated in Phase 1
- Responses stored as `bestOptionId` and `worstOptionId` (foreign keys to `SJTOption`)
- Admin can view all selections in the attempt viewer

---

## MODULE 3 — NUMERICAL REASONING

### Overview
The Numerical Reasoning module tests the candidate's ability to work with numerical data including ratios, percentages, tables, and arithmetic reasoning. Questions may be MCQ-style or dropdown-style with data tables.

### Flow Sequence
```
[Consent] ? [Instructions] ? For each question:
  [Question + Options/Dropdowns] ? [Select Answer] ? [Auto-Save] ? [Next]
? [Review] ? [Submit Module]
```

### Consent Content (Template)
> This section tests your ability to interpret and reason with numerical data. A calculator is not permitted. All questions must be answered from the information provided.

### Instructions Content (Template)
> You will be presented with [N] numerical reasoning questions. Questions may include charts, tables, or short text passages. Select the best answer from the options given. You have [TIME] to complete this section.

### Question Types

#### MCQ (Multiple Choice)
- Question stem (may reference a table displayed above)
- 4 or 5 radio button answer choices
- One correct answer
- Auto-save on selection (no explicit submit per question)

#### Dropdown
- Question stem with one or more fill-in-the-blank positions
- Each blank rendered as a `<select>` element
- Options unique per blank
- Multiple blanks in one question count as one question unit
- Auto-save when all dropdowns in the question are selected

### Topic Coverage
| Topic | Description |
|-------|-------------|
| Ratios | Compare quantities; find missing values in ratio problems |
| Percentages | Calculate % of, % change, % increase/decrease |
| Profit & Loss | Cost price, selling price, profit margin, loss % |
| Distance/Speed/Time | Apply D=ST formula; time to travel, relative speed |
| Time & Work | Rate × time = work; combined work problems |
| Tables | Read and interpret multi-row/column data tables |
| Data Interpretation | Draw inferences from structured datasets |
| Logical Arithmetic | Number sequences, simple logic chains |

### Table Format (for Data Interpretation questions)
- Tables are stored as JSON in the database
- Table renderer converts JSON to a styled HTML table
- Table is displayed above the question in a card with a title

**Table JSON Schema:**
```json
{
  "title": "Quarterly Revenue (£000s)",
  "headers": ["Quarter", "Product A", "Product B", "Total"],
  "rows": [
    ["Q1", "120", "80", "200"],
    ["Q2", "135", "95", "230"]
  ]
}
```

### Timer Rules
- Same as SJT — module-level timer, server-authoritative
- Auto-submit on expiry (saves all currently selected responses)

### Navigator Behavior
- Same as SJT — clickable grid, color-coded by status
- MCQ: answered when an option is selected
- Dropdown: answered when all blanks are filled

### Scoring
- Automated scoring is possible (Phase 2 consideration)
- Each response stored with the selected option ID
- Correct option ID is stored server-side in the `NumOption` table (`isCorrect: true`)
- Phase 1: Admin views responses; correctness not shown to candidate

---

## MODULE 4 — SPOKEN ENGLISH

### Overview
The Spoken English module assesses the candidate's spoken English proficiency through four distinct task types. All tasks require microphone recording. Audio is uploaded and stored for admin review.

### Flow Sequence
```
[Consent] ? [Instructions] ? For each task:
  [Task-specific flow] ? [Record] ? [Upload] ? [Next Task]
? [Review] ? [Submit Module]
```

### Consent Content (Template)
> This module records your voice via your microphone. Your recordings will be stored securely and reviewed by the assessment administrator. By continuing, you consent to audio recording.

### Instructions Content (Template)
> This section assesses your spoken English skills. You will complete [N] tasks. Each task will give you preparation time followed by recording time. Speak clearly and at a natural pace.

### Task Types

#### Task Type 1: Read Aloud
**Purpose:** Assess reading fluency and pronunciation.

**Flow:**
1. Passage of text displayed (100–200 words)
2. Preparation timer (e.g., 30 seconds) — candidate reads silently
3. "Begin Recording" activates (or auto-starts) recording timer
4. Candidate reads the passage aloud
5. Recording stops on timer expiry or early stop
6. Audio uploaded

**UI Elements:**
- Text passage in a large, readable font
- Prep timer countdown
- Recording timer countdown
- Waveform visualizer (active during recording)
- Record button state (idle ? recording ? complete)

---

#### Task Type 2: Listen & Repeat
**Purpose:** Assess listening accuracy and repetition fidelity.

**Flow:**
1. Prompt text displayed: "Listen to the audio clip and repeat what you hear."
2. Preparation timer (optional, e.g., 5 seconds)
3. Audio prompt plays automatically (stored audio file from server)
4. Play Again button available (limited plays, e.g., max 2)
5. Recording timer starts after audio completes (or after a brief pause)
6. Candidate repeats the audio
7. Recording stops on timer expiry
8. Audio uploaded

**UI Elements:**
- Audio player (play/replay, no scrubbing)
- Play count indicator ("1 of 2 plays remaining")
- Recording timer
- Waveform visualizer

---

#### Task Type 3: Free Speech
**Purpose:** Assess spontaneous spoken communication.

**Flow:**
1. Topic/prompt displayed (e.g., "Describe a time you solved a problem at work.")
2. Preparation timer (e.g., 45 seconds) — candidate thinks about response
3. Recording timer starts — candidate speaks freely
4. Recording stops on timer expiry or early stop
5. Audio uploaded

**UI Elements:**
- Prompt text displayed prominently
- Prep timer countdown
- Recording timer countdown
- Waveform visualizer

---

#### Task Type 4: Listening Comprehension
**Purpose:** Assess ability to understand and respond to spoken content.

**Flow:**
1. Instruction text displayed
2. Audio passage plays (may be longer, 1–3 minutes)
3. Play Again button (limited, e.g., 1 replay)
4. Comprehension question(s) displayed as text
5. Recording timer starts — candidate verbally answers
6. Recording stops on timer expiry
7. Audio uploaded

**UI Elements:**
- Audio player with play/replay
- Question text below player
- Recording timer
- Waveform visualizer

---

### Waveform Visualizer
- Implemented using Web Audio API `AnalyserNode`
- Canvas-based real-time rendering
- Displays frequency bar graph or oscilloscope wave
- Active only during recording phase
- Dormant (flatline) during prep phase

### Audio Recording Specifications
- MediaRecorder with audio-only constraints
- Preferred MIME: `audio/webm;codecs=opus`
- Fallback: `audio/ogg`, `audio/mp4`
- Sample rate: browser default (typically 48kHz)
- Maximum file size: 50MB per recording

### Navigator Behavior
- Sequential only (like Video Interview)
- Task numbers displayed with status: recorded / not recorded
- Cannot jump to future tasks
