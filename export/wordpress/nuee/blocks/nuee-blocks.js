/* Sections nuée : blocs de la page projet. Aperçu fidèle au site dans l'éditeur,
   textes modifiables directement dans l'aperçu, réglages (images, liens, formats) dans la barre latérale.
   Sans compilation (wp.element.createElement). Le rendu public est assuré par le site nuée. */
(function (wp) {
  var el = wp.element.createElement, Fragment = wp.element.Fragment;
  var be = wp.blockEditor, C = wp.components;
  var useBlockProps = be.useBlockProps, MediaUpload = be.MediaUpload, MediaUploadCheck = be.MediaUploadCheck;
  var RichText = be.RichText, InspectorControls = be.InspectorControls, BlockControls = be.BlockControls;
  var PanelBody = C.PanelBody, TextControl = C.TextControl, TextareaControl = C.TextareaControl, Button = C.Button, SelectControl = C.SelectControl, ToolbarGroup = C.ToolbarGroup, ToolbarButton = C.ToolbarButton;
  var useSelect = wp.data.useSelect;
  var THEME = (window.NUEE_EDITOR && window.NUEE_EDITOR.theme) || '';

  // ---------- utilitaires
  function useImg(id, size) {
    return useSelect(function (s) {
      if (!id) return '';
      var m = s('core').getMedia(id);
      if (!m) return '';
      var sz = m.media_details && m.media_details.sizes;
      return (sz && sz[size || 'large'] && sz[size || 'large'].source_url) || m.source_url || '';
    }, [id, size]);
  }
  function Img(p) { var u = useImg(p.id, p.size); return u ? el('img', { src: u, alt: '' }) : null; }
  function Pick(p) {
    return el(MediaUploadCheck, null, el(MediaUpload, {
      onSelect: function (m) { p.onChange(p.multiple ? m.map(function (x) { return x.id; }) : m.id); },
      allowedTypes: p.types || ['image'], multiple: p.multiple ? 'add' : false, gallery: !!p.multiple, value: p.value,
      render: function (o) { return p.render ? p.render(o.open) : el(Button, { variant: p.primary ? 'primary' : 'secondary', onClick: o.open, style: { marginBottom: 8 } }, p.label); }
    }));
  }
  // zone image cliquable dans l'aperçu
  function MediaBox(p) {
    var u = useImg(p.id, p.size);
    return el(Pick, { value: p.id, types: p.types, onChange: p.onChange, render: function (open) {
      return el('div', { className: 'nb__media ' + (p.className || ''), style: p.style, onClick: p.selected ? open : undefined, title: p.selected ? 'Cliquer pour changer' : '' },
        u ? el('img', { src: u, alt: '' }) : el('div', { className: 'nb__empty' }, el('span', null, p.hint || 'Image'), el(Button, { variant: 'secondary', onClick: open }, 'Choisir')));
    } });
  }
  function Txt(p) {
    return el(RichText, { tagName: p.tag || 'div', className: p.className, value: p.value, allowedFormats: [], disableLineBreaks: !p.multiline, placeholder: p.placeholder, onChange: p.onChange, preserveWhiteSpace: !!p.multiline });
  }
  var lines = function (s) { return String(s || '').split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean); };
  function Label(a, set, def) {
    return el(Txt, { className: 'nb__label', value: a.label, placeholder: def || 'Petit titre (facultatif)', onChange: function (v) { set({ label: v }); } });
  }
  function Tag(t) { return el('span', { className: 'nb__tag' }, t); }

  function reg(name, title, icon, desc, attrs, edit, example) {
    wp.blocks.registerBlockType('nuee/' + name, {
      apiVersion: 3, title: title, category: 'nuee', icon: icon, description: desc, attributes: attrs,
      supports: { html: false, reusable: false, customClassName: false, className: false },
      example: example ? { attributes: example } : undefined,
      edit: edit, save: function () { return null; }
    });
  }
  var S = { type: 'string', default: '' }, N = { type: 'number', default: 0 }, A = { type: 'array', default: [] };

  // ---------- Introduction
  reg('intro', 'Introduction', 'editor-paragraph', 'Grande phrase d’ouverture, sous l’image du haut.', { texte: S }, function (p) {
    var a = p.attributes;
    var acf = useSelect(function (s) { var e = s('core/editor'); return (e && e.getEditedPostAttribute && e.getEditedPostAttribute('acf')) || {}; }, []);
    return el('section', useBlockProps({ className: 'nb' }), Tag('Introduction'),
      el('div', { className: 'nb__in' },
        el(Txt, { tag: 'p', className: 'nb__lead', value: a.texte, placeholder: 'Une phrase qui résume le projet…', onChange: function (v) { p.setAttributes({ texte: v }); } }),
        el('div', { className: 'nb__meta' },
          el('div', null, el('div', { className: 'nb__label' }, 'Format'), el('div', { className: 'nb__pills' }, el('span', { className: 'nb__pill nb__pill--line' + (acf.type_projet ? '' : ' nb__placeholder') }, acf.type_projet || 'Type de projet (onglet Carte)'))),
          el('div', null, el('div', { className: 'nb__label' }, 'Client'), el('div', { className: 'nb__p' + (acf.client ? '' : ' nb__placeholder'), style: { fontSize: 'var(--n-lead)', color: acf.client ? 'var(--n-ink)' : null } }, acf.client || 'Client (onglet Carte)')))));
  }, { texte: 'Un format culturel digital-first qui condense expertise, storytelling et divertissement.' });

  // ---------- Le défi
  reg('defi', 'Le défi', 'flag', 'Grand titre, approche, objectif et étiquettes.', { label: S, titre: S, approche: S, objectif: S, points: S }, function (p) {
    var a = p.attributes, set = p.setAttributes;
    return el(Fragment, null,
      el(InspectorControls, null, el(PanelBody, { title: 'Étiquettes' },
        el(TextareaControl, { label: 'Une étiquette par ligne', rows: 6, value: a.points, onChange: function (v) { set({ points: v }); } }))),
      el('section', useBlockProps({ className: 'nb nb--white' }), Tag('Le défi'),
        el('div', { className: 'nb__in' }, Label(a, set, 'Le défi'),
          el('div', { className: 'nb__cols' },
            el(Txt, { tag: 'h2', className: 'nb__h2', value: a.titre, placeholder: 'Le grand titre du défi…', onChange: function (v) { set({ titre: v }); } }),
            el('div', { className: 'nb__stack' },
              el('div', { className: 'nb__p' }, el('strong', null, 'Notre approche. '), el(Txt, { tag: 'span', value: a.approche, placeholder: 'Comment nous avons traité le sujet…', onChange: function (v) { set({ approche: v }); } })),
              el('div', { className: 'nb__p' }, el('strong', null, 'L’objectif. '), el(Txt, { tag: 'span', value: a.objectif, placeholder: 'Ce que le client voulait obtenir…', onChange: function (v) { set({ objectif: v }); } })),
              el('div', { className: 'nb__pills', style: { marginTop: 6 } },
                lines(a.points).length ? lines(a.points).map(function (t, i) { return el('span', { key: i, className: 'nb__pill' }, t); })
                  : el('span', { className: 'nb__pill nb__placeholder' }, 'Étiquettes : barre latérale →')))))));
  });

  // ---------- Texte
  reg('texte', 'Texte', 'text', 'Un titre à gauche, un paragraphe à droite.', { label: S, titre: S, texte: S, fond: { type: 'string', default: 'clair' } }, function (p) {
    var a = p.attributes, set = p.setAttributes;
    return el(Fragment, null,
      el(InspectorControls, null, el(PanelBody, { title: 'Réglages' },
        el(SelectControl, { label: 'Fond', value: a.fond, options: [{ label: 'Clair (comme la page)', value: 'clair' }, { label: 'Blanc', value: 'blanc' }], onChange: function (v) { set({ fond: v }); } }))),
      el('section', useBlockProps({ className: 'nb' + (a.fond === 'blanc' ? ' nb--white' : '') }), Tag('Texte'),
        el('div', { className: 'nb__in' }, Label(a, set),
          el('div', { className: 'nb__cols' },
            el(Txt, { tag: 'h2', className: 'nb__h2', value: a.titre, placeholder: 'Titre…', onChange: function (v) { set({ titre: v }); } }),
            el(Txt, { tag: 'p', className: 'nb__p', multiline: true, value: a.texte, placeholder: 'Paragraphe…', onChange: function (v) { set({ texte: v }); } })))));
  });

  // ---------- Image pleine largeur
  reg('image', 'Image pleine largeur', 'format-image', 'Bandeau panoramique bord à bord (21:9, 2560 px conseillé).', { image: N }, function (p) {
    var a = p.attributes, set = p.setAttributes;
    return el(Fragment, null,
      el(BlockControls, null, el(ToolbarGroup, null, el(Pick, { value: a.image, onChange: function (v) { set({ image: v }); }, render: function (open) { return el(ToolbarButton, { icon: 'format-image', label: 'Changer l’image', onClick: open }); } }))),
      el('section', useBlockProps({ className: 'nb nb--flush' }), Tag('Image pleine largeur'),
        el(MediaBox, { id: a.image, size: 'large', className: 'nb__media--bleed', selected: p.isSelected, hint: 'Bandeau panoramique (21:9)', onChange: function (v) { set({ image: v }); } })));
  });

  // ---------- Deux images
  reg('duo', 'Deux images', 'images-alt2', 'Deux images côte à côte.', { images: A, format: { type: 'string', default: 'paysage' } }, function (p) {
    var a = p.attributes, set = p.setAttributes, ratio = a.format === 'portrait' ? '4 / 5' : '4 / 3';
    var setAt = function (i, id) { var n = a.images.slice(0, 2); while (n.length < 2) n.push(0); n[i] = id; set({ images: n }); };
    return el(Fragment, null,
      el(InspectorControls, null, el(PanelBody, { title: 'Réglages' },
        el(SelectControl, { label: 'Format', value: a.format, options: [{ label: 'Paysage', value: 'paysage' }, { label: 'Portrait', value: 'portrait' }], onChange: function (v) { set({ format: v }); } }))),
      el('section', useBlockProps({ className: 'nb nb--bottom', }), Tag('Deux images'),
        el('div', { className: 'nb__in nb__duo' }, [0, 1].map(function (i) {
          return el(MediaBox, { key: i, id: a.images[i] || 0, size: 'large', style: { aspectRatio: ratio }, selected: p.isSelected, hint: 'Image ' + (i + 1), onChange: function (id) { setAt(i, id); } });
        }))));
  });

  // ---------- Résultats
  reg('resultats', 'Résultats', 'chart-line', 'Chaque ligne devient une carte.', { label: S, items: S }, function (p) {
    var a = p.attributes, set = p.setAttributes, it = lines(a.items);
    return el(Fragment, null,
      el(InspectorControls, null, el(PanelBody, { title: 'Résultats' },
        el(TextareaControl, { label: 'Un résultat par ligne', rows: 6, value: a.items, onChange: function (v) { set({ items: v }); } }))),
      el('section', useBlockProps({ className: 'nb' }), Tag('Résultats'),
        el('div', { className: 'nb__in' }, Label(a, set, 'Résultats'),
          el('div', { className: 'nb__cards' }, (it.length ? it : ['Premier résultat', 'Deuxième résultat', 'Troisième résultat']).map(function (t, i) {
            return el('div', { key: i, className: 'nb__card' }, el('div', { className: 'nb__card-t' + (it.length ? '' : ' nb__placeholder') }, t));
          })),
          !it.length ? el('p', { className: 'nb__p nb__placeholder', style: { marginTop: 14 } }, 'Saisissez les résultats dans la barre latérale →') : null)));
  });

  // ---------- Chiffres clés : 3 cartes, chacune masquable, et la section entière masquable
  reg('chiffres', 'Chiffres clés', 'performance', 'Trois cartes : un chiffre (ou un mot fort) et sa légende. Chaque carte peut être masquée.', { label: S, titre: S, masque: { type: 'boolean', default: false }, items: { type: 'array', default: [{ v: '', l: '' }, { v: '', l: '' }, { v: '', l: '' }] } }, function (p) {
    var a = p.attributes, set = p.setAttributes, items = (a.items || []).slice(0, 3);
    while (items.length < 3) items.push({ v: '', l: '' });
    var up = function (i, k, v) { var n = items.map(function (x) { return Object.assign({}, x); }); n[i][k] = v; set({ items: n }); };
    var Toggle = C.ToggleControl;
    return el(Fragment, null,
      el(InspectorControls, null, el(PanelBody, { title: 'Affichage' },
        el(Toggle, { label: 'Masquer toute la section', checked: !!a.masque, onChange: function (v) { set({ masque: v }); } }),
        items.map(function (it, i) { return el(Toggle, { key: i, label: 'Afficher le chiffre ' + (i + 1), checked: !it.off, disabled: !!a.masque, onChange: function (v) { up(i, 'off', !v); } }); }),
        el('p', { style: { fontSize: 12, color: '#757575', margin: 0 } }, 'Une carte vide n’apparaît pas sur le site.'))),
      el('section', useBlockProps({ className: 'nb', style: a.masque ? { opacity: 0.45 } : null }), Tag(a.masque ? 'Chiffres clés — section masquée' : 'Chiffres clés'),
        el('div', { className: 'nb__in' }, Label(a, set),
          el(Txt, { tag: 'h2', className: 'nb__h2', value: a.titre, placeholder: 'Titre (facultatif)…', onChange: function (v) { set({ titre: v }); } }),
          el('div', { className: 'nb__cards', style: { marginTop: 'clamp(34px, 6vh, 64px)' } }, items.map(function (it, i) {
            return el('div', { key: i, className: 'nb__card', style: it.off ? { opacity: 0.35 } : (!it.v && !it.l ? { opacity: 0.6 } : null) },
              el(Txt, { className: 'nb__num', value: it.v, placeholder: '+120', onChange: function (v) { up(i, 'v', v); } }),
              el(Txt, { className: 'nb__cap', value: it.l, placeholder: 'Légende', onChange: function (v) { up(i, 'l', v); } }),
              el(Button, { variant: 'link', onClick: function () { up(i, 'off', !it.off); }, style: { marginTop: 10, alignSelf: 'flex-start', fontSize: 12 } }, it.off ? 'Afficher ce chiffre' : 'Masquer ce chiffre'));
          })))));
  });

  // ---------- Vidéo YouTube / Vimeo
  reg('video', 'Vidéo horizontale (16:9)', 'video-alt3', 'Fichier MP4 ou lien YouTube / Vimeo, avec image d’aperçu.', { label: S, url: S, fichier: N, apercu: N }, function (p) {
    var a = p.attributes, set = p.setAttributes;
    var y = (a.url || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{6,})/);
    var own = useImg(a.apercu, 'large');
    var poster = own || (y ? 'https://i.ytimg.com/vi/' + y[1] + '/maxresdefault.jpg' : '');
    return el(Fragment, null,
      el(InspectorControls, null, el(PanelBody, { title: 'Vidéo' },
        el(Pick, { label: a.fichier ? 'Changer le fichier MP4' : 'Choisir un fichier MP4 (16:9)', types: ['video'], value: a.fichier, onChange: function (id) { set({ fichier: id }); } }),
        a.fichier ? el(Button, { variant: 'link', isDestructive: true, onClick: function () { set({ fichier: 0 }); } }, 'Retirer le MP4') : null,
        el(TextControl, { label: 'ou lien YouTube / Vimeo', type: 'url', placeholder: 'https://www.youtube.com/watch?v=…', value: a.url, onChange: function (v) { set({ url: v }); } }),
        el(Pick, { label: a.apercu ? 'Changer l’image d’aperçu' : 'Image d’aperçu (facultatif)', value: a.apercu, onChange: function (v) { set({ apercu: v }); } }),
        a.apercu ? el(Button, { variant: 'link', isDestructive: true, onClick: function () { set({ apercu: 0 }); } }, 'Retirer l’aperçu') : null)),
      el('section', useBlockProps({ className: 'nb nb--bottom', }), Tag('Vidéo'),
        el('div', { className: 'nb__in' }, Label(a, set, 'La vidéo'),
          el('div', { className: 'nb__media nb__video' },
            poster ? el('img', { src: poster, alt: '' }) : null,
            poster ? el('span', { className: 'nb__play' }) : el('div', { className: 'nb__empty', style: { color: '#c8ccd8' } }, 'Collez le lien de la vidéo dans la barre latérale →')))));
  });

  // ---------- Vidéos verticales (iPhone)
  function Phone(p) {
    var u = useImg(p.v.apercu, 'large');
    var mp4 = useSelect(function (s) { var m = p.v.fichier && s('core').getMedia(p.v.fichier); return m ? m.source_url : ''; }, [p.v.fichier]) || (!p.v.fichier && p.v.url) || '';
    var y = (p.v.short || '').match(/(?:shorts\/|youtu\.be\/|watch\?v=)([\w-]{6,})/);
    var src = u || p.v.apercuUrl || (y ? 'https://i.ytimg.com/vi/' + y[1] + '/oar2.jpg' : '');
    var has = p.v.fichier || p.v.url || p.v.short;
    return el('div', { className: 'nb__phone', style: has ? null : { opacity: 0.45 } },
      el('div', { className: 'nb__phone-screen' }, src ? el('img', { src: src, alt: '' }) : (mp4 ? el('video', { src: mp4 + '#t=0.5', muted: true, playsInline: true, preload: 'metadata', style: { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' } }) : null)),
      THEME ? el('img', { className: 'nb__phone-frame', src: THEME + '/assets/iphone-frame.png', alt: '' }) : null,
      el('span', { className: 'nb__phone-badge' }, has ? (p.v.fichier ? 'MP4' : p.v.url ? 'MP4 (adresse)' : 'YouTube Short') : 'Vidéo ' + (p.i + 1) + ' — vide'));
  }
  reg('verticales', 'Vidéos verticales (iPhone)', 'smartphone', 'Jusqu’à 3 vidéos affichées dans un iPhone.', { label: S, videos: { type: 'array', default: [{}, {}, {}] }, lien: S }, function (p) {
    var a = p.attributes, set = p.setAttributes, vids = a.videos.slice();
    while (vids.length < 3) vids.push({});
    var up = function (i, patch) { var n = vids.map(function (x) { return Object.assign({}, x); }); Object.assign(n[i], patch); set({ videos: n }); };
    var shown = vids.map(function (v, i) { return { v: v, i: i }; }).filter(function (o) { return o.v.fichier || o.v.url || o.v.short || p.isSelected; });
    return el(Fragment, null,
      el(InspectorControls, null,
        vids.map(function (v, i) {
          return el(PanelBody, { key: i, title: 'Vidéo ' + (i + 1) + (v.fichier || v.url || v.short ? ' ✓' : ''), initialOpen: i === 0 },
            el(Pick, { label: v.fichier ? 'Changer le fichier MP4' : 'Choisir un fichier MP4', types: ['video'], value: v.fichier, onChange: function (id) { up(i, { fichier: id, short: '', url: '' }); } }),
            v.fichier ? el(Button, { variant: 'link', isDestructive: true, onClick: function () { up(i, { fichier: 0 }); } }, 'Retirer le MP4') : null,
            v.fichier ? null : el(TextControl, { label: 'ou adresse d’un MP4 (https://…)', type: 'url', value: v.url || '', onChange: function (s) { up(i, { url: s }); } }),
            el(TextControl, { label: 'ou lien YouTube Short', type: 'url', value: v.short || '', onChange: function (s) { up(i, { short: s }); } }),
            el(Pick, { label: v.apercu ? 'Changer l’image d’aperçu' : 'Image d’aperçu', value: v.apercu, onChange: function (id) { up(i, { apercu: id }); } }),
            v.apercu ? null : el(TextControl, { label: 'ou adresse de l’image d’aperçu', type: 'url', value: v.apercuUrl || '', onChange: function (s) { up(i, { apercuUrl: s }); } }));
        }),
        el(PanelBody, { title: 'Lien « voir sur le réseau »' }, el(TextControl, { label: 'Lien (facultatif)', type: 'url', placeholder: 'https://www.instagram.com/…', value: a.lien, onChange: function (v) { set({ lien: v }); } }))),
      el('section', useBlockProps({ className: 'nb nb--bottom', style: { paddingLeft: 0, paddingRight: 0 } }), Tag('Vidéos verticales'),
        el('div', { className: 'nb__in', style: { padding: '0 clamp(20px, 5vw, 64px)' } }, Label(a, set, 'La vidéo / Les vidéos')),
        el('div', { style: { background: '#fff' } },
          el('div', { className: 'nb__phones', style: a.lien ? { paddingBottom: 20 } : null }, shown.length ? shown.map(function (o) { return el(Phone, { key: o.i, v: o.v, i: o.i }); })
            : el('p', { className: 'nb__p nb__placeholder' }, 'Ajoutez les vidéos dans la barre latérale →')),
          a.lien ? el('span', { className: 'nb__link', style: { margin: 0, paddingBottom: 'clamp(40px, 7vh, 90px)' } }, 'Voir la publication ↗') : null)));
  });

  // ---------- Galerie défilante (statique dans l'éditeur)
  function Thumb(p) { var u = useImg(p.id, 'medium_large'); return el('div', { className: 'nb__media', style: { aspectRatio: p.ratio } }, u ? el('img', { src: u, alt: '' }) : null); }
  reg('galerie', 'Galerie défilante', 'format-gallery', 'Images qui défilent en continu sur le site.', { label: S, images: A, format: { type: 'string', default: 'paysage' } }, function (p) {
    var a = p.attributes, set = p.setAttributes, ratio = a.format === 'portrait' ? '9 / 16' : '16 / 9';
    return el(Fragment, null,
      el(BlockControls, null, el(ToolbarGroup, null, el(Pick, { multiple: true, value: a.images, onChange: function (v) { set({ images: v }); }, render: function (open) { return el(ToolbarButton, { icon: 'format-gallery', label: 'Modifier la galerie', onClick: open }); } }))),
      el(InspectorControls, null, el(PanelBody, { title: 'Galerie' },
        el(Pick, { primary: !a.images.length, label: a.images.length ? 'Modifier la galerie (' + a.images.length + ')' : 'Choisir les images', multiple: true, value: a.images, onChange: function (v) { set({ images: v }); } }),
        el(SelectControl, { label: 'Format des images', value: a.format, options: [{ label: 'Paysage', value: 'paysage' }, { label: 'Portrait (vertical)', value: 'portrait' }], onChange: function (v) { set({ format: v }); } }),
        el('p', { style: { fontSize: 12, color: '#757575' } }, 'Dans la médiathèque, glissez les images pour changer leur ordre.'))),
      el('section', useBlockProps({ className: 'nb nb--bottom', style: { paddingLeft: 0, paddingRight: 0, overflow: 'hidden' } }), Tag('Galerie défilante'),
        el('div', { className: 'nb__in', style: { padding: '0 clamp(20px, 5vw, 64px)' } }, Label(a, set, 'Images')),
        a.images.length ? el('div', { className: 'nb__strip' + (a.format === 'portrait' ? ' nb__strip--portrait' : '') }, a.images.map(function (id) { return el(Thumb, { key: id, id: id, ratio: ratio }); }))
          : el('div', { className: 'nb__strip' }, [0, 1, 2].map(function (i) { return el('div', { key: i, className: 'nb__media', style: { aspectRatio: ratio } }, i === 0 ? el('div', { className: 'nb__empty' }, el(Pick, { primary: true, label: 'Choisir les images', multiple: true, value: a.images, onChange: function (v) { set({ images: v }); } })) : null); }))));
  });
})(window.wp);
