import React from "react";
import { FaCode, FaDatabase, FaLaptopCode, FaPuzzlePiece } from "react-icons/fa6";

const areas = [
  {
    title: "Frontend",
    detail: "Responsive interfaces with React, Angular, HTML and CSS.",
    Icon: FaLaptopCode,
  },
  {
    title: "Backend and APIs",
    detail: "Server-side applications and APIs with Node.js, Express and ASP.NET.",
    Icon: FaCode,
  },
  {
    title: "Databases",
    detail: "Working with MongoDB, SQL Server and MySQL.",
    Icon: FaDatabase,
  },
  {
    title: "Problem Solving",
    detail: "Data structures and algorithms, supported by 550+ solved problems.",
    Icon: FaPuzzlePiece,
  },
];

export default function WhatIDo() {
  return (
    <section className="public-section page-container" id="what-i-do" aria-labelledby="what-i-do-title">
      <div className="public-section-heading">
        <p className="public-eyebrow">HOW I CAN HELP</p>
        <h2 id="what-i-do-title">What I <span>Do</span></h2>
      </div>
      <div className="public-service-grid">
        {areas.map(({ title, detail, Icon }, index) => (
          <article className="public-service-card" key={title}>
            <div className="public-service-card-top">
              <span className="public-card-index">0{index + 1}</span>
              <Icon aria-hidden="true" />
            </div>
            <h3>{title}</h3>
            <p>{detail}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
