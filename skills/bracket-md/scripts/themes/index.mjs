// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import arena from './arena.mjs';
import club from './club.mjs';
import neon from './neon.mjs';
import chalk from './chalk.mjs';
import bake from './bake.mjs';

export const THEMES = Object.fromEntries([arena, club, neon, chalk, bake].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'arena';
