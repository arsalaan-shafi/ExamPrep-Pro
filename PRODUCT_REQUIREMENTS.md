# PRODUCT REQUIREMENTS DOCUMENT
## ExamPrep Pro — Private Assessment Platform

**Document Version:** 1.0  
**Status:** Approved  
**Last Updated:** 2026-07-27  
**Owner:** Platform Architecture Team  

---

## 1. Executive Summary

ExamPrep Pro is a private, full-stack assessment platform that replicates the workflow and interaction patterns of modern pre-employment assessments. The platform enables a single administrator to create, manage, and publish multi-module examinations, while candidates experience a guided, timed, and proctored assessment environment.

This platform is intended for private use and educational purposes. All content — questions, scenarios, and prompts — is original and authored specifically for this system.

---

## 2. Product Vision

> Deliver a seamless, professional-grade assessment experience that faithfully recreates the rigor, design, and interaction patterns of enterprise pre-employment testing platforms — built entirely with original content and a custom implementation.

---

## 3. Target Users

### 3.1 Candidates
- Individuals taking the multi-module assessment
- Must authenticate via login before accessing any content
- Experience a linear, guided flow through modules
- Cannot skip mandatory steps (consent, device check, instructions)

### 3.2 Administrator (Single)
- Full control over platform configuration
- Creates and manages all assessment content
- Reviews candidate attempts, recordings, and results
- Publishes and unpublishes exams

---

## 4. Functional Requirements

### 4.1 Authentication & Access Control

| ID | Requirement |
|----|-------------|
| AUTH-01 | System shall support candidate login via email and password |
| AUTH-02 | System shall support a single admin login with elevated privileges |
| AUTH-03 | Sessions shall be managed via JWT tokens |
| AUTH-04 | Unauthenticated users shall be redirected to the login screen |
| AUTH-05 | Admin routes shall be protected from candidate access |
| AUTH-06 | Tokens shall expire after a configurable duration |

### 4.2 Assessment Dashboard

| ID | Requirement |
|----|-------------|
| DASH-01 | Candidates shall see all assigned/published exams upon login |
| DASH-02 | Dashboard shall display exam status: Not Started, In Progress, Completed |
| DASH-03 | Candidates shall resume an in-progress assessment from where they left off |
| DASH-04 | Completed exams shall be marked and not re-enterable |

### 4.3 Common Assessment Features

| ID | Requirement |
|----|-------------|
| CMN-01 | Every module shall present a consent screen before beginning |
| CMN-02 | Every module shall present an instructions screen before beginning |
| CMN-03 | A countdown timer shall be visible at all times during an active module |
| CMN-04 | A question navigator shall allow candidates to jump between answered questions |
| CMN-05 | Progress shall be auto-saved after every response submission |
| CMN-06 | Candidates shall be able to review answers before final submission |
| CMN-07 | A completion screen shall be shown after submitting the final module |
| CMN-08 | Timer expiry shall trigger automatic submission of the active module |

### 4.4 Module 1 — Video Interview

| ID | Requirement |
|----|-------------|
| VID-01 | System shall request and verify camera permission before starting |
| VID-02 | System shall request and verify microphone permission before starting |
| VID-03 | A device check screen shall confirm audio/video streams are working |
| VID-04 | A live webcam preview shall be displayed throughout the module |
| VID-05 | Each question shall have a configurable preparation timer |
| VID-06 | Each question shall have a configurable recording timer |
| VID-07 | Recording shall automatically stop when the timer expires |
| VID-08 | Recorded responses shall be uploaded to server storage |
| VID-09 | Candidates shall advance to the next question after each recording |
| VID-10 | Questions shall be behavioral interview style (original content only) |
| VID-11 | Admin shall be able to view recorded responses per candidate |

### 4.5 Module 2 — Situational Judgment Test (SJT)

| ID | Requirement |
|----|-------------|
| SJT-01 | Each question shall present a workplace scenario |
| SJT-02 | Each scenario shall have exactly four response options |
| SJT-03 | Candidates shall select the BEST response |
| SJT-04 | Candidates shall select the WORST response |
| SJT-05 | Best and Worst selections shall be mutually exclusive |
| SJT-06 | Candidates shall not be able to select the same option for both |
| SJT-07 | A submit action shall confirm the response for each question |
| SJT-08 | A next button shall advance to the subsequent question |
| SJT-09 | A module-level timer shall be displayed |
| SJT-10 | A question navigator shall display status of all questions |
| SJT-11 | All scenarios shall be original workplace-context content |

### 4.6 Module 3 — Numerical Reasoning

| ID | Requirement |
|----|-------------|
| NUM-01 | System shall support Multiple Choice Question (MCQ) format |
| NUM-02 | System shall support Dropdown selection question format |
| NUM-03 | Questions shall cover: Ratios, Percentages, Profit & Loss |
| NUM-04 | Questions shall cover: Distance/Speed/Time, Time & Work |
| NUM-05 | Questions shall cover: Table-based Data Interpretation |
| NUM-06 | Questions shall cover: Logical Arithmetic |
| NUM-07 | A module-level timer shall be displayed |
| NUM-08 | A question navigator shall display status of all questions |
| NUM-09 | All questions shall be original content |

### 4.7 Module 4 — Spoken English

| ID | Requirement |
|----|-------------|
| SPK-01 | System shall support Read Aloud task type |
| SPK-02 | System shall support Listen & Repeat task type |
| SPK-03 | System shall support Free Speech task type |
| SPK-04 | System shall support Listening Comprehension task type |
| SPK-05 | Microphone recording shall be required for all spoken tasks |
| SPK-06 | An audio waveform visualizer shall be displayed during recording |
| SPK-07 | Each task shall have a configurable preparation timer |
| SPK-08 | Each task shall have a configurable recording timer |
| SPK-09 | All prompts shall be original content |
| SPK-10 | Listen & Repeat tasks shall play an audio prompt before recording begins |

### 4.8 Admin Panel

| ID | Requirement |
|----|-------------|
| ADM-01 | Admin shall be able to create new exams with a title and description |
| ADM-02 | Admin shall be able to create sections/modules within an exam |
| ADM-03 | Admin shall be able to add, edit, and delete questions per module |
| ADM-04 | Admin shall be able to create and manage candidate user accounts |
| ADM-05 | Admin shall be able to view all attempts per exam |
| ADM-06 | Admin shall be able to view video recordings per candidate |
| ADM-07 | Admin shall be able to publish and unpublish exams |
| ADM-08 | Admin shall be able to view results and responses per candidate |
| ADM-09 | Admin shall NOT have features beyond the scope defined above |

---

## 5. Non-Functional Requirements

### 5.1 Performance
- Page transitions shall complete within 300ms
- API responses shall return within 500ms under normal load
- Video uploads shall support files up to 100MB
- The application shall handle concurrent active sessions

### 5.2 Usability
- UI shall be intuitive and require no training for candidates
- Instructions shall be written in plain, professional English
- All interactive elements shall have clear focus states and accessible labels

### 5.3 Security
- All API routes shall be authenticated
- Passwords shall be hashed using bcrypt
- JWT secrets shall be stored in environment variables
- Video recordings shall not be publicly accessible

### 5.4 Reliability
- Progress shall be saved after every interaction
- If a candidate loses connection, in-progress state shall be recoverable on reconnect
- Timer state shall be stored server-side to prevent client-side manipulation

### 5.5 Compatibility
- Platform shall support latest versions of Chrome, Firefox, Edge, and Safari
- MediaRecorder API shall be the mechanism for all audio/video capture
- Platform shall be responsive but primarily optimized for desktop

---

## 6. Content Requirements

| Module | Content Type | Policy |
|--------|-------------|--------|
| Video Interview | Behavioral questions | Original only, no third-party sourcing |
| SJT | Workplace scenarios | Original only, workplace-context |
| Numerical Reasoning | Math/data problems | Original only |
| Spoken English | Reading/listening prompts | Original only |

---

## 7. Out of Scope

The following are explicitly out of scope for this platform:

- AI-powered scoring or answer evaluation
- Automated proctoring or cheating detection
- Multi-admin support or role-based admin teams
- Candidate self-registration
- Email notifications or SMS alerts
- Payment/subscription management
- Third-party LMS integration
- Mobile native application
- Accessibility compliance (WCAG) in Phase 1

---

## 8. Assumptions

1. The platform is deployed on a private server or local environment
2. All candidate accounts are created by the administrator
3. Assessment content is authored and entered manually by the administrator
4. Browser webcam and microphone access is available and permitted
5. A modern desktop browser is used by all candidates

---

## 9. Constraints

- Frontend: React + TypeScript + Vite + TailwindCSS + React Router
- Backend: Node.js + Express + Prisma ORM + PostgreSQL
- Auth: JWT-based
- Media: Browser MediaRecorder API
- No third-party assessment libraries or content
