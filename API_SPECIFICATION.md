# API Specification — Tech Win Club (Contract-Driven Development)

> **Contract Type:** Consumer-Driven Contract (Derived from completed React Frontend)  
> **Base URL:** `http://localhost:8000/api/v1`  
> **Protocol:** HTTPS / HTTP (REST + JSON)  
> **Auth Type:** JWT Bearer (`Authorization: Bearer <access_token>`)  
> **Spec File:** [`openapi.yaml`](./openapi.yaml)

---

## 1. Authentication & Session

### 1.1 Register Researcher
Creates a new user, automatically provisions a `UserProfile` and `UserSetting`, and returns auth tokens.

- **Route:** `POST /api/v1/auth/signup/`
- **Auth:** Public
- **Request Body:**
  ```json
  {
    "fullName": "Dr. Sarah Connor",
    "email": "sarah.connor@institute.edu",
    "institution": "MIT Cognitive Science Lab",
    "domain": "Cognitive Neuroscience",
    "password": "SecurePassword123!",
    "confirmPassword": "SecurePassword123!",
    "agreeTerms": true
  }
  ```
- **Response `201 Created`:**
  ```json
  {
    "success": true,
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6...",
    "refresh": "eyJhbGciOiJIUzI1NiIsInR5cCI6...",
    "user": {
      "name": "Dr. Sarah Connor",
      "email": "sarah.connor@institute.edu"
    }
  }
  ```
- **Response `400 Bad Request`:**
  ```json
  {
    "email": ["A user with this email already exists."],
    "password": ["Password must be at least 8 characters."]
  }
  ```

---

### 1.2 Login
Authenticates credentials and issues JWT tokens.

- **Route:** `POST /api/v1/auth/login/`
- **Auth:** Public
- **Request Body:**
  ```json
  {
    "email": "researcher@institute.edu",
    "password": "SecurePassword123!"
  }
  ```
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6...",
    "refresh": "eyJhbGciOiJIUzI1NiIsInR5cCI6...",
    "user": {
      "name": "Dr. Elena Rostova",
      "email": "researcher@institute.edu"
    }
  }
  ```
- **Response `401 Unauthorized`:**
  ```json
  {
    "detail": "No active account found with the given credentials"
  }
  ```

---

### 1.3 Refresh Token
Refreshes an expired access token using the long-lived refresh token.

- **Route:** `POST /api/v1/auth/token/refresh/`
- **Auth:** Public
- **Request Body:**
  ```json
  {
    "refresh": "eyJhbGciOiJIUzI1NiIsInR5cCI6..."
  }
  ```
- **Response `200 OK`:**
  ```json
  {
    "access": "eyJhbGciOiJIUzI1NiIsInR5cCI6...",
    "refresh": "eyJhbGciOiJIUzI1NiIsInR5cCI6..."
  }
  ```

---

## 2. Publications & Library Feed

### 2.1 List Publications
Fetches publications with optional filters.

- **Route:** `GET /api/v1/publications/`
- **Auth:** Public / Optional
- **Query Parameters:**
  - `domain` *(optional, string)*: Filter by domain (e.g. `Cognitive Neuroscience`, `Neuroinformatics`, `All`).
  - `search` *(optional, string)*: Search keywords across title, abstract, tags.
- **Response `200 OK`:**
  ```json
  [
    {
      "id": "pub-001",
      "title": "Synaptic Plasticity Modeling via Quantum Annealing Algorithms",
      "authors": "Dr. A. Chen, Dr. K. Reynolds, et al.",
      "domain": "Cognitive Neuroscience",
      "publishedDate": "Oct 2023",
      "relevance": 98.4,
      "abstract": "This paper proposes a novel framework for simulating synaptic plasticity...",
      "forks": 12,
      "reviews": 4,
      "bookmarked": false,
      "tags": ["Cognitive Neuro", "Quantum Bio"]
    }
  ]
  ```

---

### 2.2 Fork Publication
Increments the fork/replication counter for a paper.

- **Route:** `POST /api/v1/publications/{id}/fork/`
- **Auth:** Public / Authenticated
- **Path Parameter:**
  - `id` *(string)*: Unique publication ID.
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "forks": 13
  }
  ```

---

## 3. Profile Management

### 3.1 Get Profile
Retrieves the logged-in researcher's public data, bio, and publication metrics.

- **Route:** `GET /api/v1/profile/`
- **Auth:** Bearer Token Required (`Authorization: Bearer <token>`)
- **Response `200 OK`:**
  ```json
  {
    "name": "Dr. Elena Rostova",
    "title": "Principal Investigator, Neural Dynamics",
    "bio": "Focusing on the intersection of cognitive neuroscience and machine learning architectures.",
    "avatarUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    "stats": {
      "publishedPapers": 42,
      "papersThisYear": 3,
      "datasetForks": 1284,
      "globalRank": "Top 5%",
      "peerReviews": 87,
      "status": "Active Reviewer"
    },
    "following": false
  }
  ```

---

### 3.2 Toggle Follow
Toggles whether the logged-in user is following this profile.

- **Route:** `POST /api/v1/profile/follow/`
- **Auth:** Bearer Token Required
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "following": true
  }
  ```

---

## 4. Settings & Preferences

### 4.1 Get Settings
Retrieves notification toggles and theme settings.

- **Route:** `GET /api/v1/settings/`
- **Auth:** Bearer Token Required
- **Response `200 OK`:**
  ```json
  {
    "emailSummaries": false,
    "realtimeAlerts": true,
    "collaborationMentions": false,
    "theme": "dark"
  }
  ```

---

### 4.2 Update Settings
Updates notification toggles and theme.

- **Route:** `PUT /api/v1/settings/`
- **Auth:** Bearer Token Required
- **Request Body:**
  ```json
  {
    "emailSummaries": true,
    "realtimeAlerts": true,
    "collaborationMentions": false,
    "theme": "dark"
  }
  ```
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "settings": {
      "emailSummaries": true,
      "realtimeAlerts": true,
      "collaborationMentions": false,
      "theme": "dark"
    }
  }
  ```

---

## 5. Document Editor & Publishing

### 5.1 Save / Publish Document
Saves draft or submits full research paper with sections and references.

- **Route:** `POST /api/v1/documents/`
- **Auth:** Bearer Token Required
- **Request Body:**
  ```json
  {
    "metadata": {
      "title": "Synaptic Weight Decay in Artificial Neural Networks",
      "authors": [
        { "id": 1, "name": "Dr. Elena Rostova", "affiliation": "TWC Lab", "email": "elena@twc.org" }
      ],
      "keywords": "synaptic, neural networks, weight decay"
    },
    "abstract": "Investigating stochastic weight decay dynamics...",
    "sections": [
      { "id": 1, "title": "Introduction", "content": "Recent advances in neural architecture..." },
      { "id": 2, "title": "Methodology", "content": "..." }
    ],
    "references": [
      { "id": "ref-1", "index": 1, "text": "Chen et al., Quantum Bio 2023" }
    ]
  }
  ```
- **Response `201 Created`:**
  ```json
  {
    "success": true,
    "id": "doc-1709827361",
    "timestamp": "2026-11-11T00:22:00Z"
  }
  ```

---

## 6. Frontend TypeScript / Contract Interfaces

```typescript
export interface Publication {
  id: string;
  title: string;
  authors: string;
  domain: string;
  publishedDate: string;
  relevance: number;
  abstract: string;
  forks: number;
  reviews: number;
  bookmarked: boolean;
  tags: string[];
}

export interface UserProfile {
  name: string;
  title: string;
  bio: string;
  avatarUrl: string;
  stats: {
    publishedPapers: number;
    papersThisYear: number;
    datasetForks: number;
    globalRank: string;
    peerReviews: number;
    status: string;
  };
  following: boolean;
}

export interface UserSettings {
  emailSummaries: boolean;
  realtimeAlerts: boolean;
  collaborationMentions: boolean;
  theme: string;
}

export interface AuthResponse {
  success: boolean;
  token: string;
  refresh: string;
  user: {
    name: string;
    email: string;
  };
}
```

