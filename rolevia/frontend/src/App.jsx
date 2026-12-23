
import { useState, useEffect } from 'react'

import {
  signUp,
  confirmSignUp,
  signIn,
  signOut,
  resetPassword,
  confirmResetPassword,
  getCurrentUser,
  fetchAuthSession
} from 'aws-amplify/auth'

import CandidateProfile from './CandidateProfile.jsx'
import './App.css'

const navigation = [
  { id: 'dashboard', icon: '⌂', label: 'Overview' },
  { id: 'jobs', icon: '⌕', label: 'Find Jobs' },
  { id: 'applications', icon: '▤', label: 'My Applications' },
  { id: 'interviews', icon: '▦', label: 'Interviews' },
  { id: 'profile', icon: '◎', label: 'My Profile' },
  { id: 'support', icon: '🎧', label: 'Career Support' },
  { id: 'settings', icon: '⚙', label: 'Settings' }
]

function App() {
  const [mode, setMode] = useState('register')
  const [step, setStep] = useState('form')

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [confirmationCode, setConfirmationCode] = useState('')

  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [authChecking, setAuthChecking] = useState(true)
  const [signedIn, setSignedIn] = useState(false)
  const [activePage, setActivePage] = useState('dashboard')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Check existing AWS Cognito session.
  useEffect(() => {
    let active = true

    async function checkExistingSession() {
      try {
        const session = await fetchAuthSession()

        if (!session.tokens?.accessToken) {
          if (active) setSignedIn(false)
          return
        }

        const user = await getCurrentUser()

        if (active) {
          setEmail(
            user.signInDetails?.loginId || user.username || ''
          )
          setSignedIn(true)
          setActivePage('dashboard')
        }
      } catch {
        if (active) {
          setSignedIn(false)
        }
      } finally {
        if (active) {
          setAuthChecking(false)
        }
      }
    }

    checkExistingSession()

    return () => {
      active = false
    }
  }, [])

  function validatePassword(value) {
    return (
      value.length >= 8 &&
      /[A-Z]/.test(value) &&
      /[a-z]/.test(value) &&
      /[0-9]/.test(value) &&
      /[^A-Za-z0-9]/.test(value)
    )
  }

  function changeMode(newMode) {
    setMode(newMode)
    setStep('form')
    setMessage('')
    setPassword('')
    setConfirmPassword('')
    setConfirmationCode('')
  }

  function navigateTo(page) {
    setActivePage(page)
    setMobileMenuOpen(false)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')

    if (loading) return

    if (!email.trim()) {
      setMessage('Please enter your email address.')
      return
    }

    if (step === 'form' && mode === 'register') {
      if (!name.trim()) {
        setMessage('Please enter your full name.')
        return
      }

      if (!validatePassword(password)) {
        setMessage(
          'Password must contain at least 8 characters, uppercase, lowercase, number and symbol.'
        )
        return
      }

      if (password !== confirmPassword) {
        setMessage('Passwords do not match.')
        return
      }
    }

    if (step === 'form' && mode === 'login' && !password) {
      setMessage('Please enter your password.')
      return
    }

    if (step === 'reset') {
      if (!confirmationCode.trim()) {
        setMessage('Enter your reset code.')
        return
      }

      if (!validatePassword(password)) {
        setMessage('Please enter a valid new password.')
        return
      }

      if (password !== confirmPassword) {
        setMessage('Passwords do not match.')
        return
      }
    }

    if (step === 'verify' && !confirmationCode.trim()) {
      setMessage('Enter your verification code.')
      return
    }

    setLoading(true)

    try {
      if (step === 'verify') {
        const result = await confirmSignUp({
          username: email.trim(),
          confirmationCode: confirmationCode.trim()
        })

        if (result.isSignUpComplete) {
          setStep('form')
          setMode('login')
          setPassword('')
          setConfirmPassword('')
          setConfirmationCode('')
          setMessage('Email verified successfully! Please log in.')
        } else {
          setMessage('Additional verification is required.')
        }
      } else if (step === 'reset') {
        await confirmResetPassword({
          username: email.trim(),
          confirmationCode: confirmationCode.trim(),
          newPassword: password
        })

        setStep('form')
        setMode('login')
        setPassword('')
        setConfirmPassword('')
        setConfirmationCode('')
        setMessage('Password reset successfully! Please log in.')
      } else if (mode === 'register') {
        const result = await signUp({
          username: email.trim(),
          password,
          options: {
            userAttributes: {
              email: email.trim(),
              name: name.trim()
            }
          }
        })

        if (result.nextStep.signUpStep === 'CONFIRM_SIGN_UP') {
          setStep('verify')
          setConfirmationCode('')
          setMessage('Verification code sent to your email.')
        } else {
          setMessage(
            'Registration step: ' + result.nextStep.signUpStep
          )
        }
      } else {
        const result = await signIn({
          username: email.trim(),
          password
        })

        if (result.isSignedIn) {
          const user = await getCurrentUser()

          setSignedIn(true)
          setActivePage('dashboard')
          setName(user.signInDetails?.loginId || email)
          setMessage('')
          setPassword('')
        } else {
          setMessage(
            'Additional sign-in step required: ' +
            result.nextStep.signInStep
          )
        }
      }
    } catch (error) {
      setMessage(error.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  async function handleForgotPassword() {
    setMessage('')

    if (!email.trim()) {
      setMessage('Enter your registered email address first.')
      return
    }

    if (loading) return

    setLoading(true)

    try {
      const result = await resetPassword({
        username: email.trim()
      })

      if (
        result.nextStep.resetPasswordStep ===
        'CONFIRM_RESET_PASSWORD_WITH_CODE'
      ) {
        setStep('reset')
        setConfirmationCode('')
        setPassword('')
        setConfirmPassword('')
        setMessage('Password reset code sent to your email.')
      } else {
        setMessage(
          'Next reset step: ' +
          result.nextStep.resetPasswordStep
        )
      }
    } catch (error) {
      setMessage(error.message || 'Unable to reset password.')
    } finally {
      setLoading(false)
    }
  }

  async function handleLogout() {
    if (loading) return

    setLoading(true)

    try {
      await signOut()

      setSignedIn(false)
      setActivePage('dashboard')
      setMode('login')
      setStep('form')
      setPassword('')
      setConfirmPassword('')
      setMessage('You have logged out successfully.')
    } catch (error) {
      setMessage(error.message || 'Logout failed.')
    } finally {
      setLoading(false)
    }
  }

  function renderDashboardContent() {
    if (activePage === 'dashboard') {
      return (
        <>
          <div className="dashboard-welcome">
            <span className="dashboard-eyebrow">
              YOUR CAREER JOURNEY
            </span>

            <h1>Hey, future achiever!</h1>

            <p>
              Your next opportunity starts here. Discover, prepare,
              apply and move forward with confidence.
            </p>

            <button
              className="welcome-action"
              onClick={() => navigateTo('jobs')}
            >
              Explore opportunities <span>→</span>
            </button>
          </div>

          <div className="section-heading">
            <div>
              <h2>Your Career Overview</h2>
              <p>Everything you need for your job search.</p>
            </div>
          </div>

          <div className="dashboard-grid">
            <DashboardCard
              icon="⌕"
              title="Find Jobs"
              description="Discover relevant job opportunities."
              action="Explore Jobs"
              onClick={() => navigateTo('jobs')}
            />

            <DashboardCard
              icon="▤"
              title="My Applications"
              description="Manage and track your applications."
              action="View Applications"
              onClick={() => navigateTo('applications')}
            />

            <DashboardCard
              icon="▦"
              title="Interviews"
              description="Keep track of interview schedules."
              action="View Interviews"
              onClick={() => navigateTo('interviews')}
            />

            <DashboardCard
              icon="◎"
              title="My Profile"
              description="Manage your personal and professional details."
              action="View Profile"
              onClick={() => navigateTo('profile')}
            />

            <DashboardCard
              icon="🎧"
              title="Career Support"
              description="Get guidance during your job search."
              action="Get Support"
              onClick={() => navigateTo('support')}
            />

            <DashboardCard
              icon="↗"
              title="Career Outcomes"
              description="Keep track of offers and career progress."
              action="View Outcomes"
              onClick={() => navigateTo('outcomes')}
            />
          </div>
        </>
      )
    }

    const pageDetails = {
      jobs: {
        eyebrow: 'OPPORTUNITY DISCOVERY',
        title: 'Find Jobs',
        description: 'Explore opportunities that match your career goals.',
        detail: 'The job discovery module will be connected here next. Job listings and application links are not yet connected.'
      },

      applications: {
        eyebrow: 'YOUR JOB SEARCH',
        title: 'My Applications',
        description: 'Keep your job application journey organised.',
        detail: 'Your application tracking module will appear here. No application records have been created yet.'
      },

      interviews: {
        eyebrow: 'INTERVIEW PLANNER',
        title: 'Interview Tracking',
        description: 'Manage your interview schedules and updates.',
        detail: 'Your interview calendar and interview status tracking will be added here.'
      },

      support: {
        eyebrow: 'WE ARE HERE TO HELP',
        title: 'Career Support',
        description: 'Get help as you move forward in your career.',
        detail: 'The Rolevia Support Team module will be connected here.'
      },

      settings: {
        eyebrow: 'ACCOUNT PREFERENCES',
        title: 'Settings',
        description: 'Manage your account preferences.',
        detail: 'Account settings and notification preferences will be added here.'
      },

      outcomes: {
        eyebrow: 'CAREER PROGRESS',
        title: 'Career Outcomes',
        description: 'Keep track of offers and career milestones.',
        detail: 'You will be able to record offers and distinguish candidate-reported outcomes from verified placements here.'
      }
    }

    const details = pageDetails[activePage]

    if (!details) return null

    return (
      <div className="module-page">
        <span className="dashboard-eyebrow">
          {details.eyebrow}
        </span>

        <h1>{details.title}</h1>

        <p className="module-description">
          {details.description}
        </p>

        <div className="module-placeholder">
          <div className="placeholder-icon">✦</div>

          <h2>{details.title} module</h2>

          <p>{details.detail}</p>

          <button
            className="module-back-button"
            onClick={() => navigateTo('dashboard')}
          >
            ← Back to Overview
          </button>
        </div>
      </div>
    )
  }

  // Wait until Cognito session check is complete.
  if (authChecking) {
    return (
      <main className="page">
        <div className="auth-card">
          <h2>Welcome to Rolevia</h2>
          <p className="subtitle">
            Checking your secure account session...
          </p>
        </div>
      </main>
    )
  }

  // Keep Candidate Profile independent.
  if (signedIn && activePage === 'profile') {
    return (
      <CandidateProfile
        email={email}
        onBack={() => navigateTo('dashboard')}
      />
    )
  }

  // Candidate Dashboard - original design preserved.
  if (signedIn) {
    const currentPage = navigation.find(
      item => item.id === activePage
    )

    return (
      <main className="dashboard-shell">
        <header className="dashboard-header">
          <button
            className="mobile-menu-button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation"
          >
            ☰
          </button>

          <div className="dashboard-brand">
            <div className="brand-monogram">AB</div>
            <span>ROLEVIA</span>
          </div>

          <div className="header-right">
            <span className="header-tagline">
              Your career journey starts here
            </span>

            <div className="header-divider" />

            <div className="header-avatar">
              {(name || email || 'A').charAt(0).toUpperCase()}
            </div>

            <button
              className="logout-button"
              onClick={handleLogout}
              disabled={loading}
            >
              {loading ? 'Please wait...' : 'Logout'}
            </button>
          </div>
        </header>

        <div className="dashboard-body">
          <aside
            className={`dashboard-sidebar ${
              mobileMenuOpen ? 'sidebar-open' : ''
            }`}
          >
            <div className="sidebar-account">
              <div className="sidebar-avatar">
                {(name || email || 'A').charAt(0).toUpperCase()}
              </div>

              <div className="sidebar-account-info">
                <strong>Candidate</strong>
                <span>Job Seeker</span>
              </div>
            </div>

            <div className="sidebar-label">WORKSPACE</div>

            <nav className="sidebar-navigation">
              {navigation.map(item => (
                <button
                  key={item.id}
                  className={`sidebar-link ${
                    activePage === item.id ? 'active' : ''
                  }`}
                  onClick={() => navigateTo(item.id)}
                >
                  <span className="sidebar-icon">
                    {item.icon}
                  </span>

                  <span>{item.label}</span>

                  {activePage === item.id && (
                    <span className="active-indicator" />
                  )}
                </button>
              ))}
            </nav>

            <div className="sidebar-help">
              <span className="help-icon">🎧</span>

              <strong>Need assistance?</strong>

              <p>Our support team is here to help.</p>

              <button onClick={() => navigateTo('support')}>
                Contact Support →
              </button>
            </div>

            <div className="sidebar-email" title={email}>
              Signed in as
              <strong>{email}</strong>
            </div>
          </aside>

          <section className="dashboard-main">
            <div className="dashboard-breadcrumb">
              <span>Workspace</span>
              <span>/</span>
              <strong>
                {currentPage?.label || 'Career Outcomes'}
              </strong>
            </div>

            {renderDashboardContent()}
          </section>
        </div>
      </main>
    )
  }

  // Login and Registration - original design preserved.
  return (
    <main className="page">
      <nav className="navbar">
        <div className="brand">
          ROLE<span>VIA</span>
        </div>

        <span className="nav-text">
          Your career journey starts here
        </span>
      </nav>

      <section className="auth-layout">
        <div className="welcome-panel">
          <span className="eyebrow">SMART CAREER PLATFORM</span>

          <h1>
            Discover opportunities.
            <br />
            Build your future.
          </h1>

          <p>
            Manage your job search, customize your resume,
            track applications and prepare for interviews
            in one place.
          </p>

          <div className="feature">
            <span>01</span>
            <div>
              <strong>Discover</strong>
              <p>Explore relevant job opportunities.</p>
            </div>
          </div>

          <div className="feature">
            <span>02</span>
            <div>
              <strong>Apply</strong>
              <p>Prepare and manage your applications.</p>
            </div>
          </div>

          <div className="feature">
            <span>03</span>
            <div>
              <strong>Track</strong>
              <p>Follow interviews and career outcomes.</p>
            </div>
          </div>
        </div>

        <div className="auth-card">
          <div className="candidate-label">
            CANDIDATE / JOB SEEKER
          </div>

          <h2>
            {step === 'verify'
              ? 'Verify your email'
              : step === 'reset'
                ? 'Reset your password'
                : mode === 'register'
                  ? 'Create your account'
                  : 'Welcome back'}
          </h2>

          <p className="subtitle">
            {step === 'verify'
              ? 'Enter the verification code sent to your email.'
              : step === 'reset'
                ? 'Enter your reset code and create a new password.'
                : mode === 'register'
                  ? 'Register to start your career journey.'
                  : 'Login to continue to your Rolevia account.'}
          </p>

          {step === 'form' && (
            <div className="tabs">
              <button
                className={mode === 'register' ? 'active' : ''}
                type="button"
                onClick={() => changeMode('register')}
              >
                Register
              </button>

              <button
                className={mode === 'login' ? 'active' : ''}
                type="button"
                onClick={() => changeMode('login')}
              >
                Login
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {step === 'form' && mode === 'register' && (
              <label>
                Full name
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  autoComplete="name"
                  required
                />
              </label>
            )}

            <label>
              Email address
              <input
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="email"
                disabled={step !== 'form'}
                required
              />
            </label>

            {step === 'verify' && (
              <label>
                Email verification code
                <input
                  type="text"
                  placeholder="Enter verification code"
                  value={confirmationCode}
                  onChange={e => setConfirmationCode(e.target.value)}
                  required
                />
              </label>
            )}

            {step === 'reset' && (
              <>
                <label>
                  Password reset code
                  <input
                    type="text"
                    placeholder="Enter reset code"
                    value={confirmationCode}
                    onChange={e => setConfirmationCode(e.target.value)}
                    required
                  />
                </label>

                <label>
                  New password
                  <input
                    type="password"
                    placeholder="Enter new password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                  />
                </label>

                <label>
                  Confirm new password
                  <input
                    type="password"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                  />
                </label>
              </>
            )}

            {step === 'form' && (
              <>
                <label>
                  Password
                  <input
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    autoComplete={
                      mode === 'register'
                        ? 'new-password'
                        : 'current-password'
                    }
                    required
                  />
                </label>

                {mode === 'register' && (
                  <label>
                    Confirm password
                    <input
                      type="password"
                      placeholder="Re-enter your password"
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      autoComplete="new-password"
                      required
                    />
                  </label>
                )}
              </>
            )}

            {message && (
              <div className="message" role="status">
                {message}
              </div>
            )}

            <button
              className="submit-btn"
              type="submit"
              disabled={loading}
            >
              {loading
                ? 'Please wait...'
                : step === 'verify'
                  ? 'Verify Email'
                  : step === 'reset'
                    ? 'Update Password'
                    : mode === 'register'
                      ? 'Create Candidate Account'
                      : 'Login to Rolevia'}
            </button>
          </form>

          {step === 'form' && mode === 'login' && (
            <button
              type="button"
              className="forgot-btn"
              disabled={loading}
              onClick={handleForgotPassword}
            >
              Forgot Password?
            </button>
          )}

          {step !== 'form' && (
            <button
              type="button"
              className="auth-back-button"
              onClick={() => {
                setStep('form')
                setMessage('')
                setPassword('')
                setConfirmPassword('')
                setConfirmationCode('')
              }}
            >
              Back to Login / Register
            </button>
          )}

          <div className="security">
            <span>🔐</span>
            <div>
              <strong>Secure account access</strong>
              <p>Authentication powered by AWS Cognito.</p>
            </div>
          </div>

          <p className="terms">
            By continuing, you agree to Rolevia's
            Terms and Privacy Policy.
          </p>
        </div>
      </section>
    </main>
  )
}

function DashboardCard({ icon, title, description, action, onClick }) {
  return (
    <article className="dashboard-card">
      <div className="dashboard-card-icon">{icon}</div>

      <h3>{title}</h3>

      <p>{description}</p>

      <button type="button" onClick={onClick}>
        {action} <span>→</span>
      </button>
    </article>
  )
}

export default App

