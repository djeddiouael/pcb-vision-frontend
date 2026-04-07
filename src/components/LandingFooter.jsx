import { Mail, Shield, Activity } from "lucide-react";
import "./LandingFooter.css";

const socialLinks = [
  { label: "Email", href: "#", icon: Mail },
  { label: "Security", href: "#", icon: Shield },
  { label: "Status", href: "#", icon: Activity },
];

export default function LandingFooter({ copyrightText, footerLinks }) {
  return (
    <footer className="landing-footer border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {copyrightText}
        </p>
        <div className="flex flex-wrap items-center gap-4">
          {footerLinks.map((link) => (
            <a key={link.label} href={link.href} className="text-sm text-slate-500 transition hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100">
              {link.label}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {socialLinks.map((social) => (
            <a
              key={social.label}
              href={social.href}
              aria-label={social.label}
              className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-slate-900 dark:hover:text-slate-100"
            >
              <social.icon className="h-4 w-4" />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
