import React, { useState } from 'react'
import './CandidateProfile.css'

function CandidateProfile({ email, onBack }) {
  const storageKey = `rolevia_profile_${email}`

  const [profile, setProfile] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey)) || {}
    } catch {
      return {}
    }
  })

  const [message, setMessage] = useState('')
  const [showSuccess, setShowSuccess] = useState(false)
  const [successTitle, setSuccessTitle] = useState('')
  const [lastSignedAt, setLastSignedAt] = useState('')
  const [isCardFlipped, setIsCardFlipped] = useState(false)

  const update = (name, value) => {
    setProfile(prev => ({ ...prev, [name]: value }))
    setMessage('')
  }

  const handlePhotoUpload = event => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setMessage('Please select a valid image.')
      event.target.value = ''
      return
    }

    if (file.size > 1024 * 1024) {
      setMessage('Please select an image smaller than 1 MB.')
      event.target.value = ''
      return
    }

    const reader = new FileReader()

    reader.onload = () => update('profilePhoto', reader.result)
    reader.onerror = () =>
      setMessage('Unable to load this photo. Please try another.')

    reader.readAsDataURL(file)
    event.target.value = ''
  }

  const handleResumeUpload = event => {
    const file = event.target.files?.[0]
    if (!file) return

    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ]

    if (!allowedTypes.includes(file.type)) {
      setMessage('Please upload a PDF or Word document.')
      event.target.value = ''
      return
    }

    // Keep the file small because this version stores it in browser storage.
    if (file.size > 700 * 1024) {
      setMessage('Please upload a resume smaller than 700 KB.')
      event.target.value = ''
      return
    }

    const reader = new FileReader()

    reader.onload = () => {
      setProfile(prev => ({
        ...prev,
        resumeData: reader.result,
        resumeName: file.name
      }))
      setMessage('')
    }

    reader.onerror = () =>
      setMessage('Unable to read the resume. Please try again.')

    reader.readAsDataURL(file)
    event.target.value = ''
  }

  const education = profile.education || [
    {
      qualification: '',
      stream: '',
      specialization: '',
      institution: '',
      year: ''
    }
  ]

  const updateEducation = (index, name, value) => {
    const updated = [...education]
    updated[index] = { ...updated[index], [name]: value }
    update('education', updated)
  }

  const addEducation = () => {
    update('education', [
      ...education,
      {
        qualification: '',
        stream: '',
        specialization: '',
        institution: '',
        year: ''
      }
    ])
  }

  const removeEducation = index => {
    update(
      'education',
      education.filter((_, i) => i !== index)
    )
  }

  const handleSave = event => {
    event.preventDefault()

    if (!profile.fullName?.trim()) {
      setMessage('Please enter your full name.')
      return
    }

    if (!profile.candidateType) {
      setMessage('Please select your candidate type.')
      return
    }

    try {
      const existingProfile = localStorage.getItem(storageKey)
      const isUpdate = Boolean(existingProfile)
      const signedDate = new Date()

      const updatedProfile = {
        ...profile,
        lastSignedAt: signedDate.toISOString()
      }

      localStorage.setItem(
        storageKey,
        JSON.stringify(updatedProfile)
      )

      setProfile(updatedProfile)

      setLastSignedAt(
        signedDate.toLocaleString('en-IN', {
          day: '2-digit',
          month: 'long',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })
      )

      setSuccessTitle(
        isUpdate
          ? 'Profile Updated Successfully!'
          : 'Profile Saved Successfully!'
      )

      setMessage('')
      setShowSuccess(true)
    } catch {
      setMessage(
        'Unable to save profile. Your photo or resume may be too large. Try a smaller file.'
      )
    }
  }

  const qualifications = [
    'SSLC / 10th',
    'PUC / 12th',
    'Diploma',
    "Bachelor's Degree",
    "Master's Degree",
    'PhD / Doctorate',
    'Other'
  ]

  const streams = [
    'Engineering',
    'Medical / Healthcare',
    'Science',
    'Commerce',
    'Arts / Humanities',
    'Management',
    'Law',
    'Other'
  ]

  const themes = [
    { value: 'sage-mist', label: 'Sage Mist' },
    { value: 'lavender-cloud', label: 'Lavender Cloud' },
    { value: 'peach-cream', label: 'Peach Cream' },
    { value: 'arctic-white', label: 'Arctic White' },
    { value: 'rose-pearl', label: 'Rose Pearl' },
    { value: 'minimal-grey', label: 'Minimal Grey' }
  ]

  const roleSuggestions = [
    'Cloud Engineer',
    'DevOps Engineer',
    'Software Developer',
    'Frontend Developer',
    'Backend Developer',
    'Full Stack Developer',
    'Data Analyst',
    'Data Scientist',
    'AI / ML Engineer',
    'Cybersecurity Engineer',
    'UI / UX Designer',
    'Product Designer',
    'Product Manager',
    'Business Analyst',
    'QA Engineer',
    'Network Engineer',
    'System Administrator',
    'Student / Graduate',
    'Career Switcher'
  ]

  const selectedRole = profile.roleStamp || ''

  const initials = (profile.fullName || 'Candidate')
    .trim()
    .split(/\s+/)
    .map(word => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const highestEducation = [...education]
    .reverse()
    .find(item => item.qualification || item.institution)

  const signedDate = profile.lastSignedAt
    ? new Date(profile.lastSignedAt).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      })
    : 'Not updated yet'

  return (
    <div className="profile-page">

      <div className="profile-header">
        <div>
          <span className="candidate-label">ROLEVIA CANDIDATE</span>
          <h1>My Profile</h1>
          <p>Build your education and career profile.</p>
        </div>

        <button
          type="button"
          className="back-btn"
          onClick={onBack}
        >
          Back
        </button>
      </div>

      {/* CANDIDATE FLIP CARD */}

      <section className="candidate-card-section">

        <div className="candidate-card-heading">
          <span className="candidate-label">
            YOUR PROFESSIONAL IDENTITY
          </span>
          <h2>Candidate Signature Card</h2>
          <p>
            Personalise your card and share your professional identity.
          </p>
        </div>

        <div className="card-customisation">

          <label>
            Card Theme
            <select
              value={profile.cardTheme || 'sage-mist'}
              onChange={e => update('cardTheme', e.target.value)}
            >
              {themes.map(theme => (
                <option key={theme.value} value={theme.value}>
                  {theme.label}
                </option>
              ))}
            </select>
          </label>

          <label>
            Professional Role Stamp
            <input
              list="role-stamp-options"
              value={selectedRole}
              onChange={e => update('roleStamp', e.target.value)}
              placeholder="Type your professional role"
              maxLength={45}
            />
            <datalist id="role-stamp-options">
              {roleSuggestions.map(role => (
                <option key={role} value={role} />
              ))}
            </datalist>
          </label>

          <label className="photo-upload-label">
            Candidate Photo
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
            />
            <span>Choose or Update Photo</span>
          </label>

        </div>

        <p className="card-photo-hint">
          Choose a clear portrait photo. Maximum size: 1 MB.
        </p>

        <div
          className={`candidate-flip-card ${profile.cardTheme || 'sage-mist'} ${isCardFlipped ? 'is-flipped' : ''}`}
          onClick={() => setIsCardFlipped(prev => !prev)}
          role="button"
          tabIndex={0}
          aria-label="Flip candidate signature card"
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              setIsCardFlipped(prev => !prev)
            }
          }}
        >

          <div className="candidate-card-inner">

            {/* FRONT */}

            <div className="candidate-card-face candidate-card-front">

              <div className="card-topline">
                <span>ROLEVIA</span>
                <span>01 / IDENTITY</span>
              </div>

              <div className="card-front-content">

                <div className="candidate-photo">
                  {profile.profilePhoto ? (
                    <img
                      src={profile.profilePhoto}
                      alt="Candidate portrait"
                    />
                  ) : (
                    <span>{initials}</span>
                  )}
                </div>

                <div className="candidate-card-info">
                  <span className="card-small-label">
                    CANDIDATE PROFILE
                  </span>

                  <h2>{profile.fullName || 'Your Name'}</h2>

                  <p className="candidate-role">
                    {selectedRole || 'Add Your Professional Role'}
                  </p>

                  <span className="role-stamp">
                    {selectedRole || 'YOUR ROLE STAMP'}
                  </span>
                </div>

              </div>

              <div className="card-bottomline">
                <span>YOUR CAREER. YOUR IDENTITY.</span>
                <span>CLICK TO FLIP ↗</span>
              </div>

            </div>

            {/* BACK */}

            <div className="candidate-card-face candidate-card-back">

              <div className="card-topline">
                <span>ROLEVIA / SIGNATURE</span>
                <span>02 / DETAILS</span>
              </div>

              <div className="signature-card-content">

                <span className="card-small-label">
                  PROFESSIONAL SIGNATURE
                </span>

                <h2>{profile.fullName || 'Candidate Name'}</h2>

                <div className="signature-card-details">

                  <p>
                    <span>EMAIL</span>
                    {email || 'Not provided'}
                  </p>

                  <p>
                    <span>LOCATION</span>
                    {profile.location || 'Not provided'}
                  </p>

                  <p>
                    <span>EDUCATION</span>
                    {highestEducation?.qualification || 'Not provided'}
                  </p>

                  <p>
                    <span>PASSING YEAR</span>
                    {highestEducation?.year || 'Not provided'}
                  </p>

                  <p>
                    <span>PROFESSIONAL ROLE</span>
                    {selectedRole || 'Not added'}
                  </p>

                  <p>
                    <span>SKILLS</span>
                    {profile.skills || 'Not added yet'}
                  </p>

                </div>

                <div className="card-signature">
                  <span>Candidate Signature</span>
                  <strong>{profile.fullName || 'Your Signature'}</strong>
                </div>

              </div>

              <div className="card-bottomline">
                <span>LAST UPDATED: {signedDate}</span>
                <span>CLICK TO FLIP ↗</span>
              </div>

            </div>

          </div>
        </div>

        <p className="flip-card-hint">
          Click the card to view the other side.
        </p>

      </section>

      {/* EXISTING PROFILE FORM */}

      <form className="profile-form" onSubmit={handleSave}>

        <div className="profile-section">
          <h2>Personal Information</h2>

          <div className="profile-grid">

            <label>
              Full Name *
              <input
                value={profile.fullName || ''}
                onChange={e => update('fullName', e.target.value)}
                placeholder="Enter full name"
                required
              />
            </label>

            <label>
              Email Address
              <input
                type="email"
                value={email || ''}
                disabled
              />
            </label>

            <label>
              Mobile Number
              <input
                type="tel"
                value={profile.mobile || ''}
                onChange={e => update('mobile', e.target.value)}
                placeholder="Enter mobile number"
              />
            </label>

            <label>
              Current Location
              <input
                value={profile.location || ''}
                onChange={e => update('location', e.target.value)}
                placeholder="Enter current location"
              />
            </label>

          </div>
        </div>

        <div className="profile-section">
          <h2>Candidate Type</h2>

          <p>
            Select the option that best describes your current situation.
          </p>

          <label>
            Candidate Category *

            <select
              value={profile.candidateType || ''}
              onChange={e => update('candidateType', e.target.value)}
              required
            >
              <option value="">Select candidate type</option>
              <option value="Fresher">Fresher</option>
              <option value="Experienced">Experienced Professional</option>
              <option value="Career Switcher">Career Switcher</option>
              <option value="Student">Currently Studying</option>
            </select>
          </label>
        </div>

        <div className="profile-section">
          <h2>Education Details</h2>

          <p>
            Add your qualifications and passing years.
          </p>

          {education.map((item, index) => (
            <div className="education-card" key={index}>

              <h3>Qualification {index + 1}</h3>

              <div className="profile-grid">

                <label>
                  Qualification
                  <select
                    value={item.qualification || ''}
                    onChange={e =>
                      updateEducation(index, 'qualification', e.target.value)
                    }
                  >
                    <option value="">Select qualification</option>
                    {qualifications.map(q => (
                      <option key={q} value={q}>{q}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Stream
                  <select
                    value={item.stream || ''}
                    onChange={e =>
                      updateEducation(index, 'stream', e.target.value)
                    }
                  >
                    <option value="">Select stream</option>
                    {streams.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Specialization / Subject
                  <input
                    value={item.specialization || ''}
                    onChange={e =>
                      updateEducation(index, 'specialization', e.target.value)
                    }
                    placeholder="e.g. Computer Science, Finance"
                  />
                </label>

                <label>
                  School / College / University
                  <input
                    value={item.institution || ''}
                    onChange={e =>
                      updateEducation(index, 'institution', e.target.value)
                    }
                    placeholder="Enter institution name"
                  />
                </label>

                <label>
                  Passing Year
                  <input
                    type="number"
                    min="1950"
                    max="2100"
                    value={item.year || ''}
                    onChange={e =>
                      updateEducation(index, 'year', e.target.value)
                    }
                    placeholder="e.g. 2025"
                  />
                </label>

              </div>

              {education.length > 1 && (
                <button
                  type="button"
                  className="back-btn remove-btn"
                  onClick={() => removeEducation(index)}
                >
                  Remove Qualification
                </button>
              )}

            </div>
          ))}

          <button
            type="button"
            className="back-btn"
            onClick={addEducation}
          >
            + Add Another Qualification
          </button>

        </div>

        {(profile.candidateType === 'Experienced' ||
          profile.candidateType === 'Career Switcher') && (

          <div className="profile-section">
            <h2>Professional Experience</h2>

            <div className="profile-grid">

              <label>
                Total Experience (Years)
                <input
                  type="number"
                  min="0"
                  value={profile.experience || ''}
                  onChange={e => update('experience', e.target.value)}
                  placeholder="Enter years of experience"
                />
              </label>

              <label>
                Current Job Role
                <input
                  value={profile.currentRole || ''}
                  onChange={e => update('currentRole', e.target.value)}
                  placeholder="Enter current role"
                />
              </label>

              <label>
                Current Company
                <input
                  value={profile.company || ''}
                  onChange={e => update('company', e.target.value)}
                  placeholder="Enter company name"
                />
              </label>

              <label>
                Previous Industry
                <input
                  value={profile.industry || ''}
                  onChange={e => update('industry', e.target.value)}
                  placeholder="Enter industry"
                />
              </label>

            </div>
          </div>
        )}

        <div className="profile-section">
          <h2>Career Preferences & Skills</h2>

          <div className="profile-grid">

            <label>
              Preferred Job Role
              <input
                value={profile.preferredRole || ''}
                onChange={e => update('preferredRole', e.target.value)}
                placeholder="Enter preferred job role"
              />
            </label>

            <label>
              Preferred Work Location
              <input
                value={profile.preferredLocation || ''}
                onChange={e => update('preferredLocation', e.target.value)}
                placeholder="Enter preferred location"
              />
            </label>

            <label>
              Technical / Professional Skills
              <input
                value={profile.skills || ''}
                onChange={e => update('skills', e.target.value)}
                placeholder="Enter skills separated by commas"
              />
            </label>

            <label>
              LinkedIn Profile
              <input
                type="url"
                value={profile.linkedin || ''}
                onChange={e => update('linkedin', e.target.value)}
                placeholder="https://linkedin.com/in/..."
              />
            </label>

          </div>
        </div>

        {/* PROJECT LINKS */}

        <div className="profile-section">
          <h2>Projects & Portfolio</h2>

          <p>
            Share your work so recruiters can explore your projects.
          </p>

          <div className="profile-grid">

            <label>
              GitHub Profile / Project
              <input
                type="url"
                value={profile.github || ''}
                onChange={e => update('github', e.target.value)}
                placeholder="https://github.com/username/project"
              />
            </label>

            <label>
              Portfolio Website
              <input
                type="url"
                value={profile.portfolio || ''}
                onChange={e => update('portfolio', e.target.value)}
                placeholder="https://yourportfolio.com"
              />
            </label>

            <label>
              Live Project Link
              <input
                type="url"
                value={profile.projectLink || ''}
                onChange={e => update('projectLink', e.target.value)}
                placeholder="https://your-live-project.com"
              />
            </label>

          </div>
        </div>

        {/* LATEST RESUME */}

        <div className="profile-section">
          <h2>Latest Resume</h2>

          <p>
            Upload your latest resume. You can replace it whenever you update it.
          </p>

          <label className="resume-upload-label">
            Upload Resume (PDF or Word)
            <input
              type="file"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={handleResumeUpload}
            />
          </label>

          {profile.resumeName && (
            <div className="resume-file-row">
              <span>{profile.resumeName}</span>
              <a
                href={profile.resumeData}
                download={profile.resumeName}
              >
                View / Download Resume
              </a>
            </div>
          )}

          <p className="card-photo-hint">
            Maximum resume size: 700 KB. The file is currently stored in this browser.
          </p>
        </div>

        {message && (
          <p className="profile-message" role="alert">
            {message}
          </p>
        )}

        <button type="submit" className="profile-save">
          Save Profile
        </button>

      </form>

      {/* SIGNATURE SUCCESS POPUP */}

      {showSuccess && (
        <div
          className="success-overlay"
          onClick={() => setShowSuccess(false)}
        >
          <div
            className="success-popup"
            role="dialog"
            aria-modal="true"
            aria-labelledby="success-heading"
            onClick={e => e.stopPropagation()}
          >

            <div className="success-icon">✓</div>

            <h2 id="success-heading">{successTitle}</h2>

            <p>
              Your profile details have been successfully saved.
            </p>

            <div className="signature-area">

              <span className="signature-label">
                ROLE VIA PROFILE SIGNATURE
              </span>

              <div className="signature-text">Signed ✓</div>

              <p className="signature-date">
                Last Signed: {lastSignedAt}
              </p>

            </div>

            <button
              type="button"
              onClick={() => setShowSuccess(false)}
            >
              Continue
            </button>

          </div>
        </div>
      )}

    </div>
  )
}

export default CandidateProfile
