En-tête pilule flottant (verre clair, blur 16 + saturate 150 %) — une seule par page, fixe à 14px du haut.

```jsx
<Header active="travaux" onNavigate={go} onCta={openBooking} fixed />
<FilterChips value={filter} onChange={setFilter} />
```

- La pastille blanche glisse sous l'élément survolé (.42s cubic-bezier(.2,.85,.2,1)).
- Actif : graisse 500 + encre ; repos : 450 + #4c525f.
- Sous 1040px le site bascule sur un burger 44×44 + menu plein écran (non inclus ici).
