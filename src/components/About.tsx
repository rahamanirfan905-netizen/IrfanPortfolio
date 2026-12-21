import "./styles/About.css";

const interests = [
  "Full-Stack Development",
  "Artificial Intelligence",
  "Web Technologies",
  "Game Development",
  "Open Source",
  "Data Structures & Algorithms",
];

const About = () => {
  return (
    <div className="about-section" id="about">
      <div className="about-me">
        <h3 className="title">About Me</h3>
        <p className="para">
          Computer Science and Engineering undergraduate specializing in
          Artificial Intelligence, with hands-on experience building web
          applications, full-stack projects, and AI-powered solutions.
          Proficient in JavaScript, React.js, Node.js, and database
          technologies, with practical exposure to REST APIs, Retrieval-Augmented
          Generation (RAG), and vector databases. Interested in software
          engineering, problem-solving, and developing scalable applications.
        </p>
        <div className="about-interests">
          <h4>Areas of Interest</h4>
          <div className="about-interest-tags">
            {interests.map((item) => (
              <span className="about-tag" key={item}>
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
