import { common, type Entry } from "./dict/common";
import { auth } from "./dict/auth";
import { arena } from "./dict/arena";
import { coach } from "./dict/coach";
import { coach2 } from "./dict/coach2";
import { coach3 } from "./dict/coach3";
import { variety } from "./dict/variety";
import { words } from "./dict/words";
import { mist } from "./dict/mistakes";

// Every text on the website lives here as [English, Bangla].
export const D: Record<string, Entry> = { ...common, ...auth, ...arena, ...coach, ...coach2, ...coach3, ...variety, ...words, ...mist };
