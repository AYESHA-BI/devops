import { useState } from 'react'
import './App.css'

function App() {
  const [mode, setMode] = useState('register')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    setMessage('')

    if (mode === 'register' && !name.trim()) {
      setMessage('Please enter your full name.')
      return
    }

    if (password.length < 8) {
      setMessage('Password must contain at least 8 characters.')
      return
    }

    if (mode === 'register' && password !== confirmPassword) {
      setMessage('Passwords do not match.')
      return
    }

    setMessage(
      'Interface validation successful. AWS Cognito connection is the next step.'
    )
  }

  return (
    <main className="page">
      <nav className="navbar">
        <div className="brand">ROLE<span>VIA</span></div>
        <span className="nav-text">Your career journey starts here</span>
      </nav>

      <section className="auth-layout">
        <div className="welcome-panel">
          <span className="eyebrow">SMART CAREER PLATFORM</span>
          <h1>Discover opportunities.<br />Build your future.</h1>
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
          <div className="candidate-label">CANDIDATE / JOB SEEKER</div>

          <h2>{mode === 'register' ? 'Create your account' : 'Welcome back'}</h2>
          <p className="subtitle">
            {mode === 'register'
              ? 'Register to start your career journey.'
              : 'Login to continue to your Rolevia account.'}
          </p>

          <div className="tabs">
            <button
              className={mode === 'register' ? 'active' : ''}
              onClick={() => { setMode('register'); setMessage('') }}
              type="button"
            >
              Register
            </button>
            <button
              className={mode === 'login' ? 'active' : ''}
              onClick={() => { setMode('login'); setMessage('') }}
              type="button"
            >
              Login
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <label>
                Full name
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  autoComplete="name"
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
                required
              />
            </label>

            <label>
              Password
              <input
                type="password"
                placeholder="Minimum 8 characters"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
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

            {message && <div className="message">{message}</div>}

            <button className="submit-btn" type="submit">
              {mode === 'register' ? 'Create Candidate Account' : 'Login to Rolevia'}
            </button>
          </form>

          <div className="security">
            <span>🔐</span>
            <div>
              <strong>Secure account access</strong>
              <p>Passkey authentication will be added during AWS integration.</p>
            </div>
          </div>

          <p className="terms">
            By continuing, you agree to Rolevia's Terms and Privacy Policy.
          </p>
        </div>
      </section>

      <footer>© 2026 Rolevia · Smart Career & Placement Platform</footer>
    </main>
  )
}

export default App

