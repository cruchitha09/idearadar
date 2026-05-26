import styles from './LoadingSpinner.module.css';

function LoadingSpinner({ size = 'sm' }) {
  return (
    <span
      className={`${styles.spinner} ${styles[size] || ''}`}
      aria-label="Loading"
      role="status"
    />
  );
}

export default LoadingSpinner;
