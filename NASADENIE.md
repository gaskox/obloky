# Nasadenie na Netlify (bez nahrávania ručne)

Projekt: obloky-sk-nahlad (site id 008f4c04-8dcb-4536-a595-4c51c62f8d81), adresa https://obloky-sk-nahlad.netlify.app (súkromná, vyžaduje prihlásenie do tímu).

Nasadenie robí Claude cez Netlify konektor: požiada o príkaz `npx @netlify/mcp@latest --site-id ... --proxy-path ...` a spustí ho v tomto priečinku s Node z `~/.local/node/bin` (Node 22.23.4).
Príkaz sa generuje vždy nový (token v ňom vyprší), preto ho nikde neukladaj.
