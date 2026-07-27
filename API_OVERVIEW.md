# API OVERVIEW
## ExamPrep Pro — REST API Contracts

**Document Version:** 1.0  
**Status:** Approved  
**Last Updated:** 2026-07-27  
**Base URL:** `/api/v1`  
**Auth:** Bearer JWT token in `Authorization` header  

---

## 1. API Conventions

### Request Headers
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Standard Response Envelope
```json
// Success
{
  "success": true,
  "data": { ... }
}

// Success with pagination
{
  "success": true,
  "data": [ ... ],
  "meta": { "total": 50, "page": 1, "limit": 20 }
}

// Error
{
  "success": false,
  "error": "Human readable message",
  "code": "ERROR_CODE_CONSTANT"
}
```

### HTTP Status Codes
| Code | Meaning |
|------|---------|
| 200 | OK — successful read or update |
| 201 | Created — successful resource creation |
| 400 | Bad Request — validation failed |
| 401 | Unauthorized — token missing or invalid |
| 403 | Forbidden — insufficient permissions |
| 404 | Not Found — resource does not exist |
| 409 | Conflict — duplicate resource |
| 500 | Internal Server Error |

### Route Access Levels
- `PUBLIC` — No authentication required
- `CANDIDATE` — Valid JWT with any role
- `ADMIN` — Valid JWT with role = ADMIN

---

## 2. Authentication Endpoints

### POST /api/v1/auth/login
**Access:** PUBLIC  
**Purpose:** Authenticate a user and return a JWT.

**Request Body:**
```json
{
  "email": "candidate@example.com",
  "password": "plaintextpassword"
}
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGci...",
    "expiresAt": "2026-07-28T18:00:00Z",
    "user": {
      "id": "uuid",
      "name": "Jane Smith",
      "email": "candidate@example.com",
      "role": "CANDIDATE"
    }
  }
}
```

**Errors:** 400 (missing fields), 401 (invalid credentials)

---

### GET /api/v1/auth/me
**Access:** CANDIDATE  
**Purpose:** Return the currently authenticated user.

**Response 200:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Jane Smith",
    "email": "candidate@example.com",
    "role": "CANDIDATE"
  }
}
```

---

## 3. Exam Endpoints (Candidate)

### GET /api/v1/exams
**Access:** CANDIDATE  
**Purpose:** Return all published exams with the candidate's attempt status.

**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "title": "Professional Assessment 2026",
      "description": "A multi-module assessment...",
      "sectionCount": 4,
      "attempt": {
        "id": "uuid",
        "status": "IN_PROGRESS",
        "startedAt": "2026-07-27T10:00:00Z"
      }
    }
  ]
}
```

---

### GET /api/v1/exams/:examId
**Access:** CANDIDATE  
**Purpose:** Return exam detail with sections (no questions).

**Response 200:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "Professional Assessment 2026",
    "description": "...",
    "sections": [
      { "id": "uuid", "type": "VIDEO", "title": "Video Interview", "order": 1, "timeLimitSeconds": null },
      { "id": "uuid", "type": "SJT", "title": "Situational Judgment", "order": 2, "timeLimitSeconds": 1800 }
    ]
  }
}
```

---

## 4. Attempt Endpoints

### POST /api/v1/attempts
**Access:** CANDIDATE  
**Purpose:** Create a new attempt for an exam (or return existing if already created).

**Request Body:**
```json
{ "examId": "uuid" }
```

**Response 201:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "examId": "uuid",
    "status": "NOT_STARTED",
    "currentSectionId": null
  }
}
```

---

### GET /api/v1/attempts/:attemptId
**Access:** CANDIDATE  
**Purpose:** Return the full attempt state (for resume logic).

**Response 200:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "status": "IN_PROGRESS",
    "currentSectionId": "uuid",
    "sections": [
      {
        "sectionId": "uuid",
        "type": "SJT",
        "status": "IN_PROGRESS",
        "startedAt": "2026-07-27T10:05:00Z",
        "timeLimitSeconds": 1800,
        "remainingSeconds": 1234,
        "lastQuestionIndex": 3
      }
    ]
  }
}
```

---

### PATCH /api/v1/attempts/:attemptId/consent
**Access:** CANDIDATE  
**Purpose:** Record exam-level consent.

**Request Body:**
```json
{ "sectionId": "uuid" }
```

**Response 200:** Updated AttemptSection with `consentedAt` set.

---

### POST /api/v1/attempts/:attemptId/sections/:sectionId/start
**Access:** CANDIDATE  
**Purpose:** Start a section — records `startedAt` (timer origin) server-side.

**Response 200:**
```json
{
  "success": true,
  "data": {
    "sectionId": "uuid",
    "startedAt": "2026-07-27T10:10:00Z",
    "timeLimitSeconds": 1800
  }
}
```

---

### POST /api/v1/attempts/:attemptId/sections/:sectionId/submit
**Access:** CANDIDATE  
**Purpose:** Submit a completed section. Locks the section.

**Response 200:** Updated AttemptSection with `completedAt` set.

---

### POST /api/v1/attempts/:attemptId/complete
**Access:** CANDIDATE  
**Purpose:** Mark the entire exam attempt as completed.

**Response 200:** Updated Attempt with `status: COMPLETED`, `completedAt` set.

---

## 5. Question Endpoints (Candidate)

### GET /api/v1/sections/:sectionId/questions
**Access:** CANDIDATE  
**Purpose:** Return all questions for a section. Response shape depends on section type.

**Response 200 — VIDEO:**
```json
{
  "success": true,
  "data": {
    "type": "VIDEO",
    "questions": [
      { "id": "uuid", "text": "Tell me about a time...", "prepSeconds": 30, "recordSeconds": 180, "order": 1 }
    ]
  }
}
```

**Response 200 — SJT:**
```json
{
  "success": true,
  "data": {
    "type": "SJT",
    "questions": [
      {
        "id": "uuid",
        "scenario": "You are in a meeting and...",
        "order": 1,
        "options": [
          { "id": "uuid", "label": "A", "text": "You immediately..." },
          { "id": "uuid", "label": "B", "text": "You wait until..." },
          { "id": "uuid", "label": "C", "text": "You escalate..." },
          { "id": "uuid", "label": "D", "text": "You document..." }
        ]
      }
    ]
  }
}
```

**Response 200 — NUMERICAL:**
```json
{
  "success": true,
  "data": {
    "type": "NUMERICAL",
    "questions": [
      {
        "id": "uuid",
        "type": "MCQ",
        "text": "Based on the table, what is the percentage change...",
        "tableData": { "title": "...", "headers": [...], "rows": [[...]] },
        "order": 1,
        "options": [
          { "id": "uuid", "text": "12.5%", "order": 1 },
          { "id": "uuid", "text": "15.0%", "order": 2 }
        ]
      }
    ]
  }
}
```

**Response 200 — SPOKEN:**
```json
{
  "success": true,
  "data": {
    "type": "SPOKEN",
    "questions": [
      {
        "id": "uuid",
        "type": "READ_ALOUD",
        "prompt": "The annual report showed...",
        "audioPromptUrl": null,
        "prepSeconds": 30,
        "recordSeconds": 60,
        "maxAudioPlays": null,
        "order": 1
      }
    ]
  }
}
```

---

## 6. Response Submission Endpoints

### POST /api/v1/responses/sjt
**Access:** CANDIDATE  
**Purpose:** Save or update Best/Worst selections for an SJT question.

**Request Body:**
```json
{
  "attemptId": "uuid",
  "questionId": "uuid",
  "bestOptionId": "uuid",
  "worstOptionId": "uuid"
}
```

**Response 200:** Saved SJTResponse object.

---

### POST /api/v1/responses/numerical
**Access:** CANDIDATE  
**Purpose:** Save or update a numerical question answer.

**Request Body:**
```json
{
  "attemptId": "uuid",
  "questionId": "uuid",
  "selectedOptionId": "uuid"
}
```

**Response 200:** Saved NumResponse object.

---

### POST /api/v1/responses/video
**Access:** CANDIDATE  
**Content-Type:** multipart/form-data  
**Purpose:** Upload a video recording for a video question.

**Request Form Fields:**
```
attemptId: string (UUID)
questionId: string (UUID)
file: File (video/webm or video/mp4, max 100MB)
```

**Response 201:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "filePath": "/uploads/video/uuid.webm",
    "uploadedAt": "2026-07-27T10:15:00Z"
  }
}
```

**Errors:** 400 (missing file), 413 (file too large), 415 (unsupported MIME)

---

### POST /api/v1/responses/spoken
**Access:** CANDIDATE  
**Content-Type:** multipart/form-data  
**Purpose:** Upload an audio recording for a spoken task.

**Request Form Fields:**
```
attemptId: string (UUID)
questionId: string (UUID)
file: File (audio/webm, audio/ogg, or audio/mp4, max 50MB)
```

**Response 201:** Saved SpokenResponse object with `filePath`.

---

## 7. Admin Endpoints

All admin endpoints require `role = ADMIN`.

### GET /api/v1/admin/exams
**Purpose:** Return all exams (including unpublished).

---

### POST /api/v1/admin/exams
**Purpose:** Create a new exam.

**Request Body:**
```json
{ "title": "Assessment 2026", "description": "..." }
```

---

### PUT /api/v1/admin/exams/:id
**Purpose:** Update exam title/description.

---

### PATCH /api/v1/admin/exams/:id/publish
**Purpose:** Toggle `isPublished` for an exam.

**Request Body:** `{ "isPublished": true }`

---

### DELETE /api/v1/admin/exams/:id
**Purpose:** Soft delete an exam.

---

### POST /api/v1/admin/exams/:id/sections
**Purpose:** Add a section to an exam.

**Request Body:**
```json
{ "type": "SJT", "title": "Situational Judgment", "order": 2, "timeLimitSeconds": 1800 }
```

---

### DELETE /api/v1/admin/sections/:sectionId
**Purpose:** Remove a section.

---

### GET /api/v1/admin/sections/:sectionId/questions
**Purpose:** Get all questions for a section (admin view, includes correct answers).

---

### POST /api/v1/admin/sections/:sectionId/questions
**Purpose:** Add a question to a section. Body format depends on section type.

---

### PUT /api/v1/admin/questions/:type/:questionId
**Purpose:** Update a question. `:type` = video | sjt | numerical | spoken

---

### DELETE /api/v1/admin/questions/:type/:questionId
**Purpose:** Delete a question.

---

### GET /api/v1/admin/users
**Purpose:** List all candidate users.

---

### POST /api/v1/admin/users
**Purpose:** Create a new candidate.

**Request Body:**
```json
{ "name": "Jane Smith", "email": "jane@example.com", "password": "SecurePass123" }
```

---

### PATCH /api/v1/admin/users/:id/deactivate
**Purpose:** Soft delete a candidate.

---

### GET /api/v1/admin/attempts
**Purpose:** List all attempts (supports query params: `examId`, `userId`, `status`).

---

### GET /api/v1/admin/attempts/:attemptId
**Purpose:** Return full attempt detail with all responses.

---

### GET /api/v1/admin/attempts/:attemptId/video-responses
**Purpose:** Return all video response records with presigned/direct file URLs.

---

### GET /api/v1/admin/attempts/:attemptId/spoken-responses
**Purpose:** Return all spoken response records with audio file URLs.

---

## 8. File Serving

### GET /api/v1/media/:filename
**Access:** ADMIN  
**Purpose:** Serve a stored media file (video or audio recording).

- Files are not publicly accessible
- Route validates admin JWT before serving
- Files served with appropriate `Content-Type` header
- Response includes `Content-Disposition: inline` for browser preview
