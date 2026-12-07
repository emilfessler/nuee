Logotype « nuée » — irisé animé dans l'en-tête, blanc sur le pied de page sombre, ardoise ailleurs.

```jsx
<Wordmark variant="iridescent" height={22} />
<Wordmark variant="white" height={34} />
```

- `iridescent` : masque PNG + `--grad-iris` + `gradSlide 7s`. Un seul par page.
- Ne jamais redessiner le logo ; les PNG sont dans `assets/nuee-wordmark-*.png`.
