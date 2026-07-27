# FEATURE BREAKDOWN
## ExamPrep Pro — Feature-Level Specification

**Document Version:** 1.0  
**Status:** Approved  
**Last Updated:** 2026-07-27  

---

## 1. Authentication System

### 1.1 Candidate Login
**Purpose:** Authenticate a registered candidate and grant access to the assessment platform.

**Behavior:**
- User submits email + password
- Server validates credentials and returns a signed JWT
- Token is stored in localStorage with the expiry timestamp
- User is redirected to the assessment dashboard
- Failed login shows a specific but non-revealing error: "Invalid email or password"

**Business Rules:**
- Login is the only publicly accessible page
- No self-registration — accounts are created by admin only
- After 5 failed attempts, the account is temporarily locked for 15 minutes (Phase 2 hardening)

---

### 1.2 Admin Login
**Purpose:** Authenticate the administrator with elevated privileges.

**Behavior:**
- Uses the same login form but the backend checks `role === 'ADMIN'`
- On success, admin is redirected to the admin dashboard
- Admin cannot access candidate assessment routes

**Business Rules:**
- One admin account exists
- Admin role is set in the database and cannot be changed via the API

---

### 1.3 Session Management
**Behavior:**
- JWT expires after a configurable duration (default: 8 hours)
- On app load, the stored token is validated for expiry
- Expired tokens redirect user to login
- No refresh token in Phase 1

---

## 2. Assessment Dashboard

**Purpose:** Show the candidate all exams they can take.

**Behavior:**
- Displays a list of published exams
- Each exam card shows: title, description, number of modules, and status badge
- Status options: `Not Started`, `In Progress`, `Completed`
- Clicking a `Not Started` exam starts a new attempt
- Clicking an `In Progress` exam resumes from the last saved position
- `Completed` exams are greyed out and show a completion timestamp
- Attempts are auto-created on first start

---

## 3. Consent Flow

**Purpose:** Obtain candidate acknowledgement before starting each module.

**Behavior:**
- Displayed at the start of each module before instructions
- Presents the consent text for the module (data recording, terms)
- Candidate must click "I Agree" to proceed
- Clicking "I Agree" records a `consentedAt` timestamp in the attempt record
- Cannot proceed without clicking agree

---

## 4. Instructions Flow

**Purpose:** Explain the rules and format of the upcoming module.

**Behavior:**
- Displayed after consent for each module
- Contains module-specific instructions (format, timing, scoring expectations)
- A "Begin" button starts the module and initiates the server-side timer
- Candidate cannot go back to instructions once the module has begun

---

## 5. Countdown Timer

**Purpose:** Enforce time limits per module and per question.

**Two timer contexts:**
1. **Module Timer** (SJT, Numerical Reasoning): A single timer for the entire module. Auto-submits on expiry.
2. **Question Timer** (Video Interview, Spoken English): Two phases per question:
   - **Preparation Timer**: Candidate reads/listens to prompt. No recording.
   - **Recording Timer**: Candidate records response. Auto-stops on expiry.

**Behavior:**
- Timer displays as MM:SS
- Timer state (startedAt + durationSeconds) is stored server-side
- On resume, remaining time is calculated from server: `remaining = duration - (now - startedAt)`
- Timer turns amber at 25% remaining, red at 10% remaining
- On expiry: auto-submits or auto-stops recording as appropriate

---

## 6. Question Navigator

**Purpose:** Allow candidates to track their progress and navigate between questions.

**Behavior:**
- Displayed as a grid of numbered buttons (one per question)
- Visual states per question: `Unanswered` (grey), `Answered` (green), `Current` (blue outline)
- In Video Interview and Spoken English: navigation is sequential only — navigator is display-only
- In SJT and Numerical Reasoning: navigator is clickable to jump to any question
- Navigator scrolls within a sidebar panel

---

## 7. Progress Saving

**Purpose:** Ensure no response is lost due to disconnection or browser close.

**Behavior:**
- Every submitted response is immediately sent to and persisted by the server
- The attempt record stores the index of the last completed question
- On re-entry to an in-progress module, the server returns the attempt state including:
  - All previously saved responses
  - The remaining timer value
  - The last active question index

---

## 8. Review Screen

**Purpose:** Allow candidates to review responses before final submission.

**Behavior:**
- Displayed after all questions are answered (or timer expires)
- For SJT/Numerical: shows a summary of all questions with selected answers
- For Video/Spoken: shows a list of questions with "Recorded" or "Not Recorded" status
- A "Submit Module" button confirms and locks the module
- Candidates can click a question in the review to return and change their answer (SJT/Numerical only)

---

## 9. Submit Flow

**Purpose:** Finalize and lock a module or full exam.

**Behavior:**
- Confirmation dialog: "Are you sure you want to submit? You cannot go back."
- On confirmation: attempt status updated to `COMPLETED` for the module
- If final module: exam attempt marked as `COMPLETED`
- User is routed to: next module's consent page OR the exam completion screen

---

## 10. Completion Screen

**Purpose:** Signal the end of the assessment to the candidate.

**Behavior:**
- Displays a success message and thank-you text
- Shows the exam name and completion timestamp
- No results are shown to the candidate
- A "Return to Dashboard" link is available
- The exam attempt is marked `COMPLETED` and locked

---

## 11. Video Interview — Device Check

**Purpose:** Verify camera and microphone before starting the interview module.

**Behavior:**
- Requests browser camera and microphone permissions
- If denied: shows a help message explaining how to grant permissions
- Displays a live webcam preview in a mirror view
- Displays an audio level meter to confirm microphone is active
- A "Continue" button is enabled only when both streams are confirmed active
- Device state is not saved — it is rechecked each time the module is entered

---

## 12. Video Interview — Recording Flow

**For each question:**

**Phase 1 — Preparation:**
- Question text is displayed
- Preparation timer counts down (e.g., 30 seconds)
- Webcam preview is visible
- No recording occurs
- "Skip Prep" button optional (advances to recording immediately)

**Phase 2 — Recording:**
- Recording timer counts down (e.g., 3 minutes)
- MediaRecorder captures audio + video from the stream
- Webcam preview remains visible with a red recording indicator
- Recording stops automatically on timer expiry
- Candidate can click "Stop Recording" early

**Phase 3 — Upload:**
- Recorded Blob is converted and uploaded to server via multipart POST
- Upload progress bar displayed
- On upload success: "Next Question" button enabled
- On upload failure: retry option shown

---

## 13. SJT — Question Flow

**For each scenario:**
- Scenario text is displayed in a reading panel
- Four labeled options (A, B, C, D) are shown
- Two selection rows: "Best Response" and "Worst Response"
- Each row is a set of radio buttons
- Selecting an option for Best automatically prevents selecting the same for Worst and vice versa
- "Submit" button saves the response
- "Next" button advances to the next question

---

## 14. Numerical Reasoning — Question Flow

**For MCQ:**
- Stem/question text displayed
- 4–5 radio button options
- Optional data table displayed above the question (if question has table data)
- Selection auto-saves on click

**For Dropdown:**
- Question may have multiple blanks to fill
- Each blank renders as a `<select>` element
- Options are provided per blank
- Response saved on each dropdown change

---

## 15. Spoken English — Task Flow

**Read Aloud:**
- Passage of text displayed
- Preparation timer (candidate silently reads)
- Recording timer starts — candidate reads aloud into microphone
- Waveform visualizer active during recording

**Listen & Repeat:**
- Audio prompt plays automatically after prep timer
- Recording timer starts after audio completes
- Candidate repeats what they heard

**Free Speech:**
- Topic/prompt displayed as text
- Preparation timer
- Recording timer — candidate speaks freely on the topic

**Listening Comprehension:**
- Audio clip plays (one or more times based on config)
- Questions about the audio are displayed
- Candidate records their verbal responses

---

## 16. Admin — Exam Management

- Create exam: title + description
- Edit exam: update title/description
- Delete exam: soft delete (hides from candidates, retains data)
- Publish exam: set `isPublished = true` — makes visible to candidates
- Unpublish exam: set `isPublished = false` — hides immediately

---

## 17. Admin — Section Management

- Add section to exam: select type (VIDEO, SJT, NUMERICAL, SPOKEN), set order, set time limit
- Reorder sections within an exam
- Remove section from exam

---

## 18. Admin — Question Management

Each module type has its own question form:

**Video Interview:** Question text + prep seconds + recording seconds  
**SJT:** Scenario text + 4 option texts  
**Numerical:** Question type + question text + option texts + correct option + optional table data (JSON)  
**Spoken English:** Task type + prompt text + optional audio file upload + prep seconds + recording seconds  

---

## 19. Admin — User Management

- Create candidate: name, email, password (hashed on save)
- View all candidates
- Deactivate candidate: soft delete — prevents login, preserves attempt data

---

## 20. Admin — Attempts Viewer

- List all attempts (filterable by exam, candidate, status)
- Click into an attempt to see:
  - Completion status per module
  - All responses per module
  - Playable video recordings (Module 1)
  - Playable audio recordings (Module 4)
  - SJT best/worst selections (Module 2)
  - Numerical correct/incorrect breakdown (Module 3)
