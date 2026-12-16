import { TypeAnimation } from 'react-type-animation'
import profilePhoto from './assets/profilee.jpg'
import { useState } from 'react'
import type { FormEvent } from 'react'
import Projects from './components/Projects'
import './App.css'

function App() {

  const [sending, setSending] = useState(false)
  const [formStatus, setFormStatus] = useState('')
  const [formSuccess, setFormSuccess] = useState(false)

  // ========================================
  // CONTACT FORM HANDLER
  // ========================================

  const handleContactSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {

    event.preventDefault()

    const form = event.currentTarget
    const formData = new FormData(form)

    const contactData = {
      name: formData.get('name'),
      email: formData.get('email'),
      subject: formData.get('subject'),
      message: formData.get('message')
    }

    setSending(true)
    setFormStatus('')
    setFormSuccess(false)

    try {

      const response = await fetch(
        'http://localhost:8080/api/contact',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(contactData)
        }
      )

      if (!response.ok) {
        throw new Error('Failed to send message')
      }

      setFormSuccess(true)
      setFormStatus('Message sent successfully!')
      form.reset()

    } catch {

      setFormSuccess(false)

      setFormStatus(
        'Unable to send message. Please try again.'
      )

    } finally {

      setSending(false)

    }
  }

  return (

    <div className="portfolio">

      {/* ========================================
          NAVIGATION BAR
      ======================================== */}

      <nav className="navbar">

        <a href="#home" className="logo">
          ARVIND<span>.</span>
        </a>

        <div className="nav-links">

          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#skills">Skills</a>
          <a href="#projects">Projects</a>
          <a href="#experience">Experience</a>
          <a href="#contact">Contact</a>

        </div>

        <a
          className="hire-btn"
          href="https://www.linkedin.com/in/arvind-rai-268635282/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Let's Connect
        </a>

      </nav>

      <main>

        {/* ========================================
            HERO SECTION
        ======================================== */}

        <section className="hero" id="home">

          <div className="hero-content">

            <div className="availability">

              <span className="status-dot"></span>

              Available for opportunities

            </div>

            <p className="intro">HELLO, I'M</p>

            <h1>
              Arvind Rai<span>.</span>
            </h1>

            <h2 className="animated-role">

              <TypeAnimation

                sequence={[

                  (el) => {
                    if (el) el.style.color = '#38bdf8'
                  },

                  'Full Stack Developer',
                  2000,
                  '',

                  (el) => {
                    if (el) el.style.color = '#a78bfa'
                  },

                  'Software Engineer',
                  2000,
                  '',

                  (el) => {
                    if (el) el.style.color = '#4ade80'
                  },

                  'App Developer',
                  2000,
                  '',

                ]}

                wrapper="span"
                speed={50}
                deletionSpeed={65}
                repeat={Infinity}
                cursor={true}

              />

            </h2>

            <p className="description">

              I build modern, scalable and user-friendly
              web and mobile applications. Passionate about
              software development, problem-solving and
              creating meaningful digital experiences.

            </p>

            <div className="hero-buttons">

              <a
                className="primary-btn"
                href="https://github.com/Arvind-rai-tech"
                target="_blank"
                rel="noopener noreferrer"
              >

                Explore My Work

                <span className="explore-arrow">↗</span>

              </a>

              <a
                className="secondary-btn"
                href="https://www.linkedin.com/in/arvind-rai-268635282/"
                target="_blank"
                rel="noopener noreferrer"
              >

                LinkedIn

              </a>

            </div>

            <div className="tech-stack">

              <span>Java</span>
              <span>Python</span>
              <span>Dart</span>
              <span>Spring Boot</span>
              <span>React</span>
              <span>TypeScript</span>
              <span>MySQL</span>

            </div>

          </div>

          {/* PROFILE IMAGE */}

          <div className="hero-visual">

            <div className="profile-container">

              <div className="profile-ring"></div>

              <div className="profile-glow"></div>

              <div className="profile-image">

                <img
                  src={profilePhoto}
                  alt="Arvind Rai"
                />

              </div>

              <div className="floating-tag java-tag">
                Java
              </div>

              <div className="floating-tag react-tag">
                React.js
              </div>

              <div className="floating-tag spring-tag">
                Spring Boot
              </div>

              <div className="floating-tag mysql-tag">
                MySQL
              </div>

            </div>

          </div>

        </section>

        {/* ========================================
            ABOUT SECTION
        ======================================== */}

        <section className="section" id="about">

          <p className="section-label">
            01 / ABOUT ME
          </p>

          <h2 className="section-title">

            Who I Am<span>.</span>

          </h2>

          <div className="about-grid">

            <div className="info-card">

              <h3>Passionate Developer</h3>

              <p>

                I'm Arvind Rai, a Computer Science Engineering
                student and Full Stack Developer based in
                Greater Noida, India.

              </p>

              <p>

                I enjoy developing web and mobile applications,
                exploring new technologies and solving real-world
                problems through software development.

              </p>

            </div>

            <div className="info-card">

              <h3>Personal Information</h3>

              <div className="info-row">

                <span>Name</span>

                <strong>Arvind Rai</strong>

              </div>

              <div className="info-row">

                <span>Location</span>

                <strong>Greater Noida, India</strong>

              </div>

              <div className="info-row">

                <span>Degree</span>

                <strong>B.Tech CSE</strong>

              </div>

              <div className="info-row">

                <span>Languages</span>

                <strong>Hindi & English</strong>

              </div>

              <div className="info-row">

                <span>Availability</span>

                <strong className="available">
                  Open to Work
                </strong>

              </div>

            </div>

          </div>

        </section>

        {/* ========================================
            SKILLS SECTION
        ======================================== */}

        <section className="section" id="skills">

          <p className="section-label">
            02 / TECHNICAL SKILLS
          </p>

          <h2 className="section-title">

            My Tech Stack<span>.</span>

          </h2>

          <div className="skills-grid">

            {[

              {
                title: 'Programming Languages',
                icon: '</>',
                skills: [
                  'Java',
                  'Python',
                  'C',
                  'Dart',
                  'TypeScript',
                  'JavaScript'
                ]
              },

              {
                title: 'Frontend Development',
                icon: '◈',
                skills: [
                  'React.js',
                  'HTML5',
                  'CSS3',
                  'Flutter'
                ]
              },

              {
                title: 'Backend Development',
                icon: '{ }',
                skills: [
                  'Spring Boot',
                  'Node.js',
                  'Express.js',
                  'REST APIs'
                ]
              },

              {
                title: 'Database',
                icon: '▤',
                skills: [
                  'MySQL',
                  'MongoDB',
                  'SQLite',
                  'Firebase'
                ]
              },

              {
                title: 'Development Tools',
                icon: '⚙',
                skills: [
                  'Git',
                  'GitHub',
                  'VS Code',
                  'Maven'
                ]
              },

              {
                title: 'Core Concepts',
                icon: '◇',
                skills: [
                  'OOP',
                  'DBMS',
                  'Data Structures',
                  'Software Engineering'
                ]
              }

            ].map((category) => (

              <div
                className="info-card skill-card"
                key={category.title}
              >

                <div className="skill-icon">
                  {category.icon}
                </div>

                <h3>{category.title}</h3>

                <div className="skill-tags">

                  {category.skills.map((skill) => (

                    <span key={skill}>
                      {skill}
                    </span>

                  ))}

                </div>

              </div>

            ))}

          </div>

        </section>

        {/* ========================================
            EDUCATION SECTION
        ======================================== */}

        <section className="section" id="education">

          <p className="section-label">
            03 / EDUCATION
          </p>

          <h2 className="section-title">

            Academic Journey<span>.</span>

          </h2>

          <div className="timeline">

            <div className="timeline-card">

              <span className="timeline-date">
                2023 – 2027
              </span>

              <h3>Bachelor of Technology</h3>

              <h4>Computer Science and Engineering</h4>

              <p>GN Group of Institutes, Greater Noida</p>

              <p>
                Dr. A.P.J. Abdul Kalam Technical University
              </p>

            </div>

            <div className="timeline-card">

              <span className="timeline-date">
                2023
              </span>

              <h3>Intermediate – Class XII</h3>

              <p>Uttar Pradesh Board</p>

              <p>Percentage: 73%</p>

            </div>

            <div className="timeline-card">

              <span className="timeline-date">
                2021
              </span>

              <h3>High School – Class X</h3>

              <p>Uttar Pradesh Board</p>

              <p>Percentage: 80%</p>

            </div>

          </div>

        </section>

        {/* ========================================
            EXPERIENCE SECTION
        ======================================== */}

        <section className="section" id="experience">

          <p className="section-label">
            04 / EXPERIENCE
          </p>

          <h2 className="section-title">

            Professional Journey<span>.</span>

          </h2>

          <div className="timeline">

            <div className="timeline-card">

              <span className="timeline-date">
                June 2026 – Present
              </span>

              <h3>Technical Intern</h3>

              <h4>Talking Crooks IT Pvt. Ltd.</h4>

              <p>Remote · India</p>

              <p>

                Developing practical technical skills and gaining
                professional experience in software development.

              </p>

            </div>

          </div>

        </section>

        {/* ========================================
            DYNAMIC PROJECTS SECTION
            Spring Boot + MySQL Integration
        ======================================== */}

        <Projects />

        {/* ========================================
            CERTIFICATIONS SECTION
        ======================================== */}

        <section className="section" id="certifications">

          <p className="section-label">
            06 / CERTIFICATIONS
          </p>

          <h2 className="section-title">

            Learning & Achievements<span>.</span>

          </h2>

          <div className="info-card">

            <h3>Continuous Learning</h3>

            <p>

              Continuously improving my technical knowledge
              through practical projects, professional training
              and learning new technologies.

            </p>

            <p>
              Verified certificates will be added here.
            </p>

          </div>

        </section>

        {/* ========================================
            GITHUB SECTION
        ======================================== */}

        <section className="section" id="github">

          <p className="section-label">
            07 / OPEN SOURCE
          </p>

          <h2 className="section-title">

            GitHub Profile<span>.</span>

          </h2>

          <div className="github-card">

            <div>

              <h3>Arvind-rai-tech</h3>

              <p>

                Explore my repositories, contributions,
                development journey and source code.

              </p>

              <a
                href="https://github.com/Arvind-rai-tech"
                target="_blank"
                rel="noopener noreferrer"
                className="primary-btn"
              >

                Visit GitHub Profile ↗

              </a>

            </div>

            <div className="github-avatar">

              <img
                src="https://avatars.githubusercontent.com/u/256726311?v=4"
                alt="Arvind Rai GitHub profile"
                loading="lazy"
              />

            </div>

          </div>

        </section>

        {/* ========================================
            RESUME SECTION
        ======================================== */}

        <section className="section" id="resume">

          <p className="section-label">
            08 / RESUME
          </p>

          <h2 className="section-title">

            My Resume<span>.</span>

          </h2>

          <div className="resume-card">

            <div className="resume-icon">
              CV
            </div>

            <div className="resume-content">

              <h3>
                Arvind Rai – Full Stack Developer
              </h3>

              <p>

                Professional experience, technical skills,
                education and project details.

              </p>

            </div>

            <span className="secondary-btn">

              Resume coming soon

            </span>

          </div>

        </section>

        {/* ========================================
            CONTACT SECTION
        ======================================== */}

        <section className="section" id="contact">

          <p className="section-label">
            09 / CONTACT
          </p>

          <h2 className="section-title">

            Let's Work Together<span>.</span>

          </h2>

          <div className="contact-grid">

            {/* CONTACT INFORMATION */}

            <div className="contact-info">

              <h3>Have something in mind?</h3>

              <p>

                I'm open to software development opportunities,
                internships, collaborations and interesting projects.
                Feel free to get in touch.

              </p>

              <div className="contact-item">

                <span>Email</span>

                <a href="mailto:raiarvind90227@gmail.com">

                  raiarvind90227@gmail.com

                </a>

              </div>

              <div className="contact-item">

                <span>Location</span>

                <strong>Greater Noida, India</strong>

              </div>

              <div className="contact-item">

                <span>LinkedIn</span>

                <a
                  href="https://www.linkedin.com/in/arvind-rai-268635282/"
                  target="_blank"
                  rel="noopener noreferrer"
                >

                  Connect with me ↗

                </a>

              </div>

              <div className="contact-item">

                <span>GitHub</span>

                <a
                  href="https://github.com/Arvind-rai-tech"
                  target="_blank"
                  rel="noopener noreferrer"
                >

                  Arvind-rai-tech ↗

                </a>

              </div>

            </div>

            {/* CONTACT FORM */}

            <form
              className="contact-form"
              onSubmit={handleContactSubmit}
            >

              <label htmlFor="name">
                Your Name
              </label>

              <input
                id="name"
                name="name"
                type="text"
                placeholder="Enter your name"
                maxLength={100}
                required
              />

              <label htmlFor="email">
                Email Address
              </label>

              <input
                id="email"
                name="email"
                type="email"
                placeholder="Enter your email"
                maxLength={254}
                required
              />

              <label htmlFor="subject">
                Subject
              </label>

              <input
                id="subject"
                name="subject"
                type="text"
                placeholder="Enter subject"
                maxLength={200}
                required
              />

              <label htmlFor="message">
                Message
              </label>

              <textarea
                id="message"
                name="message"
                rows={5}
                placeholder="Write your message..."
                maxLength={5000}
                required
              />

              <button
                type="submit"
                className="primary-btn send-btn"
                disabled={sending}
              >

                {sending
                  ? 'Sending Message...'
                  : 'Send Message ↗'}

              </button>

              {formStatus && (

                <p
                  role="status"
                  className={`form-status ${
                    formSuccess ? 'success' : 'error'
                  }`}
                >

                  {formStatus}

                </p>

              )}

            </form>

          </div>

        </section>

      </main>

      {/* ========================================
          FOOTER SECTION
      ======================================== */}

      <footer className="footer">

        <div>

          <a href="#home" className="logo">

            ARVIND<span>.</span>

          </a>

          <p>
            Designed & Developed by Arvind Rai
          </p>

        </div>

        <div className="footer-links">

          <a
            href="https://github.com/Arvind-rai-tech"
            target="_blank"
            rel="noopener noreferrer"
          >

            GitHub

          </a>

          <a
            href="https://www.linkedin.com/in/arvind-rai-268635282/"
            target="_blank"
            rel="noopener noreferrer"
          >

            LinkedIn

          </a>

          <a href="#home">

            Back to Top ↑

          </a>

        </div>

        <p className="copyright">

          © {new Date().getFullYear()} Arvind Rai.
          All rights reserved.

        </p>

      </footer>

    </div>

  )
}

export default App