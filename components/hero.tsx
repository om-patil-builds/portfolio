import { existsSync } from "node:fs";
import path from "node:path";
import Image from "next/image";
import { profile } from "@/content/portfolio";
import glassMark from "@/public/art/op-glass.webp";
import { StackConsole } from "./stack-console";
import { SocialLinks } from "./social-link";
import { ProjectButton } from "./project-button";

export function Hero() {
  const hasPortrait = existsSync(path.join(process.cwd(), "public", profile.portrait));
  const [first, ...last] = profile.name.split(" ");
  return (
    <section className="hero" id="home" aria-labelledby="name">
      <div className="hero-inner shell">
        <div className="hero-copy">
          <p className="command"><span aria-hidden="true">~/</span> Developer portfolio</p>
          <h1 id="name"><span>{first}</span>{" "}<em>{last.join(" ")}</em><i aria-hidden="true">.</i></h1>
          <p className="role">{profile.role}</p>
          <p className="intro">{profile.introduction}</p>
          <div className="hero-actions">
            <ProjectButton />
            <a className="button secondary" href={profile.resume} download data-magnetic>
              <span>Download Resume <span aria-hidden="true">↓</span></span>
            </a>
            <a className="text-link" href="#contact">Contact</a>
          </div>
          <SocialLinks />
        </div>
        <div className="identity-stage">
          <span className="orbit" aria-hidden="true" />
          <div className="identity-frame">
            <div className={`portrait-pane${hasPortrait ? " has-photo" : ""}`}>
              <Image src={hasPortrait ? profile.portrait : glassMark}
                alt={hasPortrait ? `Portrait of ${profile.name}` : "Om Patil’s blue and violet glass OP monogram"}
                fill sizes="(max-width: 700px) min(78vw, 350px), (max-width: 1100px) 32vw, 365px"
                loading="eager" fetchPriority="high" />
            </div>
          </div>
          <StackConsole />
        </div>
      </div>
    </section>
  );
}
