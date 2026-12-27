import React from "react";
import {
  FaEnvelope,
  FaGithub,
  FaInstagram,
  FaLinkedin,
  FaXTwitter,
} from "react-icons/fa6";
import {
  SiCodechef,
  SiGeeksforgeeks,
  SiHackerrank,
  SiLeetcode,
} from "react-icons/si";
import { portfolio } from "../data/portfolio";

const icons = {
  github: FaGithub,
  linkedin: FaLinkedin,
  leetcode: SiLeetcode,
  geeksforgeeks: SiGeeksforgeeks,
  codechef: SiCodechef,
  hackerrank: SiHackerrank,
  instagram: FaInstagram,
  x: FaXTwitter,
  email: FaEnvelope,
};

export default function SocialLinks({ className = "" }) {
  return (
    <div className={className} aria-label="Social links">
      {portfolio.identity.socialLinks.filter(({ url }) => url).map(({ name, url, icon }) => {
        const Icon = icons[icon];
        if (!Icon) return null;
        const external = url.startsWith("http");
        return (
          <a
            className="public-social-link"
            href={url}
            key={name}
            aria-label={name}
            target={external ? "_blank" : undefined}
            rel={external ? "noopener noreferrer me" : undefined}
          >
            <Icon aria-hidden="true" />
            <span>{name}</span>
          </a>
        );
      })}
    </div>
  );
}
