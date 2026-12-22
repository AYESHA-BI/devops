
import { useState } from 'react'

import {
  signUp,
  confirmSignUp,
  signIn,
  signOut,
  resetPassword,
  confirmResetPassword
} from 'aws-amplify/auth'

import CandidateProfile from './CandidateProfile.jsx'
import './App.css'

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
  const [signedIn, setSignedIn] = useState(false)

  const [activePage, setActivePage] = useState('dashboard')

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
          username: email,
          confirmationCode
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
      }

      else if (step === 'reset') {
        await confirmResetPassword({
          username: email,
          confirmationCode,
          newPassword: password
        })

        setStep('form')
        setMode('login')
        setPassword('')
        setConfirmPassword('')
        setConfirmationCode('')
        setMessage('Password reset successfully! Please log in.')
      }

      else if (mode === 'register') {
        const result = await signUp({
          username: email,
          password,
          options: {
            userAttributes: {
              email,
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
      }

      else {
        const result = await signIn({
          username: email,
          password
        })

        if (result.isSignedIn) {
          setSignedIn(true)
          setActivePage('dashboard')
          setMessage('')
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

    setLoading(true)

    try {
      const result = await resetPassword({
        username: email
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
    try {
      await signOut()

      setSignedIn(false)
      setActivePage('dashboard')
      setMode('login')
      setStep('form')
      setPassword('')
      setMessage('You have logged out successfully.')

    } catch (error) {
      setMessage(error.message || 'Logout failed.')
    }
  }

  // CANDIDATE PROFILE PAGE
  if (signedIn && activePage === 'profile') {
    return (
      <CandidateProfile
        email={email}
        onBack={() => setActivePage('dashboard')}
      />
    )
  }

  // CANDIDATE DASHBOARD
  if (signedIn) {
    return (
      <main className="page">

        <nav className="navbar">
          <div className="brand">
            ROLE<span>VIA</span>
          </div>

          <span className="nav-text">
            Your career journey starts here
          </span>

          <button
            className="submit-btn"
            type="button"
            onClick={handleLogout}
          >
            Logout
          </button>
        </nav>

        <section className="dashboard">

          <div className="dashboard-heading">
            <span className="candidate-label">
              CANDIDATE / JOB SEEKER
            </span>

            <h1>Welcome to Rolevia!</h1>

            <p>
              Discover opportunities. Prepare. Apply. Track your progress.
            </p>

            <p>Signed in as: {email}</p>
          </div>

          <div className="dashboard-grid">

            <div className="dashboard-card">
              <h3>Find Jobs</h3>
              <p>Discover relevant job opportunities.</p>
              <button type="button">
                Explore Jobs
              </button>
            </div>

            <div className="dashboard-card">
              <h3>My Applications</h3>
              <p>Manage and track your job applications.</p>
              <button type="button">
                View Applications
              </button>
            </div>

            <div className="dashboard-card">
              <h3>Interview Tracking</h3>
              <p>Track interview schedules and progress.</p>
              <button type="button">
                View Interviews
              </button>
            </div>

            <div className="dashboard-card">
              <h3>My Profile</h3>
              <p>Manage your personal and professional details.</p>
              <button
                type="button"
                onClick={() => setActivePage('profile')}
              >
                View Profile
              </button>
            </div>

            <div className="dashboard-card">
              <h3>Career Support</h3>
              <p>Get guidance during your job search.</p>
              <button type="button">
                Get Support
              </button>
            </div>

            <div className="dashboard-card">
              <h3>Career Outcomes</h3>
              <p>Record offers and career outcomes.</p>
              <button type="button">
                View Outcomes
              </button>
            </div>

          </div>
        </section>
      </main>
    )
  }

  // LOGIN AND REGISTRATION PAGE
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

          <span className="eyebrow">
            SMART CAREER PLATFORM
          </span>

          <h1>
            Discover opportunities.<br />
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

export default App

