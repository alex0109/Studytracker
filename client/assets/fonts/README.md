# Fonts of share card images

PT Serif by ParaType (`PT_Serif-Web-Regular.ttf`, `PT_Serif-Web-Bold.ttf`), from
https://github.com/google/fonts/tree/main/ofl/ptserif, under the SIL Open Font License 1.1.
Read from disk by `app/api/cards/[slug]/image/route.tsx` (next/og takes ttf, otf or woff, not woff2);
it covers Cyrillic and the Norwegian æ, ø, å.
