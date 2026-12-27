import React from "react";

export default function SectionHeading({ eyebrow, title, intro, id, className = "" }) {
  const words = title.trim().split(/\s+/);
  const finalWord = words.pop();
  const leadingWords = words.join(" ");

  return (
    <div className={`section-heading${className ? ` ${className}` : ""}`}>

      <h2 id={id}>{leadingWords && `${leadingWords} `}<span className="heading-accent">{finalWord}</span></h2>
      {intro && <p className="section-intro">{intro}</p>}
    </div>
  );
}
