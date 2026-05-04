import React, { useState, useEffect, useContext, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSignOutAlt, faTimes, faCheckCircle } from '@fortawesome/free-solid-svg-icons';
import { AuthContext } from '../../context/AuthContext';
import './Logout.css';

const Logout = () => {
  const { logout, currentUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const [status, setStatus] = useState('confirming'); // confirming | logging_out | done
  const [progress, setProgress] = useState(0);
  const [countdown, setCountdown] = useState(3);
  const timerRef = useRef(null);
  const progressRef = useRef(null);

  // If user is not logged in, redirect to login immediately
  useEffect(() => {
    if (!currentUser) {
      navigate('/login', { replace: true });
    }
  }, [currentUser, navigate]);

  const startLogout = () => {
    setStatus('logging_out');
    setProgress(0);

    // Animate progress bar
    const totalTime = 1500; // 1.5 seconds for logout animation
    const interval = 30;
    let currentProgress = 0;

    progressRef.current = setInterval(() => {
      currentProgress += (interval / totalTime) * 100;
      if (currentProgress >= 100) {
        currentProgress = 100;
        clearInterval(progressRef.current);

        // Actually perform logout
        logout();
        setStatus('done');
        setProgress(100);

        // Start countdown for auto-redirect
        let remaining = 3;
        setCountdown(remaining);

        timerRef.current = setInterval(() => {
          remaining -= 1;
          setCountdown(remaining);
          if (remaining <= 0) {
            clearInterval(timerRef.current);
            window.location.href = '/login';
          }
        }, 1000);
      }
      setProgress(currentProgress);
    }, interval);
  };

  const handleCancel = () => {
    // Clear any timers
    if (timerRef.current) clearInterval(timerRef.current);
    if (progressRef.current) clearInterval(progressRef.current);

    // Navigate back based on role
    if (currentUser?.role === 'admin') {
      navigate('/admin/dashboard');
    } else if (currentUser?.role === 'company') {
      navigate('/company/dashboard');
    } else if (currentUser?.role === 'driver') {
      navigate('/driver/dashboard');
    } else {
      navigate('/');
    }
  };

  const handleLoginRedirect = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    window.location.href = '/login';
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (progressRef.current) clearInterval(progressRef.current);
    };
  }, []);

  if (!currentUser) {
    return null; // Will redirect via useEffect
  }

  return (
    <div className="logout-container">
      <div className="logout-wrapper">
        <div className="cyber-card logout-card cyberpunk-glow tilt-card">
          <div className="cyber-panel p-5 cyberpunk-logout-panel">
            {/* Icon */}
            <div className="logout-icon">
              <FontAwesomeIcon icon={status === 'done' ? faCheckCircle : faSignOutAlt} />
            </div>

            {/* Heading */}
            <h2 className="logout-heading cyberpunk-title">
              {status === 'confirming' && 'Ready to Leave?'}
              {status === 'logging_out' && 'Logging Out...'}
              {status === 'done' && 'Logged Out Successfully'}
            </h2>

            {/* Subheading */}
            <p className="logout-subheading">
              {status === 'confirming' && 'You are about to sign out of your TransportFlow account.'}
              {status === 'logging_out' && 'Please wait while we securely sign you out...'}
              {status === 'done' && `Redirecting to login in ${countdown} seconds...`}
            </p>

            {/* Progress bar for logging out */}
            {status === 'logging_out' && (
              <div className="logout-progress">
                <div
                  className="logout-progress-bar"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}

            {/* Progress bar for redirect countdown */}
            {status === 'done' && (
              <div className="logout-progress">
                <div
                  className="logout-progress-bar"
                  style={{ width: `${((3 - countdown) / 3) * 100}%` }}
                />
              </div>
            )}

            {/* Buttons */}
            <div className="logout-buttons">
              {status === 'confirming' && (
                <>
                  <Button
                    variant="danger"
                    className="logout-btn-primary"
                    onClick={startLogout}
                  >
                    <FontAwesomeIcon icon={faSignOutAlt} className="me-2" />
                    Yes, Sign Me Out
                  </Button>
                  <Button
                    variant="outline-primary"
                    className="logout-btn-secondary"
                    onClick={handleCancel}
                  >
                    <FontAwesomeIcon icon={faTimes} className="me-2" />
                    Cancel, Stay Logged In
                  </Button>
                </>
              )}

              {status === 'logging_out' && (
                <div className="text-center">
                  <div className="logout-spinner" role="status">
                    <span className="visually-hidden">Logging out...</span>
                  </div>
                </div>
              )}

              {status === 'done' && (
                <Button
                  variant="primary"
                  className="logout-btn-secondary"
                  onClick={handleLoginRedirect}
                >
                  <FontAwesomeIcon icon={faSignOutAlt} className="me-2" />
                  Go to Login Now
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Logout;
