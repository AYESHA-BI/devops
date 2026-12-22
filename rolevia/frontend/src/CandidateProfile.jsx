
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

  const update = (name, value) => {
    setProfile(prev => ({ ...prev, [name]: value }))
    setMessage('')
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
      setMessage('Unable to save profile in this browser.')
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

  return (
    <div className="profile-page">

      <div className="profile-header">
        <div>
          <span className="candidate-label">
            ROLEVIA CANDIDATE
          </span>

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

      <form className="profile-form" onSubmit={handleSave}>

        {/* PERSONAL INFORMATION */}

        <div className="profile-section">
          <h2>Personal Information</h2>

          <div className="profile-grid">

            <label>
              Full Name *
              <input
                value={profile.fullName || ''}
                onChange={e =>
                  update('fullName', e.target.value)
                }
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
                placeholder="Enter email address"
              />
            </label>

            <label>
              Mobile Number
              <input
                type="tel"
                value={profile.mobile || ''}
                onChange={e =>
                  update('mobile', e.target.value)
                }
                placeholder="Enter mobile number"
              />
            </label>

            <label>
              Current Location
              <input
                value={profile.location || ''}
                onChange={e =>
                  update('location', e.target.value)
                }
                placeholder="Enter current location"
              />
            </label>

          </div>
        </div>

        {/* CANDIDATE TYPE */}

        <div className="profile-section">
          <h2>Candidate Type</h2>

          <p>
            Select the option that best describes your
            current situation.
          </p>

          <label>
            Candidate Category *

            <select
              value={profile.candidateType || ''}
              onChange={e =>
                update('candidateType', e.target.value)
              }
              required
            >
              <option value="">Select candidate type</option>
              <option value="Fresher">Fresher</option>
              <option value="Experienced">
                Experienced Professional
              </option>
              <option value="Career Switcher">
                Career Switcher
              </option>
              <option value="Student">
                Currently Studying
              </option>
            </select>
          </label>
        </div>

        {/* EDUCATION DETAILS */}

        <div className="profile-section">
          <h2>Education Details</h2>

          <p>
            Add all your qualifications, from school
            to your highest degree.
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
                      updateEducation(
                        index,
                        'qualification',
                        e.target.value
                      )
                    }
                  >
                    <option value="">
                      Select qualification
                    </option>

                    {qualifications.map(q => (
                      <option key={q} value={q}>
                        {q}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Stream

                  <select
                    value={item.stream || ''}
                    onChange={e =>
                      updateEducation(
                        index,
                        'stream',
                        e.target.value
                      )
                    }
                  >
                    <option value="">Select stream</option>

                    {streams.map(s => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Specialization / Subject

                  <input
                    value={item.specialization || ''}
                    onChange={e =>
                      updateEducation(
                        index,
                        'specialization',
                        e.target.value
                      )
                    }
                    placeholder="e.g. Computer Science, MBBS, Finance"
                  />
                </label>

                <label>
                  School / College / University

                  <input
                    value={item.institution || ''}
                    onChange={e =>
                      updateEducation(
                        index,
                        'institution',
                        e.target.value
                      )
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
                      updateEducation(
                        index,
                        'year',
                        e.target.value
                      )
                    }
                    placeholder="Enter passing year"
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

        {/* PROFESSIONAL EXPERIENCE */}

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
                  onChange={e =>
                    update('experience', e.target.value)
                  }
                  placeholder="Enter years of experience"
                />
              </label>

              <label>
                Current Job Role

                <input
                  value={profile.currentRole || ''}
                  onChange={e =>
                    update('currentRole', e.target.value)
                  }
                  placeholder="Enter current role"
                />
              </label>

              <label>
                Current Company

                <input
                  value={profile.company || ''}
                  onChange={e =>
                    update('company', e.target.value)
                  }
                  placeholder="Enter company name"
                />
              </label>

              <label>
                Previous Industry

                <input
                  value={profile.industry || ''}
                  onChange={e =>
                    update('industry', e.target.value)
                  }
                  placeholder="Enter industry"
                />
              </label>

            </div>
          </div>
        )}

        {/* CAREER PREFERENCES */}

        <div className="profile-section">

          <h2>Career Preferences & Skills</h2>

          <div className="profile-grid">

            <label>
              Preferred Job Role

              <input
                value={profile.preferredRole || ''}
                onChange={e =>
                  update('preferredRole', e.target.value)
                }
                placeholder="Enter preferred job role"
              />
            </label>

            <label>
              Preferred Work Location

              <input
                value={profile.preferredLocation || ''}
                onChange={e =>
                  update('preferredLocation', e.target.value)
                }
                placeholder="Enter preferred location"
              />
            </label>

            <label>
              Technical / Professional Skills

              <input
                value={profile.skills || ''}
                onChange={e =>
                  update('skills', e.target.value)
                }
                placeholder="Enter skills separated by commas"
              />
            </label>

            <label>
              LinkedIn Profile

              <input
                type="url"
                value={profile.linkedin || ''}
                onChange={e =>
                  update('linkedin', e.target.value)
                }
                placeholder="Enter LinkedIn URL"
              />
            </label>

          </div>
        </div>

        {message && (
          <p className="profile-message" role="alert">
            {message}
          </p>
        )}

        <button
          type="submit"
          className="profile-save"
        >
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

            <div className="success-icon">
              ✓
            </div>

            <h2 id="success-heading">
              {successTitle}
            </h2>

            <p>
              Your profile details have been
              successfully saved.
            </p>

            <div className="signature-area">

              <span className="signature-label">
                ROLE VIA PROFILE SIGNATURE
              </span>

              <div className="signature-text">
                Signed ✓
              </div>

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

