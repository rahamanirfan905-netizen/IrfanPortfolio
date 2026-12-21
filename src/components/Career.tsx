import "./styles/Career.css";

const Career = () => {
  return (
    <div className="career-section section-container">
      <div className="career-container">
        <h2>
          Education, Experience <span>&amp;</span>
          <br /> Achievements
        </h2>
        <div className="career-info">
          <div className="career-timeline">
            <div className="career-dot"></div>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>B.Tech – CSE (Artificial Intelligence)</h4>
                <h5>Newton School of Technology, Rishihood University, India</h5>
              </div>
              <h3>2025–29</h3>
            </div>
            <p>
              Bachelor of Technology undergraduate specializing in Artificial
              Intelligence, building practical foundations across software
              engineering, web development, databases, and AI systems.
            </p>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>Independent Software Development</h4>
                <h5>Experience &amp; Technical Development (2026 – Present)</h5>
              </div>
              <h3>NOW</h3>
            </div>
            <p>
              Developing personal software projects using JavaScript, React.js,
              Node.js, and database technologies. Practising Data Structures and
              Algorithms to improve problem-solving skills, and using Git and
              GitHub for version control and project maintenance.
            </p>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>Hackathons &amp; Achievements</h4>
                <h5>SIH 2026 · CodeFrontier (Team ASTRANOVA)</h5>
              </div>
              <h3>2026</h3>
            </div>
            <p>
              Participated in Smart India Hackathon (SIH) 2026. Successfully
              completed Round 2 of the CodeFrontier Hackathon as a team member
              of ASTRANOVA, organised by HackWithPune in partnership with
              WeCodeCoders (November 2026).
            </p>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>Certifications</h4>
                <h5>CodeFrontier Hackathon · AWS Training / Certification</h5>
              </div>
              <h3>DEC &apos;26</h3>
            </div>
            <p>
              CodeFrontier Hackathon – Certificate of Completion, Round 2 (Team
              ASTRANOVA) | Certificate ID: CFR-DQHCQU | Issued: 01 December
              2026. AWS Training / Certification.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Career;
