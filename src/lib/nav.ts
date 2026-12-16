import { ClipboardCheck, BookOpen, Home, MessagesSquare, Swords, type LucideIcon } from "lucide-react";

export type NavItem = { href: string; key: string; descKey: string; icon: LucideIcon };

export const NAV: NavItem[] = [
  { href: "/dashboard", key: "nav.home", descKey: "nav.homeD", icon: Home },
  { href: "/coach", key: "nav.coach", descKey: "nav.coachD", icon: MessagesSquare },
  { href: "/arena", key: "nav.arena", descKey: "nav.arenaD", icon: Swords },
  { href: "/words", key: "nav.words", descKey: "nav.wordsD", icon: BookOpen },
  { href: "/mistakes", key: "nav.mistakes", descKey: "nav.mistakesD", icon: ClipboardCheck },
];
