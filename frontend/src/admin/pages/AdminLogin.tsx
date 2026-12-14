import { useState } from 'react'
import type { FormEvent } from 'react'
import { Eye, EyeOff, Mail, Lock, Terminal } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import '@fontsource/jetbrains-mono/400.css'
import '@fontsource/jetbrains-mono/700.css'
import '../styles/AdminLogin.css'

function AdminLogin() {

  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (
    event: FormEvent<HTMLFormElement>
  ) => {

    event.preventDefault()
    setLoading(true)
    setError('')

    try {

      const response = await fetch(
        'http://localhost:8080/api/auth/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email,
            password
          })
        }
      )

      if (!response.ok) {
        setError(
          response.status === 401
            ? 'Access denied: Invalid credentials.'
            : 'Login failed. Please try again.'
        )
        return
      }

      const data = await response.json()

      if (!data.token) {
        setError('Authentication token missing.')
        return
      }

      sessionStorage.setItem('adminToken', data.token)
      sessionStorage.setItem('adminName', data.name)

      navigate('/admin/dashboard', { replace: true })

    } catch {

      setError('Unable to connect to authentication server.')

    } finally {

      setLoading(false)

    }
  }

  return (

    <div className="terminal-login-page">

      {/* Top Navigation */}

      <header className="terminal-login-header">

        <div>
          <span className="terminal-green">
            admin@portfolio
          </span>
          :~/panel
        </div>

        <span className="terminal-header-label">
          [ Portfolio Management Panel ]
        </span>

      </header>

      {/* Login Window */}

      <main className="terminal-login-main">

        <div className="terminal-login-window">

          <div className="terminal-window-header">

            <div className="terminal-window-dots">
              <span className="terminal-dot red" />
              <span className="terminal-dot yellow" />
              <span className="terminal-dot green" />
            </div>

            <span className="terminal-window-title">
              portfolio-admin@terminal:~$
            </span>

            <span className="terminal-version">
              [ v1.0.0 ]
            </span>

          </div>

          <div className="terminal-window-body">

            <div className="terminal-command">

              <span className="terminal-green">
                admin@portfolio
              </span>

              :~$ login

              <span className="terminal-cursor">_</span>

            </div>

            {/* Terminal Messages */}

            <div className="terminal-boot-messages">

              <p>&gt; Authentication module ready...</p>

              <p>&gt; Waiting for admin credentials...</p>

              <p className="terminal-info">
                [INFO] Please enter your credentials
                to access the portfolio panel.
              </p>

            </div>

            {/* Login Form */}

            <form
              className="terminal-login-form"
              onSubmit={handleLogin}
            >

              <div className="terminal-form-group">

                <label htmlFor="admin-email">
                  &gt; Email :
                </label>

                <div className="terminal-input-wrapper">

                  <Mail size={20} />

                  <input
                    id="admin-email"
                    type="email"
                    placeholder="Enter admin email"
                    value={email}
                    onChange={(e) =>
                      setEmail(e.target.value)
                    }
                    autoComplete="username"
                    maxLength={254}
                    required
                  />

                </div>

              </div>

              <div className="terminal-form-group">

                <label htmlFor="admin-password">
                  &gt; Password :
                </label>

                <div className="terminal-input-wrapper">

                  <Lock size={20} />

                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) =>
                      setPassword(e.target.value)
                    }
                    autoComplete="current-password"
                    maxLength={72}
                    required
                  />

                  <button
                    type="button"
                    className="terminal-password-toggle"
                    aria-label={
                      showPassword
                        ? 'Hide password'
                        : 'Show password'
                    }
                    onClick={() =>
                      setShowPassword(!showPassword)
                    }
                  >
                    {showPassword
                      ? <EyeOff size={20} />
                      : <Eye size={20} />
                    }
                  </button>

                </div>

              </div>

              {error && (

                <div
                  className="terminal-error"
                  role="alert"
                >
                  [ERROR] {error}
                </div>

              )}

              <button
                type="submit"
                className="terminal-login-button"
                disabled={loading}
              >

                <Terminal size={22} />

                {loading
                  ? 'AUTHENTICATING...'
                  : '> LOGIN <'
                }

              </button>

            </form>

            <div className="terminal-login-footer">

              <span>
                [ Authorized Personnel Only ]
              </span>

              <a href="/">
                &lt; Return to Portfolio
              </a>

            </div>

          </div>

        </div>

      </main>

      <footer className="terminal-bottom-bar">

        <span>
          PORTFOLIO_ADMIN :: AUTHENTICATION
        </span>

        <span className="terminal-green">
          ● READY
        </span>

      </footer>

    </div>

  )
}

export default AdminLogin