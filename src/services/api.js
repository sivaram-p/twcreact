// REST API Service for NEURO_RESEARCH
// Designed to connect seamlessly with Django REST Framework (DRF) backend API endpoints
// e.g. GET /api/v1/publications/, POST /api/v1/documents/, GET /api/v1/profile/, PUT /api/v1/settings/

const BASE_URL = process.env.NODE_ENV === 'production' ? '/api/v1' : 'http://localhost:8000/api/v1';
const USE_MOCK = true;

// Initial Mock Publications Database
let initialPublications = [
  {
    id: 'pub-001',
    title: 'Synaptic Plasticity Modeling via Quantum Annealing Algorithms',
    authors: 'Dr. A. Chen, Dr. K. Reynolds, et al.',
    domain: 'Cognitive Neuroscience',
    publishedDate: 'Oct 2023',
    relevance: 98.4,
    abstract: 'This paper proposes a novel framework for simulating synaptic plasticity in large-scale neural networks utilizing quantum annealing hardware. By mapping Hebbian learning rules onto an Ising model, we demonstrate a significant reduction in computational overhead compared to classical von Neumann architectures, particularly in resolving complex energy landscapes associated with long-term potentiation.',
    forks: 12,
    reviews: 4,
    bookmarked: false,
    tags: ['Cognitive Neuro', 'Quantum Bio']
  },
  {
    id: 'pub-002',
    title: 'Mapping the Default Mode Network: High-Resolution fMRI Vector Analysis',
    authors: 'Dr. S. Patel, M. Ito',
    domain: 'Neuroinformatics',
    publishedDate: 'Sep 2023',
    relevance: 95.1,
    abstract: 'We present a high-resolution topographical map of the Default Mode Network (DMN) acquired via 7 Tesla functional magnetic resonance imaging. Vector-based connectivity analysis reveals previously obscured micro-structures within the posterior cingulate cortex, suggesting a more modular, task-specific functional segregation during resting states than previously theorized.',
    forks: 8,
    reviews: 1,
    bookmarked: true,
    tags: ['Neuroinformatics', '7T fMRI']
  },
  {
    id: 'pub-003',
    title: 'Algorithmic Detection of Pre-clinical Alzheimer\'s Biomarkers',
    authors: 'L. Vance, Dr. E. Torres',
    domain: 'Computational Biology',
    publishedDate: 'Aug 2023',
    relevance: 91.8,
    abstract: 'A machine learning approach to isolating subtle tau-protein distribution anomalies in early-stage scans, achieving a 14% improvement in predictive accuracy over baseline radiologist assessments across heterogeneous patient cohorts.',
    forks: 45,
    reviews: 12,
    bookmarked: false,
    tags: ['Comp Bio', 'Diagnostics']
  },
  {
    id: 'pub-004',
    title: 'Synaptic Weight Decay in Artificial Neural Networks',
    authors: 'Dr. Elena Rostova',
    domain: 'Computational Biology',
    publishedDate: 'Oct 2023',
    relevance: 96.5,
    abstract: 'Investigating stochastic weight decay dynamics in deep recurrent networks to mirror biological synaptic pruning during sleep cycles.',
    forks: 29,
    reviews: 7,
    bookmarked: true,
    tags: ['Machine Learning', 'Neuroscience']
  }
];

let initialProfile = {
  name: 'Dr. Elena Rostova',
  title: 'Principal Investigator, Neural Dynamics',
  bio: 'Focusing on the intersection of cognitive neuroscience and machine learning architectures. Developing predictive models for synaptic plasticity using recurrent neural networks.',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
  stats: {
    publishedPapers: 42,
    papersThisYear: 3,
    datasetForks: 1284,
    globalRank: 'Top 5%',
    peerReviews: 87,
    status: 'Active Reviewer'
  },
  following: false
};

let initialSettings = {
  emailSummaries: false,
  realtimeAlerts: true,
  collaborationMentions: false,
  theme: 'dark'
};

export const apiService = {
  // Publications (Django DRF GET /api/v1/publications/)
  async getPublications(filters = {}) {
    if (USE_MOCK) {
      await new Promise(r => setTimeout(r, 200));
      let results = [...initialPublications];
      if (filters.domain && filters.domain !== 'All') {
        results = results.filter(p => p.domain.toLowerCase().includes(filters.domain.toLowerCase()));
      }
      if (filters.search) {
        results = results.filter(p => 
          p.title.toLowerCase().includes(filters.search.toLowerCase()) || 
          p.abstract.toLowerCase().includes(filters.search.toLowerCase())
        );
      }
      return results;
    }
    const res = await fetch(`${BASE_URL}/publications/`);
    return await res.json();
  },

  // Vouch a publication (Django DRF POST /api/v1/publications/:id/fork/)
  async vouchPublication(pubId) {
    if (USE_MOCK) {
      const pub = initialPublications.find(p => p.id === pubId);
      if (pub) pub.forks += 1;
      return { success: true, forks: pub ? pub.forks : 0 };
    }
    const res = await fetch(`${BASE_URL}/publications/${pubId}/fork/`, { method: 'POST' });
    return await res.json();
  },

  // Save / Publish Document (Django DRF POST /api/v1/documents/)
  async saveDocument(docData) {
    if (USE_MOCK) {
      await new Promise(r => setTimeout(r, 300));
      return { success: true, id: `doc-${Date.now()}`, timestamp: new Date().toISOString() };
    }
    const res = await fetch(`${BASE_URL}/documents/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(docData)
    });
    return await res.json();
  },

  // Get User Profile (Django DRF GET /api/v1/profile/)
  async getProfile() {
    if (USE_MOCK) {
      await new Promise(r => setTimeout(r, 150));
      return { ...initialProfile };
    }
    const res = await fetch(`${BASE_URL}/profile/`);
    return await res.json();
  },

  // Toggle Follow Researcher (Django DRF POST /api/v1/profile/follow/)
  async toggleFollow() {
    if (USE_MOCK) {
      initialProfile.following = !initialProfile.following;
      return { success: true, following: initialProfile.following };
    }
    const res = await fetch(`${BASE_URL}/profile/follow/`, { method: 'POST' });
    return await res.json();
  },

  // Get Settings (Django DRF GET /api/v1/settings/)
  async getSettings() {
    if (USE_MOCK) {
      return { ...initialSettings };
    }
    const res = await fetch(`${BASE_URL}/settings/`);
    return await res.json();
  },

  // Update Settings (Django DRF PUT /api/v1/settings/)
  async updateSettings(newSettings) {
    if (USE_MOCK) {
      initialSettings = { ...initialSettings, ...newSettings };
      return { success: true, settings: initialSettings };
    }
    const res = await fetch(`${BASE_URL}/settings/`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newSettings)
    });
    return await res.json();
  },

  // Authentication services
  async login(email, password) {
    if (USE_MOCK) {
      await new Promise(r => setTimeout(r, 400));
      localStorage.setItem('auth_token', 'mock-jwt-token');
      localStorage.setItem('auth_email', email);
      return { success: true, token: 'mock-jwt-token', user: initialProfile };
    }
    const res = await fetch(`${BASE_URL}/auth/login/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (data.token) {
      localStorage.setItem('auth_token', data.token);
    }
    return data;
  },

  async signup(userData) {
    if (USE_MOCK) {
      await new Promise(r => setTimeout(r, 400));
      return { success: true };
    }
    const res = await fetch(`${BASE_URL}/auth/signup/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    return await res.json();
  },

  async logout() {
    if (USE_MOCK) {
      await new Promise(r => setTimeout(r, 200));
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_email');
      return { success: true };
    }
    // Optional: Call logout endpoint if exists, then clear local token
    localStorage.removeItem('auth_token');
    return { success: true };
  },

  isAuthenticated() {
    return !!localStorage.getItem('auth_token');
  }
};


let login=()=>{}
let signup=()=>{}
let getProfile=()=>{
  
}