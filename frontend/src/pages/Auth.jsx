import { useEffect, useState } from 'react';
import api from '../services/api';
import styles from './Auth.module.css';

function Auth({ visible, initialMode = 'register', onClose, onLoginSuccess }) {
  const [mode, setMode] = useState(initialMode);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  useEffect(() => {
    if (visible) {
      setMode(initialMode);
      setErrorMessage('');
      setInfoMessage('');
    }
  }, [visible, initialMode]);

  if (!visible) {
    return null;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setErrorMessage('');
    setInfoMessage('');

    try {
      const endpoint = mode === 'login' ? '/users/login' : '/users/register';
      const response = await api.post(endpoint, { username, password });

      if (mode === 'login') {
        onLoginSuccess(response.data);
      } else {
        setMode('login');
        setInfoMessage('Registration successful. Please login to continue.');
      }
    } catch (error) {
      setErrorMessage(error.response?.data?.error || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.card}>
        <div className={styles.tabList} role="tablist">
          <button
            className={`${styles.tabButton} ${mode === 'login' ? styles.active : ''}`}
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMessage('');
              setInfoMessage('');
            }}
          >
            Login
          </button>
          <button
            className={`${styles.tabButton} ${mode === 'register' ? styles.active : ''}`}
            type="button"
            onClick={() => {
              setMode('register');
              setErrorMessage('');
              setInfoMessage('');
            }}
          >
            Register
          </button>
        </div>

        <button className={styles.closeButton} type="button" onClick={onClose}>
          ×
        </button>

        <h1>{mode === 'login' ? 'Student Login' : 'Student Register'}</h1>
        <p>
          {mode === 'login'
            ? 'Sign in to save ideas and check similarity against other student submissions.'
            : 'Create a student account to start using IdeaRadar.'}
        </p>

        <form className={styles.form} onSubmit={handleSubmit}>
          <label className={styles.label} htmlFor="auth-username">
            Username
          </label>
          <input
            id="auth-username"
            className={styles.input}
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          <label className={styles.label} htmlFor="auth-password">
            Password
          </label>
          <input
            id="auth-password"
            className={styles.input}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {infoMessage && <div className={styles.info}>{infoMessage}</div>}
          {errorMessage && <div className={styles.error}>{errorMessage}</div>}

          <button className={styles.button} type="submit" disabled={loading}>
            {mode === 'login' ? 'Login' : 'Register'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Auth;
