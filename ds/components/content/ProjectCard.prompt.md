Carte projet de la grille Réalisations (12 colonnes, ratios alternés 16/9 et 9/13) et carte Services (3 de front).

```jsx
<ProjectCard num="01" client="Fedpol" kind="Campagne d'impact" desc="Dans la tête des complotistes." metric="+38% de complétion" ratio="16 / 9" img="assets/projets/fedpol-duo.jpg" />
<ServiceCard index="01" tint="play" title="Production de contenu audiovisuel social-first" text="…" tags="Information · Divertissement" />
```

- Survol carte projet : scale .985 du média. Survol Services : translateY −6px + flou 16px du visuel.
- Le visuel Services réel est un objet en verre 3D (`assets/scripts/glass-obj.js`, shapes play/social/chat).
