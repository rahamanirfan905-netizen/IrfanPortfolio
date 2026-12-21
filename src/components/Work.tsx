import "./styles/Work.css";
import WorkImage from "./WorkImage";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

const projects = [
  {
    title: "Chat with Docs",
    category: "AI-Powered PDF Q&A (RAG)",
    tools: "RAG, Sentence Transformers, ChromaDB, Gemini API, PDF Extraction",
    highlights: [
      "RAG-based app for asking contextual questions about uploaded PDFs.",
      "PDF text extraction, chunking, and semantic embeddings via Sentence Transformers.",
      "ChromaDB vector storage for similarity-based passage retrieval.",
      "Gemini API answers with page-level citations grounded in source documents.",
    ],
    image: `${import.meta.env.BASE_URL}images/chat-with-docs.svg`,
    alt: "Chat with Docs – AI-Powered PDF Question-Answering Application",
  },
  {
    title: "Air Draw v2.3",
    category: "Gesture-Controlled Web App",
    tools: "HTML5, CSS3, JavaScript, MediaPipe Hand Landmarker",
    highlights: [
      "Touch-free browser drawing app with real-time webcam hand tracking.",
      "MediaPipe Hand Landmarker for hand detection, fingertip tracking, and gestures.",
      "Pinch-to-draw interactions, motion smoothing, and multicolor drawing.",
      "Undo, canvas clearing, PNG export, and camera permission handling.",
    ],
    image: `${import.meta.env.BASE_URL}images/air-draw.svg`,
    alt: "Air Draw v2.3 – Gesture-Controlled Drawing Application",
  },
];

const Work = () => {
  useGSAP(() => {
    let translateX: number = 0;

    function setTranslateX() {
      const box = document.getElementsByClassName("work-box");
      if (!box.length) return;
      const rectLeft = document
        .querySelector(".work-container")!
        .getBoundingClientRect().left;
      const rect = box[0].getBoundingClientRect();
      const parentWidth = box[0].parentElement!.getBoundingClientRect().width;
      let padding: number =
        parseInt(window.getComputedStyle(box[0]).padding) / 2;
      translateX =
        rect.width * box.length - (rectLeft + parentWidth) + padding;
    }

    setTranslateX();

    if (translateX <= 0) return;

    let timeline = gsap.timeline({
      scrollTrigger: {
        trigger: ".work-section",
        start: "top top",
        end: `+=${translateX}`, // Use actual scroll width
        scrub: true,
        pin: true,
        id: "work",
      },
    });

    timeline.to(".work-flex", {
      x: -translateX,
      ease: "none",
    });

    // Clean up (optional, good practice)
    return () => {
      timeline.kill();
      ScrollTrigger.getById("work")?.kill();
    };
  }, []);
  return (
    <div className="work-section" id="work">
      <div className="work-container section-container">
        <h2>
          My <span>Work</span>
        </h2>
        <div className="work-flex">
          {projects.map((project, index) => (
            <div className="work-box" key={project.title}>
              <div className="work-info">
                <div className="work-title">
                  <h3>0{index + 1}</h3>

                  <div>
                    <h4>{project.title}</h4>
                    <p>{project.category}</p>
                  </div>
                </div>
                <h4>Tools and features</h4>
                <p>{project.tools}</p>
                <ul className="work-highlights">
                  {project.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <WorkImage image={project.image} alt={project.alt} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Work;
