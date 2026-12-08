import { useEffect } from "react";
import gsap from "gsap";
import {
  ArrowRight,
  Sparkles,
  WandSparkles,
  Palette,
  Sofa,
  Lightbulb,
  Home as HomeIcon,
} from "lucide-react";
import { Link } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./Home.css";

function Home() {
  useEffect(() => {
    /* =========================================
       EXISTING SCROLL REVEAL
    ========================================= */

    const elements = document.querySelectorAll(
      ".scroll-reveal, .scroll-reveal-left, .scroll-reveal-right, .scroll-reveal-scale"
    );

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          } else {
            entry.target.classList.remove("is-visible");
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -60px 0px",
      }
    );

    elements.forEach((element) => observer.observe(element));


    /* =========================================
       GSAP BUTTON ANIMATIONS
       ONLY BUTTONS
    ========================================= */

    const buttons = document.querySelectorAll(
      ".home-primary-btn, .home-secondary-btn, .home-cta-button, .home-text-link"
    );

    const buttonCleanups = [];


    buttons.forEach((button, index) => {
      const arrow = button.querySelector("svg");


      /* =========================================
         INITIAL ENTRANCE
      ========================================= */

      gsap.fromTo(
        button,
        {
          opacity: 0,
          y: 24,
          scale: 0.94,
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.85,
          delay: 0.25 + index * 0.08,
          ease: "power3.out",
        }
      );


      /* =========================================
         HOVER IN
      ========================================= */

      const handleMouseEnter = () => {
        gsap.killTweensOf(button);

        gsap.to(button, {
          y: -5,
          scale: 1.045,
          duration: 0.35,
          ease: "power3.out",
          boxShadow:
            "0 14px 30px rgba(55, 18, 16, 0.18), 0 0 24px rgba(123, 29, 42, 0.18)",
        });


        /* Arrow animation */

        if (arrow) {
          gsap.killTweensOf(arrow);

          gsap.to(arrow, {
            x: 7,
            scale: 1.08,
            duration: 0.35,
            ease: "back.out(1.7)",
          });
        }
      };


      /* =========================================
         HOVER OUT
      ========================================= */

      const handleMouseLeave = () => {
        gsap.killTweensOf(button);

        gsap.to(button, {
          x: 0,
          y: 0,
          scale: 1,
          duration: 0.45,
          ease: "elastic.out(1, 0.55)",
          clearProps: "boxShadow",
        });


        if (arrow) {
          gsap.killTweensOf(arrow);

          gsap.to(arrow, {
            x: 0,
            scale: 1,
            duration: 0.4,
            ease: "power3.out",
          });
        }
      };


      /* =========================================
         MAGNETIC EFFECT
      ========================================= */

      const handleMouseMove = (event) => {
        const rect = button.getBoundingClientRect();

        const mouseX = event.clientX - rect.left;
        const mouseY = event.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const moveX = (mouseX - centerX) * 0.12;
        const moveY = (mouseY - centerY) * 0.12;

        gsap.to(button, {
          x: moveX,
          y: moveY - 5,
          duration: 0.35,
          ease: "power2.out",
          overwrite: true,
        });
      };


      /* =========================================
         CLICK / PRESS EFFECT
      ========================================= */

      const handleMouseDown = () => {
        gsap.to(button, {
          scale: 0.96,
          duration: 0.12,
          ease: "power2.out",
        });

        if (arrow) {
          gsap.to(arrow, {
            x: 3,
            scale: 0.95,
            duration: 0.12,
            ease: "power2.out",
          });
        }
      };


      /* =========================================
         CLICK RELEASE
      ========================================= */

      const handleMouseUp = () => {
        gsap.to(button, {
          scale: 1.045,
          duration: 0.25,
          ease: "back.out(2)",
        });

        if (arrow) {
          gsap.to(arrow, {
            x: 7,
            scale: 1.08,
            duration: 0.25,
            ease: "back.out(1.7)",
          });
        }
      };


      /* =========================================
         EVENT LISTENERS
      ========================================= */

      button.addEventListener(
        "mouseenter",
        handleMouseEnter
      );

      button.addEventListener(
        "mouseleave",
        handleMouseLeave
      );

      button.addEventListener(
        "mousemove",
        handleMouseMove
      );

      button.addEventListener(
        "mousedown",
        handleMouseDown
      );

      button.addEventListener(
        "mouseup",
        handleMouseUp
      );


      /* =========================================
         CLEANUP
      ========================================= */

      buttonCleanups.push(() => {
        button.removeEventListener(
          "mouseenter",
          handleMouseEnter
        );

        button.removeEventListener(
          "mouseleave",
          handleMouseLeave
        );

        button.removeEventListener(
          "mousemove",
          handleMouseMove
        );

        button.removeEventListener(
          "mousedown",
          handleMouseDown
        );

        button.removeEventListener(
          "mouseup",
          handleMouseUp
        );
      });
    });


    /* =========================================
       CLEANUP
    ========================================= */

    return () => {
      observer.disconnect();

      buttonCleanups.forEach((cleanup) => {
        cleanup();
      });

      gsap.killTweensOf(buttons);
    };
  }, []);


  return (
    <div className="home-page">
      <Navbar />

      {/* =========================================
          HERO
      ========================================= */}

      <section className="home-hero" id="home">
        <div className="home-hero-overlay"></div>

        <div className="home-container home-hero-content">

          {/* HERO TEXT */}

          <div className="home-hero-text scroll-reveal-left">

            <div className="home-eyebrow">
              <Sparkles size={16} />

              <span>
                AI-POWERED INTERIOR DESIGN
              </span>
            </div>

            <h1>
              Reimagine Your
              <span> Space.</span>
            </h1>

            <p className="home-hero-description">
              Transform your room into a space you'll love with
              personalized AI-powered interior design ideas made
              just for you.
            </p>

            <div className="home-hero-buttons">

              <Link
                to="/auth?mode=signup"
                className="home-primary-btn"
              >
                <span>
                  Start Designing
                </span>

                <ArrowRight size={18} />
              </Link>

              <a
                href="#how-it-works"
                className="home-secondary-btn"
                onClick={(event) => {
                  event.preventDefault();

                  document
                    .getElementById("how-it-works")
                    ?.scrollIntoView({
                      behavior: "smooth",
                    });
                }}
              >
                Explore How It Works
              </a>

            </div>

            <div className="home-hero-note">
              <span className="home-note-dot"></span>
              No design experience required
            </div>

          </div>


          {/* HERO IMAGE */}

          <div className="home-hero-visual scroll-reveal-right">

            <div className="home-hero-card">

              <div className="home-visual-image">

                <img
                  src="/images/hero-room.png"
                  alt="Beautiful interior room"
                  className="home-hero-room-image"
                />

                <div
                  className="home-curtain"
                  aria-hidden="true"
                >

                  <div className="home-curtain-panel home-curtain-left">
                    <div className="home-curtain-folds"></div>
                  </div>

                  <div className="home-curtain-panel home-curtain-right">
                    <div className="home-curtain-folds"></div>
                  </div>

                </div>

                <div
                  className="home-image-shine"
                  aria-hidden="true"
                ></div>

              </div>

            </div>

          </div>

        </div>
      </section>


      {/* =========================================
          INTRO / ROOMREVIVE EXPERIENCE
      ========================================= */}

      <section className="home-intro">

        <div className="home-container home-intro-grid">

          <div className="home-intro-image-wrap scroll-reveal-left">

            <div className="home-image-hover">

              <img
                src="/images/living-room.png"
                alt="Elegant living room interior"
                className="home-intro-image"
              />

            </div>

            <div className="home-intro-image-label">

              <HomeIcon size={17} />

              <span>
                ROOMREVIVE
              </span>

            </div>

          </div>


          <div className="home-intro-content scroll-reveal-right">

            <div className="home-section-label">

              <span>
                01
              </span>

              <div></div>

              <p>
                THE ROOMREVIVE EXPERIENCE
              </p>

            </div>

            <h2>
              Your room has potential.
              <span>
                {" "}We help you see it.
              </span>
            </h2>

            <p>
              RoomRevive AI combines your preferences, room details,
              and artificial intelligence to create thoughtful
              interior design recommendations that feel personal—
              not generic.
            </p>

            <p>
              Whether you're refreshing one corner or imagining
              a completely new room, RoomRevive helps turn your
              ideas into practical, personalized design direction.
            </p>

            <Link
              to="/auth?mode=signup"
              className="home-text-link"
            >
              <span>
                Start your design journey
              </span>

              <ArrowRight size={17} />
            </Link>

          </div>

        </div>

      </section>


      {/* =========================================
          HOW IT WORKS
      ========================================= */}

      <section
        className="home-section home-how"
        id="how-it-works"
      >

        <div className="home-container">

          <div className="home-section-heading scroll-reveal">

            <div className="home-heading-eyebrow">

              <span>
                02
              </span>

              <p>
                HOW IT WORKS
              </p>

            </div>

            <h2>
              From empty ideas to beautiful spaces.
            </h2>

            <p>
              Designing your dream room doesn't have to be
              complicated. RoomRevive keeps the process simple.
            </p>

          </div>


          <div className="home-steps">

            <div className="home-step-card scroll-reveal">

              <div className="home-step-number">
                01
              </div>

              <div className="home-step-icon">
                <Sofa size={25} />
              </div>

              <h3>
                Choose Your Room
              </h3>

              <p>
                Tell us what space you want to transform—
                bedroom, living room, kitchen, or more.
              </p>

            </div>


            <div className="home-step-line"></div>


            <div
              className="home-step-card scroll-reveal"
              style={{
                transitionDelay: "120ms",
              }}
            >

              <div className="home-step-number">
                02
              </div>

              <div className="home-step-icon">
                <Palette size={25} />
              </div>

              <h3>
                Share Your Style
              </h3>

              <p>
                Select your preferred style, colors, mood,
                and other design preferences.
              </p>

            </div>


            <div className="home-step-line"></div>


            <div
              className="home-step-card scroll-reveal"
              style={{
                transitionDelay: "240ms",
              }}
            >

              <div className="home-step-number">
                03
              </div>

              <div className="home-step-icon">
                <WandSparkles size={25} />
              </div>

              <h3>
                Get AI Ideas
              </h3>

              <p>
                Let AI create personalized recommendations
                to help bring your room vision to life.
              </p>

            </div>

          </div>

        </div>

      </section>


      {/* =========================================
          ROOM PREVIEW
      ========================================= */}

      <section className="home-room-preview">

        <div className="home-container home-room-grid">

          <div className="home-room-image-wrap scroll-reveal-left">

            <div className="home-image-hover">

              <img
                src="/images/bedroom.png"
                alt="Elegant luxury bedroom"
                className="home-room-image"
              />

            </div>

            <div className="home-room-image-label">

              <HomeIcon size={17} />

              <span>
                BEDROOM
              </span>

            </div>

          </div>


          <div className="home-room-content scroll-reveal-right">

            <div className="home-heading-eyebrow">

              <span>
                03
              </span>

              <p>
                ROOM-SPECIFIC DESIGN
              </p>

            </div>

            <h2>
              Ideas that belong
              <span>
                {" "}in your space.
              </span>
            </h2>

            <p>
              Every room has a different purpose. RoomRevive AI
              considers the type of space you're designing so
              your recommendations feel practical, beautiful,
              and relevant.
            </p>


            <div className="home-room-points">

              <div>
                <span>
                  01
                </span>

                <p>
                  Understand your room
                </p>
              </div>

              <div>
                <span>
                  02
                </span>

                <p>
                  Match your personal style
                </p>
              </div>

              <div>
                <span>
                  03
                </span>

                <p>
                  Create a cohesive design direction
                </p>
              </div>

            </div>


            <div className="home-room-button-wrap">

              <Link
                to="/auth?mode=signup"
                className="home-text-link"
              >
                <span>
                  Start with your room
                </span>

                <ArrowRight size={17} />
              </Link>

            </div>

          </div>

        </div>

      </section>


      {/* =========================================
          FEATURES
      ========================================= */}

      <section
        className="home-section home-features"
        id="features"
      >

        <div className="home-container">

          <div className="home-features-header scroll-reveal">

            <div className="home-heading-eyebrow">

              <span>
                04
              </span>

              <p>
                WHY ROOMREVIVE
              </p>

            </div>

            <h2>
              Design smarter.
              <span>
                {" "}Create better.
              </span>
            </h2>

          </div>


          <div className="home-feature-grid">

            <article className="home-feature-card home-feature-large scroll-reveal">

              <div className="home-feature-number">
                01
              </div>

              <div className="home-feature-icon">
                <WandSparkles size={23} />
              </div>

              <div className="home-feature-content">

                <h3>
                  AI-Powered Recommendations
                </h3>

                <p>
                  Get personalized AI-powered design suggestions based
                  on your room type, preferences, selected style, colors,
                  and space requirements.
                </p>

              </div>

              <div className="home-feature-decoration">
                <span></span>
                <span></span>
                <span></span>
              </div>

            </article>


            <article
              className="home-feature-card scroll-reveal"
              style={{
                transitionDelay: "100ms",
              }}
            >

              <div className="home-feature-number">
                02
              </div>

              <div className="home-feature-icon">
                <Palette size={23} />
              </div>

              <div className="home-feature-content">

                <h3>
                  Personalized Styles
                </h3>

                <p>
                  Explore different interior styles and
                  create a look that matches your personality.
                </p>

              </div>

            </article>


            <article
              className="home-feature-card scroll-reveal"
              style={{
                transitionDelay: "180ms",
              }}
            >

              <div className="home-feature-number">
                03
              </div>

              <div className="home-feature-icon">
                <Sofa size={23} />
              </div>

              <div className="home-feature-content">

                <h3>
                  Room-Specific Ideas
                </h3>

                <p>
                  Receive recommendations designed
                  specifically for your chosen room.
                </p>

              </div>

            </article>


            <article
              className="home-feature-card scroll-reveal"
              style={{
                transitionDelay: "260ms",
              }}
            >

              <div className="home-feature-number">
                04
              </div>

              <div className="home-feature-icon">
                <Lightbulb size={23} />
              </div>

              <div className="home-feature-content">

                <h3>
                  Save Your Designs
                </h3>

                <p>
                  Keep your favorite design ideas saved
                  and revisit them whenever you need.
                </p>

              </div>

            </article>

          </div>

        </div>

      </section>


      {/* =========================================
          MODERN STYLE
      ========================================= */}

      <section className="home-modern-preview">

        <div className="home-container home-modern-grid">

          <div className="home-modern-content scroll-reveal-left">

            <div className="home-heading-eyebrow">

              <span>
                05
              </span>

              <p>
                EXPLORE YOUR STYLE
              </p>

            </div>

            <h2>
              Modern design,
              <span>
                {" "}made personal.
              </span>
            </h2>

            <p>
              Your preferred interior style becomes the
              foundation of your design. Explore the look
              that feels right for you with RoomRevive AI.
            </p>


            <div className="home-style-tags">

              <span>
                Modern
              </span>

              <span>
                Minimalist
              </span>

              <span>
                Scandinavian
              </span>

              <span>
                Luxury
              </span>

            </div>


            <Link
              to="/auth?mode=signup"
              className="home-primary-btn"
            >
              <span>
                Explore Styles
              </span>

              <ArrowRight size={18} />
            </Link>

          </div>


          <div className="home-modern-image-wrap scroll-reveal-right">

            <div className="home-image-hover">

              <img
                src="/images/modern-living-room.png"
                alt="Modern interior design"
                className="home-modern-image"
              />

            </div>

            <div className="home-modern-caption">

              <span>
                STYLE 01
              </span>

              <strong>
                MODERN LIVING
              </strong>

            </div>

          </div>

        </div>

      </section>


      {/* =========================================
          ABOUT
      ========================================= */}

      <section
        className="home-section home-about"
        id="about"
      >

        <div className="home-container home-about-grid">

          <div className="home-about-visual scroll-reveal-left">

            <div className="home-about-frame">

              <img
                src="/images/modern-living-room.png"
                alt="Modern living room interior"
                className="home-about-image"
              />

            </div>

          </div>


          <div className="home-about-content scroll-reveal-right">

            <div className="home-heading-eyebrow">

              <span>
                06
              </span>

              <p>
                ABOUT ROOMREVIVE
              </p>

            </div>

            <h2>
              Beautiful spaces begin
              <span>
                {" "}with a better idea.
              </span>
            </h2>

            <p>
              RoomRevive AI is designed to make interior design
              more approachable. Instead of spending hours
              searching for inspiration, you can describe what
              you want and let AI help guide your next design
              decision.
            </p>

            <p>
              Whether you're refreshing one corner or imagining
              a completely new room, RoomRevive helps turn your
              ideas into practical, personalized design direction.
            </p>


            <div className="home-about-button-wrap">

              <Link
                to="/auth?mode=signup"
                className="home-text-link"
              >
                <span>
                  Start your design journey
                </span>

                <ArrowRight size={17} />
              </Link>

            </div>

          </div>

        </div>

      </section>


      {/* =========================================
          CTA
      ========================================= */}

      <section className="home-cta">

        <div className="home-cta-pattern"></div>

        <div className="home-container home-cta-content scroll-reveal-scale">

          <div className="home-cta-icon">
            <Sparkles size={24} />
          </div>

          <p className="home-cta-label">
            READY TO REVIVE YOUR SPACE?
          </p>

          <h2>
            Your dream room is
            <span>
              {" "}closer than you think.
            </span>
          </h2>

          <p>
            Start with your room. Choose your style.
            Let AI do the rest.
          </p>

          <Link
            to="/auth?mode=signup"
            className="home-cta-button"
          >
            Create Your Design
            <ArrowRight size={18} />
          </Link>

        </div>

      </section>


      <Footer />

    </div>
  );
}

export default Home;