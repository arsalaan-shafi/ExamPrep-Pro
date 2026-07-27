# DATABASE OVERVIEW
## ExamPrep Pro — Schema Design & Entity Relationships

**Document Version:** 1.0  
**Status:** Approved  
**Last Updated:** 2026-07-27  
**Database:** PostgreSQL  
**ORM:** Prisma  

---

## 1. Design Principles

- Every table has a UUID primary key (`id`), `createdAt`, and `updatedAt` timestamps
- Soft deletes (`deletedAt`) are used for `User` and `Exam` to preserve historical data
- All foreign keys use named Prisma relations
- Enum types are used for fixed value sets (roles, module types, statuses)
- JSON columns are used only where schema flexibility is required (table data)
- No raw SQL — all interactions go through Prisma ORM

---

## 2. Entity Relationship Overview

```
User ----------------------? Attempt
  ¦                              ¦
  +-- role: CANDIDATE | ADMIN    +--? AttemptSection (one per Section per Attempt)
                                 +--? VideoResponse
                                 +--? SJTResponse
                                 +--? NumResponse
                                 +--? SpokenResponse

Exam --? Section --? VideoQuestion    (if type = VIDEO)
                 +--? SJTQuestion     (if type = SJT)
                 ¦      +--? SJTOption
                 +--? NumQuestion     (if type = NUMERICAL)
                 ¦      +--? NumOption
                 +--? SpokenQuestion  (if type = SPOKEN)
```

---

## 3. Enum Definitions

### UserRole
```
CANDIDATE
ADMIN
```

### SectionType
```
VIDEO
SJT
NUMERICAL
SPOKEN
```

### AttemptStatus
```
NOT_STARTED
IN_PROGRESS
COMPLETED
```

### NumQuestionType
```
MCQ
DROPDOWN
```

### SpokenTaskType
```
READ_ALOUD
LISTEN_REPEAT
FREE_SPEECH
LISTENING_COMPREHENSION
```

---

## 4. Table Definitions

---

### 4.1 User

**Purpose:** Stores all platform users (candidates and the admin).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK, default uuid() | Unique identifier |
| email | String | Unique, not null | Login email |
| passwordHash | String | Not null | bcrypt hash |
| name | String | Not null | Display name |
| role | UserRole | Not null, default CANDIDATE | User role |
| createdAt | DateTime | Not null, default now() | Creation timestamp |
| updatedAt | DateTime | Not null, auto-update | Last update timestamp |
| deletedAt | DateTime | Nullable | Soft delete timestamp |

**Indexes:** `email` (unique)  
**Relations:** `attempts[]`

---

### 4.2 Exam

**Purpose:** Represents a full assessment exam containing one or more sections.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| title | String | Not null | Exam display name |
| description | String | Nullable | Exam description for dashboard |
| isPublished | Boolean | Not null, default false | Visibility to candidates |
| createdAt | DateTime | Not null | Creation timestamp |
| updatedAt | DateTime | Not null | Last update timestamp |
| deletedAt | DateTime | Nullable | Soft delete timestamp |

**Relations:** `sections[]`, `attempts[]`

---

### 4.3 Section

**Purpose:** Represents one module/section within an exam (e.g., the SJT module).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| examId | UUID | FK ? Exam.id | Parent exam |
| type | SectionType | Not null | Module type enum |
| title | String | Not null | Section display name |
| order | Int | Not null | Display/execution order |
| timeLimitSeconds | Int | Nullable | Module time limit (null = no limit) |
| createdAt | DateTime | Not null | Creation timestamp |
| updatedAt | DateTime | Not null | Last update timestamp |

**Indexes:** `(examId, order)` unique  
**Relations:** `exam`, `videoQuestions[]`, `sjtQuestions[]`, `numQuestions[]`, `spokenQuestions[]`, `attemptSections[]`

---

### 4.4 VideoQuestion

**Purpose:** A behavioral interview question for the Video Interview section.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| sectionId | UUID | FK ? Section.id | Parent section (type = VIDEO) |
| text | String | Not null | Question text |
| prepSeconds | Int | Not null, default 30 | Preparation timer duration |
| recordSeconds | Int | Not null, default 180 | Recording timer duration |
| order | Int | Not null | Question order |
| createdAt | DateTime | Not null | Creation timestamp |
| updatedAt | DateTime | Not null | Last update timestamp |

**Relations:** `section`, `videoResponses[]`

---

### 4.5 SJTQuestion

**Purpose:** A workplace scenario for the Situational Judgment Test section.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| sectionId | UUID | FK ? Section.id | Parent section (type = SJT) |
| scenario | String | Not null | Scenario description text |
| order | Int | Not null | Question order |
| createdAt | DateTime | Not null | Creation timestamp |
| updatedAt | DateTime | Not null | Last update timestamp |

**Relations:** `section`, `options[]`, `responses[]`

---

### 4.6 SJTOption

**Purpose:** One of four response options for an SJT question.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| questionId | UUID | FK ? SJTQuestion.id | Parent question |
| label | String | Not null | Option label (A, B, C, D) |
| text | String | Not null | Option response text |
| order | Int | Not null | Display order |

**Relations:** `question`, `bestResponses[]`, `worstResponses[]`

---

### 4.7 SJTResponse

**Purpose:** Stores a candidate's Best and Worst selection for an SJT question.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| attemptId | UUID | FK ? Attempt.id | Parent attempt |
| questionId | UUID | FK ? SJTQuestion.id | The question answered |
| bestOptionId | UUID | FK ? SJTOption.id | Selected Best option |
| worstOptionId | UUID | FK ? SJTOption.id | Selected Worst option |
| createdAt | DateTime | Not null | Submission timestamp |
| updatedAt | DateTime | Not null | Last update timestamp |

**Constraints:** `bestOptionId != worstOptionId` (enforced in service layer)  
**Unique:** `(attemptId, questionId)`

---

### 4.8 NumQuestion

**Purpose:** A numerical reasoning question (MCQ or Dropdown).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| sectionId | UUID | FK ? Section.id | Parent section (type = NUMERICAL) |
| type | NumQuestionType | Not null | MCQ or DROPDOWN |
| text | String | Not null | Question stem |
| tableData | JSON | Nullable | Data table (title, headers, rows) |
| order | Int | Not null | Question order |
| createdAt | DateTime | Not null | Creation timestamp |
| updatedAt | DateTime | Not null | Last update timestamp |

**Relations:** `section`, `options[]`, `responses[]`

---

### 4.9 NumOption

**Purpose:** One answer option for a numerical question.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| questionId | UUID | FK ? NumQuestion.id | Parent question |
| text | String | Not null | Option text/value |
| isCorrect | Boolean | Not null, default false | Correct answer flag |
| order | Int | Not null | Display order |
| blankIndex | Int | Nullable | For DROPDOWN: which blank this option belongs to |

**Relations:** `question`, `responses[]`

---

### 4.10 NumResponse

**Purpose:** Stores a candidate's selected option for a numerical question.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| attemptId | UUID | FK ? Attempt.id | Parent attempt |
| questionId | UUID | FK ? NumQuestion.id | The question answered |
| selectedOptionId | UUID | FK ? NumOption.id | The chosen option |
| createdAt | DateTime | Not null | Submission timestamp |
| updatedAt | DateTime | Not null | Last update timestamp |

**Unique:** `(attemptId, questionId)`

---

### 4.11 SpokenQuestion

**Purpose:** A spoken English task of any of the four task types.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| sectionId | UUID | FK ? Section.id | Parent section (type = SPOKEN) |
| type | SpokenTaskType | Not null | Task type enum |
| prompt | String | Not null | Prompt text shown to candidate |
| audioPromptPath | String | Nullable | Server path to audio file (Listen & Repeat, Comprehension) |
| prepSeconds | Int | Not null, default 30 | Preparation phase duration |
| recordSeconds | Int | Not null, default 60 | Recording phase duration |
| maxAudioPlays | Int | Nullable, default 2 | Max times audio can be replayed |
| order | Int | Not null | Task order |
| createdAt | DateTime | Not null | Creation timestamp |
| updatedAt | DateTime | Not null | Last update timestamp |

**Relations:** `section`, `responses[]`

---

### 4.12 SpokenResponse

**Purpose:** Stores a candidate's uploaded audio response for a spoken task.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| attemptId | UUID | FK ? Attempt.id | Parent attempt |
| questionId | UUID | FK ? SpokenQuestion.id | The question answered |
| filePath | String | Not null | Server file path to audio recording |
| mimeType | String | Not null | Audio MIME type |
| uploadedAt | DateTime | Not null | Upload timestamp |

**Unique:** `(attemptId, questionId)`

---

### 4.13 VideoResponse

**Purpose:** Stores a candidate's uploaded video response for a video question.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| attemptId | UUID | FK ? Attempt.id | Parent attempt |
| questionId | UUID | FK ? VideoQuestion.id | The question answered |
| filePath | String | Not null | Server file path to video recording |
| mimeType | String | Not null | Video MIME type |
| uploadedAt | DateTime | Not null | Upload timestamp |

**Unique:** `(attemptId, questionId)`

---

### 4.14 Attempt

**Purpose:** Represents a single candidate's attempt at one exam.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| userId | UUID | FK ? User.id | The candidate |
| examId | UUID | FK ? Exam.id | The exam being attempted |
| status | AttemptStatus | Not null, default NOT_STARTED | Overall attempt status |
| currentSectionId | UUID | Nullable | Active section for resume |
| startedAt | DateTime | Nullable | When attempt was first started |
| completedAt | DateTime | Nullable | When attempt was submitted |
| consentedAt | DateTime | Nullable | When overall exam consent was given |
| createdAt | DateTime | Not null | Creation timestamp |
| updatedAt | DateTime | Not null | Last update timestamp |

**Unique:** `(userId, examId)`  
**Relations:** `user`, `exam`, `attemptSections[]`, `videoResponses[]`, `sjtResponses[]`, `numResponses[]`, `spokenResponses[]`

---

### 4.15 AttemptSection

**Purpose:** Tracks the state of one section within an attempt (for per-module timer and progress).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| attemptId | UUID | FK ? Attempt.id | Parent attempt |
| sectionId | UUID | FK ? Section.id | The section |
| status | AttemptStatus | Not null, default NOT_STARTED | Section-level status |
| startedAt | DateTime | Nullable | When this section was started (timer origin) |
| completedAt | DateTime | Nullable | When this section was submitted |
| consentedAt | DateTime | Nullable | When section consent was given |
| lastQuestionIndex | Int | Not null, default 0 | Resume position |

**Unique:** `(attemptId, sectionId)`

---

## 5. Key Relationships Summary

| Entity A | Relationship | Entity B |
|----------|-------------|---------|
| User | has many | Attempt |
| Exam | has many | Section |
| Exam | has many | Attempt |
| Section | has many | VideoQuestion / SJTQuestion / NumQuestion / SpokenQuestion |
| Attempt | has many | AttemptSection |
| Attempt | has many | VideoResponse / SJTResponse / NumResponse / SpokenResponse |
| SJTQuestion | has many | SJTOption |
| NumQuestion | has many | NumOption |

---

## 6. Data Retention Policy

- User records: Soft deleted — data retained indefinitely
- Exam records: Soft deleted — data retained indefinitely
- Attempt records: Never deleted — permanent historical record
- Response records: Never deleted — linked to attempt
- Media files (video/audio): Retained on server storage; manual deletion by admin only
