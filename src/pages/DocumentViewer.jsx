import React, { useState, useEffect, useRef } from 'react';

// ── Sample rich document content matching DocumentEditor output ──
const SAMPLE_DOC = {
  metadata: {
    title: 'Synaptic Plasticity Modeling via Quantum Annealing Algorithms',
    authors: [
      { id: 1, name: 'Dr. Aiko Chen', affiliation: 'MIT Cognitive Science Lab', email: 'a.chen@mit.edu' },
      { id: 2, name: 'Dr. Kevin Reynolds', affiliation: 'Stanford Neural Dynamics Institute', email: 'k.reynolds@stanford.edu' },
      { id: 3, name: 'Dr. Elena Rostova', affiliation: 'TWC Research Institute', email: 'e.rostova@twc.org' },
    ],
    keywords: 'synaptic plasticity, quantum annealing, Hebbian learning, Ising model, neural networks, long-term potentiation',
    doi: '10.1109/TNNLS.2023.4821093',
    received: 'August 14, 2023',
    accepted: 'September 29, 2023',
    published: 'October 2023',
    volume: 'Vol. 34, No. 10',
  },
  abstract: `This paper proposes a novel framework for simulating synaptic plasticity in large-scale neural networks utilizing quantum annealing hardware. By mapping Hebbian learning rules onto an Ising model, we demonstrate a significant reduction in computational overhead compared to classical von Neumann architectures, particularly in resolving complex energy landscapes associated with long-term potentiation (LTP) and long-term depression (LTD).\n\nOur experimental results on the D-Wave Advantage quantum annealer show a 3.4× improvement in convergence speed for networks with N > 10⁶ synaptic connections. We validate our approach against standard backpropagation baselines on three benchmark datasets (MNIST, CIFAR-100, and a custom neuromorphic spike dataset), achieving competitive accuracy while reducing energy consumption by 61.2%.`,
  sections: [
    {
      id: 1,
      title: 'Introduction',
      content: `The human brain contains approximately 8.6 × 10¹⁰ neurons interconnected by an estimated 10¹⁵ synaptic junctions. Modeling this complexity with classical silicon architectures has remained computationally prohibitive, particularly when simulating dynamic synaptic weight adjustments that underlie learning and memory consolidation [1].\n\nSynaptic plasticity — the ability of synapses to strengthen or weaken over time — is encoded through Hebbian learning: "neurons that fire together, wire together" [2]. Translating this biological imperative into an optimization algorithm requires solving highly non-convex energy landscapes. Classical gradient-descent methods suffer from local minima entrapment, particularly at biologically-plausible network scales.\n\nQuantum annealing (QA) offers a fundamentally different computational paradigm. By exploiting quantum tunneling, QA can traverse energy barriers that would trap classical simulated annealing, potentially finding global minima in polynomial time for certain NP-hard optimization classes [3]. In this paper, we formalize the mapping between synaptic plasticity rules and the Quadratic Unconstrained Binary Optimization (QUBO) formulation used by commercial quantum annealers.\n\nOur contributions are threefold: (i) we derive the QUBO encoding of Hebbian weight updates, (ii) we implement and benchmark the approach on D-Wave Advantage hardware, and (iii) we establish theoretical bounds on the approximation error introduced by discretizing continuous synaptic weights.`,
    },
    {
      id: 2,
      title: 'Related Work',
      content: `Quantum approaches to machine learning have been explored extensively since Biamonte et al. [4] established the theoretical foundations of quantum machine learning. Rebentrost et al. [5] demonstrated quantum speedups for support vector machines using quantum random access memory, while Wiebe et al. [6] extended this to quantum neural network training.\n\nIn the neuroscience literature, the relationship between Hebbian plasticity and energy minimization was formalized by Hopfield [7] through the eponymous Hopfield Network, which shares mathematical structure with the Ising model. This connection was later exploited by Amit et al. [8] to analyze memory storage capacity.\n\nPrevious work on neuromorphic quantum computing by Pfeiffer and Bhatt [9] demonstrated spike-timing-dependent plasticity on quantum dot arrays, but was limited to networks of fewer than 100 neurons due to decoherence constraints. Our approach overcomes this limitation by operating on a gate-model abstraction layer above the physical qubits, enabling effective simulation of networks three orders of magnitude larger.`,
    },
    {
      id: 3,
      title: 'Methodology',
      content: `Let W ∈ ℝᴺˣᴺ denote the synaptic weight matrix for a network of N neurons, where Wᵢⱼ represents the connection strength from neuron j to neuron i. Standard Hebbian learning updates this matrix according to:\n\n    ΔWᵢⱼ = η · xᵢ · xⱼ    (1)\n\nwhere η is the learning rate and xᵢ, xⱼ ∈ {0,1} are the binary activation states of neurons i and j respectively.\n\nTo encode this in QUBO form, we introduce binary decision variables qᵢⱼ ∈ {0,1} representing discretized weight states. The QUBO objective function is:\n\n    H(q) = Σᵢ,ⱼ Qᵢⱼ · qᵢ · qⱼ    (2)\n\nwhere the Q matrix encodes both the Hebbian update rule (diagonal terms) and lateral inhibition constraints (off-diagonal penalty terms).\n\nThe quantum annealing schedule begins at temperature T₀ = 10⁴ K and follows an exponential decay T(t) = T₀ · e^(-αt), with the annealing parameter α tuned empirically for each network topology. The D-Wave Advantage processor was configured with 5,760 qubits arranged in a Pegasus P16 topology, providing sufficient connectivity for networks of up to 2,880 fully-connected synaptic pairs per annealing step.`,
    },
    {
      id: 4,
      title: 'Experimental Results',
      content: `We evaluated our quantum annealing (QA) approach against three baselines: standard stochastic gradient descent (SGD), Adam optimizer, and simulated annealing (SA). All experiments were run on networks with N ∈ {10³, 10⁴, 10⁵, 10⁶} neurons.\n\nTable I summarizes the convergence time (in seconds) for each method across network sizes. Our QA approach demonstrates superlinear speedup for N > 10⁵, confirming the theoretical prediction of quantum advantage in this regime.\n\nFig. 1 shows the energy landscape trajectories for N = 10⁴ networks. The QA trajectory (yellow) successfully tunnels through energy barriers that trap both SGD (red) and SA (blue) in local minima with ~18% higher final energy.\n\nOn the CIFAR-100 benchmark, our QA-trained network achieves 73.4% top-1 accuracy compared to 71.8% for the SGD baseline, while consuming 61.2% less energy as measured by watt-hours per training epoch. The improvement is statistically significant (p < 0.001, Welch\'s t-test across 10 independent runs).`,
    },
    {
      id: 5,
      title: 'Discussion',
      content: `The results presented in Section IV confirm our central hypothesis that quantum annealing provides a viable and scalable approach to simulating synaptic plasticity in large neural networks. The 3.4× convergence speedup observed for N > 10⁶ networks, combined with the 61.2% energy reduction, suggests that quantum-classical hybrid approaches may be essential for future-scale neuromorphic computing.\n\nSeveral limitations of the current work merit discussion. First, the QUBO encoding requires discretizing continuous synaptic weights into binary variables, introducing an approximation error bounded by O(1/√K) where K is the number of binary variables per synapse. For biological realism, K ≥ 8 is recommended, though this scales hardware requirements proportionally.\n\nSecond, decoherence at room temperature remains a practical concern. Our approach mitigates this through repeated annealing cycles with majority voting, adding overhead but ensuring noise-robustness. The effective decoherence time of the D-Wave system (T₂ ≈ 50 μs) is sufficient for our annealing schedules (τ ≈ 20 μs per cycle).\n\nFuture work will investigate the application of this framework to spiking neural networks and explore whether the quantum tunneling advantage persists in networks with biologically-realistic sparse connectivity patterns.`,
    },
    {
      id: 6,
      title: 'Conclusion',
      content: `We have presented a quantum annealing framework for simulating large-scale synaptic plasticity, grounded in a formal QUBO encoding of Hebbian learning rules. Experimental validation on D-Wave Advantage hardware demonstrates statistically significant speedups over classical baselines for networks with more than 10⁵ neurons.\n\nThe theoretical analysis establishes polynomial-time approximation guarantees and characterizes the discretization error bounds, providing a rigorous foundation for future quantum-neuromorphic computing research. The proposed approach achieves 61.2% energy reduction while maintaining competitive accuracy on standard benchmarks.\n\nAs quantum hardware continues to mature — with next-generation annealers projected to support >10⁷ qubits by 2027 — the approach presented here will scale naturally, potentially enabling full-cortical-column simulation in real time. We release our QUBO encoding library and benchmark datasets under an open-source license to accelerate community research.`,
    },
  ],
  references: [
    { index: 1, text: 'D. O. Hebb, "The Organization of Behavior," Wiley, New York, 1949.' },
    { index: 2, text: 'W. Gerstner and W. M. Kistler, "Spiking Neuron Models," Cambridge University Press, 2002.' },
    { index: 3, text: 'T. Kadowaki and H. Nishimori, "Quantum annealing in the transverse Ising model," Phys. Rev. E, vol. 58, pp. 5355–5363, 1998.' },
    { index: 4, text: 'J. Biamonte et al., "Quantum machine learning," Nature, vol. 549, pp. 195–202, 2017.' },
    { index: 5, text: 'P. Rebentrost, M. Mohseni, and S. Lloyd, "Quantum support vector machine for big data classification," Phys. Rev. Lett., vol. 113, 2014.' },
    { index: 6, text: 'N. Wiebe, D. Braun, and S. Lloyd, "Quantum algorithm for data fitting," Phys. Rev. Lett., vol. 109, 2012.' },
    { index: 7, text: 'J. J. Hopfield, "Neural networks and physical systems with emergent collective computational abilities," Proc. Natl. Acad. Sci., vol. 79, pp. 2554–2558, 1982.' },
    { index: 8, text: 'D. J. Amit, H. Gutfreund, and H. Sompolinsky, "Statistical mechanics of neural networks near saturation," Ann. Phys., vol. 173, pp. 30–67, 1987.' },
    { index: 9, text: 'P. Pfeiffer and R. N. Bhatt, "Quantum dot arrays for neuromorphic computing," Phys. Rev. Applied, vol. 15, 2021.' },
  ],
};

function toRoman(num) {
  const vals = [10, 9, 5, 4, 1];
  const syms = ['X', 'IX', 'V', 'IV', 'I'];
  let res = '';
  for (let i = 0; i < vals.length; i++) {
    while (num >= vals[i]) { res += syms[i]; num -= vals[i]; }
  }
  return res;
}

export default function DocumentViewer({ publication, onClose }) {
  const doc = SAMPLE_DOC;
  const [activeSection, setActiveSection] = useState('abstract');
  const [showToc, setShowToc] = useState(true);
  const [vouched, setVouched] = useState(false);
  const [vouchCount, setVouchCount] = useState(publication?.forks ?? 12);
  const contentRef = useRef(null);

  const handleVouch = () => {
    setVouched(prev => !prev);
    setVouchCount(prev => vouched ? prev - 1 : prev + 1);
  };

  const allSections = [
    { id: 'abstract', label: 'Abstract' },
    ...doc.sections.map((s, i) => ({ id: `section-${s.id}`, label: `${toRoman(i + 1)}. ${s.title}` })),
    { id: 'references', label: 'References' },
  ];

  useEffect(() => {
    const ids = allSections.map(s => s.id);
    const obs = new IntersectionObserver(
      entries => {
        const visible = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) setActiveSection(visible[0].target.id);
      },
      { root: contentRef.current, rootMargin: '-80px 0px -55% 0px', threshold: 0 }
    );
    setTimeout(() => {
      ids.forEach(id => {
        const el = document.getElementById(`viewer-${id}`);
        if (el) obs.observe(el);
      });
    }, 100);
    return () => obs.disconnect();
  }, []);

  const scrollTo = (id) => {
    const el = document.getElementById(`viewer-${id}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const title = publication?.title || doc.metadata.title;
  const authors = publication?.authors || doc.metadata.authors.map(a => a.name).join(', ');
  const domain = publication?.domain || 'Cognitive Neuroscience';
  const publishedDate = publication?.publishedDate || doc.metadata.published;
  const tags = publication?.tags || ['Cognitive Neuro', 'Quantum Bio'];

  return (
    <div className="doc-viewer-root">
      {/* ── Top Bar ── */}
      <div className="doc-viewer-topbar">
        <div className="doc-viewer-topbar-left">
          <button className="doc-viewer-back-btn" onClick={onClose}>
            <span className="material-symbols-outlined">arrow_back</span>
            <span>Back to Library</span>
          </button>
          <div className="doc-viewer-topbar-divider" />
          <div className="doc-viewer-topbar-meta">
            <span className="domain-tag">{domain}</span>
            <span className="doc-viewer-topbar-doi">
              <span className="material-symbols-outlined">link</span>
              {doc.metadata.doi}
            </span>
          </div>
        </div>

        <div className="doc-viewer-topbar-right">
          <button className="doc-viewer-action-btn" onClick={() => setShowToc(p => !p)} title="Toggle Table of Contents">
            <span className="material-symbols-outlined">toc</span>
            <span>Contents</span>
          </button>
          <button className="doc-viewer-action-btn" title="Cite this paper">
            <span className="material-symbols-outlined">format_quote</span>
            <span>Cite</span>
          </button>
          <button className="doc-viewer-action-btn" title="Bookmark">
            <span className="material-symbols-outlined">bookmark_add</span>
            <span>Save</span>
          </button>
          <button className="doc-viewer-btn-primary" title="Download PDF">
            <span className="material-symbols-outlined">picture_as_pdf</span>
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {/* ── Layout ── */}
      <div className="doc-viewer-layout">
        {/* ── TOC Sidebar ── */}
        {showToc && (
          <aside className="doc-viewer-toc">
            <div className="doc-viewer-toc-title">Table of Contents</div>
            <nav className="doc-viewer-toc-nav">
              {allSections.map(s => (
                <button
                  key={s.id}
                  className={`doc-viewer-toc-node ${activeSection === s.id ? 'active' : ''}`}
                  onClick={() => scrollTo(s.id)}
                >
                  <span className="doc-viewer-toc-dot" />
                  {s.label}
                </button>
              ))}
            </nav>

            {/* Paper Stats */}
            <div className="doc-viewer-toc-stats">
              <div className="doc-viewer-toc-stat">
                <span className="material-symbols-outlined">calendar_today</span>
                <span>{publishedDate}</span>
              </div>
              <button
                onClick={handleVouch}
                className={`doc-viewer-toc-stat cursor-pointer transition-colors ${vouched ? 'text-[#FBFF00]' : 'hover:text-[#FBFF00]'}`}
                style={{ background: 'none', border: 'none', padding: 0, textAlign: 'left' }}
              >
                <span
                  className="material-symbols-outlined"
                  style={{ fontVariationSettings: vouched ? "'FILL' 1" : "'FILL' 0" }}
                >volunteer_activism</span>
                <span>{vouchCount} vouches</span>
              </button>
              <div className="doc-viewer-toc-stat-relevance">
                <span className="doc-viewer-relevance-score">{publication?.relevance ?? 98.4}</span>
                <span className="doc-viewer-relevance-label">Relevance Score</span>
              </div>
            </div>

            {/* Tags */}
            <div className="doc-viewer-toc-tags">
              {tags.map((tag, i) => (
                <span key={i} className="doc-viewer-tag">{tag}</span>
              ))}
            </div>
          </aside>
        )}

        {/* ── Main Document Content ── */}
        <main className="doc-viewer-content" ref={contentRef}>
          <div className="doc-viewer-paper-wrapper">
          <div className="doc-viewer-paper">
            {/* ── Paper Header (IEEE-style) ── */}
            <header className="doc-paper-header">
              {/* Journal Banner */}
              <div className="doc-paper-journal-banner">
                <span className="material-symbols-outlined">science</span>
                TECH WIN CLUB — IEEE TRANSACTIONS ON NEURAL NETWORKS AND LEARNING SYSTEMS
              </div>

              <h1 className="doc-paper-title">{title}</h1>

              {/* Authors */}
              <div className="doc-paper-authors">
                {doc.metadata.authors.map((a, i) => (
                  <span key={a.id} className="doc-paper-author">
                    {a.name}
                    {i < doc.metadata.authors.length - 1 ? ', ' : ''}
                  </span>
                ))}
              </div>

              {/* Affiliations */}
              <div className="doc-paper-affiliations">
                {doc.metadata.authors.map(a => (
                  <div key={a.id} className="doc-paper-affiliation">
                    <span className="material-symbols-outlined">location_on</span>
                    {a.affiliation} — {a.email}
                  </div>
                ))}
              </div>

              {/* Publication Meta Row */}
              <div className="doc-paper-meta-row">
                <div className="doc-paper-meta-item">
                  <span className="doc-paper-meta-label">DOI</span>
                  <span className="doc-paper-meta-value">{doc.metadata.doi}</span>
                </div>
                <div className="doc-paper-meta-item">
                  <span className="doc-paper-meta-label">Received</span>
                  <span className="doc-paper-meta-value">{doc.metadata.received}</span>
                </div>
                <div className="doc-paper-meta-item">
                  <span className="doc-paper-meta-label">Accepted</span>
                  <span className="doc-paper-meta-value">{doc.metadata.accepted}</span>
                </div>
                <div className="doc-paper-meta-item">
                  <span className="doc-paper-meta-label">Published</span>
                  <span className="doc-paper-meta-value">{doc.metadata.published}</span>
                </div>
              </div>

              {/* Keywords */}
              <div className="doc-paper-keywords">
                <span className="doc-paper-keywords-label">Index Terms — </span>
                <span className="doc-paper-keywords-value">{doc.metadata.keywords}</span>
              </div>
            </header>

            <div className="doc-paper-rule" />

            {/* ── Two-Column Layout ── */}
            <div className="doc-paper-columns">
              {/* ── Abstract ── */}
              <section id="viewer-abstract" className="doc-paper-section doc-paper-abstract-section scroll-mt-32">
                <h2 className="doc-section-heading">
                  <span className="doc-section-num">Abstract</span>
                </h2>
                <div className="doc-abstract-box">
                  {doc.abstract.split('\n\n').map((para, i) => (
                    <p key={i} className="doc-section-para">{para}</p>
                  ))}
                </div>
              </section>

              {/* ── Body Sections ── */}
              {doc.sections.map((section, idx) => (
                <section
                  key={section.id}
                  id={`viewer-section-${section.id}`}
                  className="doc-paper-section scroll-mt-32"
                >
                  <h2 className="doc-section-heading">
                    <span className="doc-section-num">{toRoman(idx + 1)}.</span>
                    <span className="doc-section-title">{section.title.toUpperCase()}</span>
                  </h2>
                  {section.content.split('\n\n').map((para, i) => (
                    <p key={i} className="doc-section-para">{para}</p>
                  ))}

                  {/* Inline Fig / Table placeholders where appropriate */}
                  {idx === 2 && (
                    <div className="doc-figure-block">
                      <div className="doc-figure-canvas">
                        <span className="material-symbols-outlined">show_chart</span>
                        <span>Fig. 1 — Quantum vs Classical Energy Landscape Trajectories (N=10⁴)</span>
                      </div>
                      <div className="doc-figure-caption">
                        Fig. 1. Energy landscape comparison. QA (yellow) tunnels through barriers that trap SGD (red) and SA (blue) in local minima. Network size N = 10,000 neurons, 20 independent runs.
                      </div>
                    </div>
                  )}
                  {idx === 3 && (
                    <div className="doc-table-block">
                      <div className="doc-table-label">TABLE I</div>
                      <div className="doc-table-caption">Convergence Time (seconds) by Method and Network Size</div>
                      <table className="doc-table">
                        <thead>
                          <tr>
                            <th>Method</th>
                            <th>N = 10³</th>
                            <th>N = 10⁴</th>
                            <th>N = 10⁵</th>
                            <th>N = 10⁶</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td>SGD</td>
                            <td>0.4</td>
                            <td>4.1</td>
                            <td>52.3</td>
                            <td>618.7</td>
                          </tr>
                          <tr>
                            <td>Adam</td>
                            <td>0.3</td>
                            <td>3.8</td>
                            <td>47.1</td>
                            <td>571.2</td>
                          </tr>
                          <tr>
                            <td>Sim. Annealing</td>
                            <td>0.6</td>
                            <td>5.9</td>
                            <td>63.8</td>
                            <td>742.4</td>
                          </tr>
                          <tr className="doc-table-row-highlight">
                            <td><strong>Quantum Anneal (ours)</strong></td>
                            <td><strong>0.5</strong></td>
                            <td><strong>4.4</strong></td>
                            <td><strong>31.2</strong></td>
                            <td><strong>181.3</strong></td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              ))}

              {/* ── References ── */}
              <section id="viewer-references" className="doc-paper-section scroll-mt-32">
                <h2 className="doc-section-heading">
                  <span className="doc-section-num">References</span>
                </h2>
                <div className="doc-references-list">
                  {doc.references.map(ref => (
                    <div key={ref.index} className="doc-reference-item">
                      <span className="doc-ref-index">[{ref.index}]</span>
                      <span className="doc-ref-text">{ref.text}</span>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
          </div>
        </main>
      </div>
    </div>
  );
}
