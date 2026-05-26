import { useMemo, useState } from 'react';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import styles from './IdeaSubmission.module.css';

const CATEGORY_OPTIONS = ['General', 'AI/ML', 'Web', 'IoT', 'Mobile', 'Healthcare', 'Finance', 'Education', 'E-commerce', 'Productivity', 'HR'];
const MIN_DESC_LENGTH = 150;

function IdeaSubmission({
  onSubmit,
  onCheckSimilarity,
  onRequestAuth,
  isAuthenticated,
  isCheckingSimilar = false,
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('General');
  const [isSaving, setIsSaving] = useState(false);
  const categoryPills = useMemo(() => CATEGORY_OPTIONS, []);

  const isBusy = isSaving || isCheckingSimilar;
  const descTooShort = description.trim().length < MIN_DESC_LENGTH;

  const requestAuthIfNeeded = () => {
    if (!isAuthenticated && onRequestAuth) {
      onRequestAuth();
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!isAuthenticated) {
      requestAuthIfNeeded();
      return;
    }

    if (descTooShort) return;

    setIsSaving(true);

    try {
      await api.post('/ideas', { title, description, category });
      onSubmit();
      setTitle('');
      setDescription('');
      setCategory('General');
    } catch (error) {
      console.error('Failed to save idea', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCheckSimilar = async () => {
    if (!title.trim() || !description.trim() || descTooShort) {
      return;
    }

    if (!isAuthenticated) {
      requestAuthIfNeeded();
      return;
    }

    try {
      await onCheckSimilarity({
        title: title.trim(),
        description: description.trim(),
        category: category.trim() || 'General',
      });
    } catch (error) {
      console.error('Similarity check failed', error);
    }
  };

  // Character counter color logic
  const charCountStyle = {
    color:
      description.length === 0
        ? 'inherit'
        : description.length < MIN_DESC_LENGTH
        ? '#e57373'   // red
        : '#66bb6a',  // green
    fontWeight: 500,
  };

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeading}>
        <span className={styles.sectionIcon} aria-hidden="true">💡</span>
        <h2 className={styles.sectionTitle}>Submit a new idea</h2>
      </div>
      <form className={styles.form} onSubmit={handleSubmit}>
        <fieldset className={styles.fieldset} disabled={isBusy}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="idea-title">
              Project Title
            </label>
            <input
              id="idea-title"
              className={styles.input}
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onFocus={requestAuthIfNeeded}
              placeholder="Enter your project idea"
              required
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="idea-description">
              Description
            </label>
            <textarea
              id="idea-description"
              className={styles.textarea}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onFocus={requestAuthIfNeeded}
              placeholder="Describe what your project does, who it helps, what problem it solves, and what features or technologies it uses. The more detail you provide, the more accurate the similarity detection will be."
              required
              rows={5}
            />
            <div className={styles.charRow}>
              <span style={charCountStyle}>
                {description.length} / {MIN_DESC_LENGTH} characters minimum
              </span>
              {description.length > 0 && descTooShort && (
                <span className={styles.warningText}>
                  Please write at least {MIN_DESC_LENGTH} characters for accurate similarity detection.
                </span>
              )}
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Category</label>
            <div className={styles.pillList}>
              {categoryPills.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`${styles.pill} ${category === option ? styles.activePill : ''}`}
                  onClick={() => setCategory(option)}
                  disabled={isBusy}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        </fieldset>

        <div className={styles.actions}>
          <button
            className={`${styles.button} ${styles.primary}`}
            type="submit"
            disabled={isBusy || descTooShort || !title.trim()}
            onClick={requestAuthIfNeeded}
            title={descTooShort ? 'Please write a more detailed description first' : ''}
          >
            {isSaving ? (
              <span className={styles.buttonContent}>
                <LoadingSpinner size="sm" />
                Saving…
              </span>
            ) : (
              'Create Idea'
            )}
          </button>
          <button
            className={`${styles.button} ${styles.secondary}`}
            type="button"
            onClick={() => {
              requestAuthIfNeeded();
              handleCheckSimilar();
            }}
            disabled={isBusy || !title.trim() || descTooShort}
            title={descTooShort ? 'Please write a more detailed description first' : ''}
          >
            {isCheckingSimilar ? (
              <span className={styles.buttonContent}>
                <LoadingSpinner size="sm" />
                Analyzing…
              </span>
            ) : (
              'Check Similar'
            )}
          </button>
        </div>

        <p className={styles.helpText}>
          Use "Check Similar" to see how closely your idea matches other stored ideas.
        </p>
      </form>
    </section>
  );
}

export default IdeaSubmission;