import { useEffect, useMemo, useState } from 'react';
import Navbar from '../components/Navbar';
import SimilarityResultsPanel from '../components/SimilarityResultsPanel';
import LoadingSpinner from '../components/LoadingSpinner';
import IdeaFilters from '../components/IdeaFilters';
import IdeaSubmission from './IdeaSubmission';
import Auth from './Auth';
import api from '../services/api';
import { ALL_CATEGORIES, buildCategoryOptions, filterIdeas } from '../utils/filterIdeas';
import styles from './Dashboard.module.css';

function Dashboard({ currentUser, onLogin, onLogout }) {
  const [ideas, setIdeas] = useState([]);
  const [similar, setSimilar] = useState([]);
  const [overview, setOverview] = useState(null);
  const [tipsOpen, setTipsOpen] = useState(true);
  const [activePage, setActivePage] = useState('home');
  const [theme, setTheme] = useState('dark');
  const [isCheckingSimilar, setIsCheckingSimilar] = useState(false);
  const [authVisible, setAuthVisible] = useState(false);
  const [authMode, setAuthMode] = useState('register');
  const [ideaResults, setIdeaResults] = useState({});
  const [loadingIdeaId, setLoadingIdeaId] = useState(null);
  const [similarityInput, setSimilarityInput] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState(ALL_CATEGORIES);
  const [checkedIdeaIds, setCheckedIdeaIds] = useState(new Set());

  const CATEGORY_OPTIONS = ['General', 'AI/ML', 'Web', 'IoT', 'Mobile', 'Healthcare', 'Finance', 'Education', 'E-commerce', 'Productivity', 'HR'];

  const categoryOptions = useMemo(
    () => buildCategoryOptions(ideas, CATEGORY_OPTIONS),
    [ideas]
  );

  const filteredIdeas = useMemo(
    () => filterIdeas(ideas, { searchQuery, categoryFilter }),
    [ideas, searchQuery, categoryFilter]
  );

  const clearIdeaFilters = () => {
    setSearchQuery('');
    setCategoryFilter(ALL_CATEGORIES);
  };

  const navPages = [
    { key: 'home', label: 'Home' },
    { key: 'submit', label: 'Submit Idea' },
    { key: 'check', label: 'Check Similarity' },
    { key: 'about', label: 'About' },
  ];

  const fetchIdeas = async () => {
    if (!currentUser) {
      setIdeas([]);
      return;
    }
    try {
      const response = await api.get('/ideas');
      setIdeas(response.data);
    } catch (error) {
      console.error('Failed to fetch ideas', error);
    }
  };

  useEffect(() => {
    fetchIdeas();
    fetchOverview();
    setSearchQuery('');
    setCategoryFilter(ALL_CATEGORIES);
  }, [currentUser]);

  const fetchOverview = async () => {
    if (!currentUser) {
      setOverview(null);
      return;
    }
    try {
      const response = await api.get('/ideas/overview');
      setOverview(response.data);
    } catch (error) {
      console.error('Failed to fetch overview', error);
      setOverview(null);
    }
  };

  const handleToggleTheme = () => {
    setTheme((current) => (current === 'light' ? 'dark' : 'light'));
  };

  const openAuth = (mode = 'register') => {
    if (!authVisible) {
      setAuthMode(mode);
      setAuthVisible(true);
    }
  };

  const closeAuth = () => {
    setAuthVisible(false);
  };

  const handleAuthSuccess = (userData) => {
    onLogin(userData);
    setAuthVisible(false);
  };

  const handleIdeaCreated = () => {
    fetchIdeas();
    fetchOverview();
    setSimilar([]);
  };

  const handleDeleteIdea = async (ideaId) => {
    try {
      await api.delete(`/ideas/${ideaId}`);
      fetchIdeas();
      fetchOverview();
    } catch (error) {
      console.error('Failed to delete idea', error);
    }
  };

  const handleCheckSimilarity = async (ideaPayload) => {
    if (!currentUser) {
      openAuth('register');
      return;
    }
    setSimilar([]);
    setSimilarityInput(ideaPayload);
    setIsCheckingSimilar(true);
    try {
      const response = await api.post('/ideas/similar', ideaPayload);
      setSimilar(response.data.scores || []);
    } catch (error) {
      console.error('Similarity check failed', error);
    } finally {
      setIsCheckingSimilar(false);
    }
  };

  const handleCheckIdeaSimilarity = async (idea) => {
    if (!currentUser) {
      openAuth('register');
      return;
    }

    setIdeaResults((prev) => {
      const next = { ...prev };
      delete next[idea.id];
      return next;
    });
    setCheckedIdeaIds((prev) => {
      const next = new Set(prev);
      next.delete(idea.id);
      return next;
    });
    setLoadingIdeaId(idea.id);

    try {
      const response = await api.post('/ideas/similar', {
        title: idea.project_title,
        description: idea.description,
        category: idea.category || 'General',
      });
      const scores = response.data.scores || [];
      setIdeaResults((prev) => ({
        ...prev,
        [idea.id]: scores,
      }));
      setCheckedIdeaIds((prev) => {
        const next = new Set(prev);
        next.add(idea.id);
        return next;
      });
    } catch (error) {
      console.error('Failed to check idea similarity', error);
    } finally {
      setLoadingIdeaId(null);
    }
  };

  const subtitle = currentUser
    ? 'Submit your idea and check similarity against other students.'
    : 'AI-powered platform to detect project similarity, analyze originality, and help students refine innovative ideas.';

  const stats = currentUser
    ? overview || {
        totalIdeas: null,
        categoriesCount: null,
        yourIdeas: null,
        trendingCategories: [],
        recentActivity: ['Fetching live stats...'],
      }
    : null;

  const heroTitle = currentUser
    ? 'Welcome back to IdeaRadar'
    : 'Welcome to your student project launchpad';

  const heroText = currentUser
    ? 'Private idea storage, similarity checks, and quick progress tracking for every student.'
    : 'Login to start saving ideas, compare with existing submissions, and keep your work private.';

  const TrashIcon = () => (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  );

  const renderPageBody = () => {
    switch (activePage) {
      case 'submit':
        return (
          <div className={styles.pageGrid}>
            <section className={styles.sectionCard}>
              <IdeaSubmission
                onSubmit={handleIdeaCreated}
                onCheckSimilarity={handleCheckSimilarity}
                onRequestAuth={() => openAuth('register')}
                isAuthenticated={Boolean(currentUser)}
                isCheckingSimilar={isCheckingSimilar}
              />
              {(isCheckingSimilar || similar.length > 0) && (
                <div className={styles.similarityResultsBlock}>
                  <h3 className={styles.similarityResultsTitle}>Similarity analysis</h3>
                  <SimilarityResultsPanel
                    loading={isCheckingSimilar}
                    results={similar}
                    inputText={
                      similarityInput
                        ? [similarityInput.title, similarityInput.description].filter(Boolean).join('. ')
                        : ''
                    }
                    inputCategory={similarityInput?.category}
                  />
                </div>
              )}
            </section>
            <section className={`${styles.tipsCard} ${styles.sectionCard}`}>
              <div className={styles.tipsHeader}>
                <div>
                  <p className={styles.tipsLabel}>💡 Writing tips</p>
                  <h3 className={styles.tipsTitle}>How to write a strong project idea</h3>
                </div>
                <button
                  type="button"
                  className={styles.tipsToggle}
                  onClick={() => setTipsOpen((current) => !current)}
                >
                  {tipsOpen ? 'Hide' : 'Show'}
                </button>
              </div>
              {tipsOpen && (
                <ul className={styles.tipList}>
                  <li>Keep the idea clear and focused on one problem.</li>
                  <li>Mention who benefits and what the app does.</li>
                  <li>Choose a category that best describes the main use case.</li>
                  <li>Avoid vague phrases like "AI-powered" without specifics.</li>
                </ul>
              )}
            </section>
          </div>
        );

      case 'check':
        return (
          <section className={styles.pageBody}>
            {currentUser ? (
              ideas.length > 0 ? (
                <>
                  <IdeaFilters
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    categoryFilter={categoryFilter}
                    onCategoryChange={setCategoryFilter}
                    categoryOptions={categoryOptions}
                    totalCount={ideas.length}
                    filteredCount={filteredIdeas.length}
                    onClear={clearIdeaFilters}
                  />
                  {filteredIdeas.length > 0 ? (
                    filteredIdeas.map((idea) => {
                      const isCheckingThis = loadingIdeaId === idea.id;
                      const ideaResult = ideaResults[idea.id] || [];
                      const wasChecked = checkedIdeaIds.has(idea.id);

                      return (
                        <article key={idea.id} className={styles.ideaCardCheck}>

                          <div className={styles.ideaTopRow}>

                            {/* LEFT SIDE */}
                            <div className={styles.ideaLeftBlock}>
                              <h3 className={styles.ideaTitle}>
                                {idea.project_title.charAt(0).toUpperCase() + idea.project_title.slice(1)}
                              </h3>

                              <p className={styles.ideaMetaText}>
                                {idea.description}
                              </p>

                              <button
                                type="button"
                                className={styles.checkButton}
                                onClick={() => handleCheckIdeaSimilarity(idea)}
                                disabled={loadingIdeaId !== null}
                              >
                                {isCheckingThis ? (
                                  <span className={styles.checkButtonContent}>
                                    <LoadingSpinner size="sm" />
                                    Checking…
                                  </span>
                                ) : (
                                  <>
                                    <svg
                                      width="14"
                                      height="14"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      aria-hidden="true"
                                    >
                                      <circle cx="11" cy="11" r="8" />
                                      <path d="M21 21l-4.35-4.35" />
                                      <path d="M11 8a3 3 0 0 1 0 6" />
                                    </svg>
                                    Check Similarity
                                  </>
                                )}
                              </button>
                            </div>

                            {/* RIGHT SIDE */}
                            <div className={styles.ideaRightBlock}>
                              <button
                                type="button"
                                className={styles.deleteIconButton}
                                onClick={() => handleDeleteIdea(idea.id)}
                                disabled={loadingIdeaId !== null}
                                aria-label="Delete idea"
                              >
                                <TrashIcon />
                              </button>

                              <div className={styles.badgeStack}>
  <span className={styles.categoryBadge}>{idea.category || 'General'}</span>
  <span className={styles.dateBadge}>
    {idea.created_at ? new Date(idea.created_at).toLocaleDateString() : 'Unknown date'}
  </span>
</div>
                            </div>

                          </div>

                          {/* Loading */}
                          {isCheckingThis && (
                            <SimilarityResultsPanel
                              loading={true}
                              results={[]}
                              inputText={`${idea.project_title}. ${idea.description}`}
                              inputCategory={idea.category || 'General'}
                            />
                          )}

                          {/* Results */}
                          {!isCheckingThis && wasChecked && ideaResult.length > 0 && (
                            <SimilarityResultsPanel
                              loading={false}
                              results={ideaResult}
                              inputText={`${idea.project_title}. ${idea.description}`}
                              inputCategory={idea.category || 'General'}
                            />
                          )}

                          {/* No Results */}
                          {!isCheckingThis && wasChecked && ideaResult.length === 0 && (
                            <div
                              style={{
                                marginTop: '1rem',
                                padding: '1.25rem',
                                borderRadius: '12px',
                                background: 'rgba(102, 187, 106, 0.1)',
                                border: '1px solid rgba(102, 187, 106, 0.3)',
                                display: 'flex',
                                alignItems: 'flex-start',
                                gap: '12px',
                              }}
                            >
                              <span style={{ fontSize: '1.5rem' }}>✅</span>
                              <div>
                                <strong
                                  style={{
                                    color: '#66bb6a',
                                    display: 'block',
                                    marginBottom: '4px',
                                  }}
                                >
                                  Highly Original Idea
                                </strong>
                                <p
                                  style={{
                                    margin: 0,
                                    fontSize: '0.9rem',
                                    opacity: 0.85,
                                  }}
                                >
                                  No meaningful similar projects were found in the database.
                                  Your idea appears unique and has a low duplicate risk.
                                </p>
                              </div>
                            </div>
                          )}

                        </article>
                      );
                    })
                  ) : (
                    <div className={styles.emptyFilterState}>
                      <p>No ideas match your search or category filter.</p>
                      <button type="button" className={styles.linkButton} onClick={clearIdeaFilters}>
                        Clear filters
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className={styles.emptyCheckState}>
                  <p>No saved ideas yet. Submit one on the Submit Idea page to compare.</p>
                  <button type="button" className={styles.linkButton} onClick={() => setActivePage('submit')}>
                    Go to Submit Idea →
                  </button>
                </div>
              )
            ) : (
              <div className={styles.emptyCheckState}>
                <p>Login or register to view your ideas and run similarity checks.</p>
              </div>
            )}
          </section>
        );

      case 'about':
        return (
          <section className={`${styles.sectionCard} ${styles.aboutCard}`}>
            <h2>How IdeaRadar works</h2>
            <p>IdeaRadar helps students keep project ideas private, compare them against existing submissions, and explore trending categories in one simple app.</p>
            <div className={styles.aboutSteps}>
              <article className={styles.stepCard}>
                <span className={styles.stepNumber}>1</span>
                <h3>Write your idea</h3>
                <p>Submit a clear title, description, and category so your project is easy to compare.</p>
              </article>
              <article className={styles.stepCard}>
                <span className={styles.stepNumber}>2</span>
                <h3>Check similarity</h3>
                <p>See how closely your idea matches existing submissions and spot opportunities to refine it.</p>
              </article>
              <article className={styles.stepCard}>
                <span className={styles.stepNumber}>3</span>
                <h3>Manage your ideas</h3>
                <p>Save your concepts privately and revisit your personal project list anytime.</p>
              </article>
            </div>
            <ul className={styles.aboutList}>
              <li><strong>Submit an idea:</strong> Write a clear title, description, and category.</li>
              <li><strong>Check similarity:</strong> Get a quick comparison score and suggested matches.</li>
              <li><strong>Your ideas:</strong> Stay private and compare only your own submissions.</li>
            </ul>
            <p className={styles.aboutNote}>The system is designed for student idea refinement, not public sharing. Recommendations are based on stored ideas and similarity scoring.</p>
            <p className={styles.builtBy}>Built by your name as a final year project.</p>
          </section>
        );

      case 'home':
      default:
        return (
          <>
            <section className={styles.hero}>
              <div className={styles.heroContent}>
                <span className={styles.heroLabel}>Student idea discovery</span>
                <h2 className={styles.heroTitle}>{heroTitle}</h2>
                <p className={styles.heroText}>{heroText}</p>
                <div className={styles.heroActions}>
                  <button type="button" className={styles.primaryAction} onClick={() => setActivePage('submit')}>
                    Submit Idea
                  </button>
                  <button type="button" className={styles.secondaryAction} onClick={() => setActivePage('check')}>
                    Check Similarity
                  </button>
                </div>
              </div>
              <div className={styles.heroPanel}>
                <div className={styles.heroStat}>
                  <strong>{currentUser ? 'Your dashboard is ready.' : 'Sign in to start your first idea.'}</strong>
                  <p>Keep ideas private, track progress, and see which categories are trending among students.</p>
                </div>
                <div className={styles.heroFeatureList}>
                  <div className={styles.heroFeature}>
                    <span className={styles.featureIcon}>🔒</span>
                    <span>Private idea storage</span>
                  </div>
                  <div className={styles.heroFeature}>
                    <span className={styles.featureIcon}>⚡</span>
                    <span>Fast similarity feedback</span>
                  </div>
                  <div className={styles.heroFeature}>
                    <span className={styles.featureIcon}>📁</span>
                    <span>Personal idea history</span>
                  </div>
                </div>
              </div>
            </section>
            <section className={styles.statsPanel}>
              {stats ? (
                <>
                  <div className={styles.statsRow}>
                    <span className={styles.statItem}>
                      Total ideas submitted: <strong>{stats.totalIdeas ?? '—'}</strong>
                    </span>
                    <span className={styles.statItem}>
                      Categories: <strong>{stats.categoriesCount ?? '—'}</strong>
                    </span>
                    <span className={styles.statItem}>
                      Your ideas: <strong>{stats.yourIdeas ?? '—'}</strong>
                    </span>
                  </div>
                  <div className={styles.trendingRow}>
                    <span className={styles.trendingLabel}>Trending categories:</span>
                    <div className={styles.trendingList}>
                      {stats.trendingCategories.map((item) => (
                        <span key={item.category} className={styles.trendingPill}>
                          {item.category} ({item.count})
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className={styles.activityStrip}>
                    {stats.recentActivity.map((message, index) => (
                      <span key={`${message}-${index}`} className={styles.activityBubble}>
                        {message}
                      </span>
                    ))}
                  </div>
                </>
              ) : (
                <div className={styles.statsInfoBar}>
                  <span className={styles.infoIcon} aria-hidden="true">ℹ️</span>
                  <p>Login to see live platform stats and trending idea categories.</p>
                </div>
              )}
            </section>
          </>
        );
    }
  };

  return (
    <div className={`${styles.dashboard} ${styles[theme]}`}>
      <Auth
        visible={authVisible}
        initialMode={authMode}
        onClose={closeAuth}
        onLoginSuccess={handleAuthSuccess}
      />
      <div className={styles.wrapper}>
        <div className={styles.pageTopAccent} />
        <Navbar
          title="IdeaRadar"
          subtitle={subtitle}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onLogout={onLogout}
          onAuthOpen={() => openAuth('register')}
          user={currentUser}
          pages={navPages}
          currentPage={activePage}
          onNavigate={setActivePage}
        />
        <div className={styles.mainContent}>{renderPageBody()}</div>
      </div>
    </div>
  );
}

export default Dashboard;