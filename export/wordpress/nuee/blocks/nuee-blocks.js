/* Sections nuée : blocs de la page projet. Aperçu fidèle au site dans l'éditeur,
   en-tête, textes, étiquettes et chiffres modifiables sur place ; vidéos, liens et formats dans la barre latérale.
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
  function Pick(p) {
    return el(MediaUploadCheck, null, el(MediaUpload, {
      onSelect: function (m) { p.onChange(p.multiple ? m.map(function (x) { return x.id; }) : m.id); },
      allowedTypes: p.types || ['image'], multiple: p.multiple ? 'add' : false, gallery: !!p.multiple, value: p.value,
      render: function (o) { return p.render ? p.render(o.open) : el(Button, { variant: p.primary ? 'primary' : 'secondary', onClick: o.open, style: { marginBottom: 8 } }, p.label); }
    }));
  }
  // champs de l'en-tête et de la carte (ACF) : on n'envoie que ce qui a changé
  var HEAD = ['client', 'type_projet', 'categorie', 'image_carte', 'image_entete', 'cadrage_entete'];
  function useHead() {
    return useSelect(function (s) {
      var e = s('core/editor'), cur = (e && e.getCurrentPostAttribute && e.getCurrentPostAttribute('acf')) || {}, ed = (e && e.getPostEdits && e.getPostEdits().acf) || {}, o = {};
      HEAD.forEach(function (k) { o[k] = k in ed ? ed[k] : cur[k]; });
      return o;
    }, []);
  }
  var sendTimer;
  function setHead(patch) {
    var e = wp.data.select('core/editor'), ed = Object.assign({}, e.getPostEdits().acf, patch);
    wp.data.dispatch('core/editor').editPost({ acf: ed });
    // l'aperçu dans un nouvel onglet suit aussi ces champs, sans rien enregistrer sur le site
    var N = window.NUEE_EDITOR || {};
    if (!N.ajax) return;
    clearTimeout(sendTimer);
    sendTimer = setTimeout(function () {
      var fd = new FormData();
      fd.append('action', 'nuee_apercu'); fd.append('nonce', N.nonce); fd.append('post', e.getCurrentPostId()); fd.append('champs', JSON.stringify(ed));
      fetch(N.ajax, { method: 'POST', body: fd, credentials: 'same-origin' }).catch(function () {});
    }, 500);
  }
  function useHeroImg() { var h = useHead(); return useImg(h.image_entete || h.image_carte, 'full'); }
  // zone image cliquable dans l'aperçu
  function MediaBox(p) {
    var u = useImg(p.id, p.size);
    return el(Pick, { value: p.id, types: p.types, onChange: p.onChange, render: function (open) {
      return el('div', { className: 'nb__media ' + (p.className || ''), style: p.style, onClick: p.selected ? open : undefined, title: p.selected ? 'Cliquer pour changer' : '' },
        u ? (p.tall ? el('div', { className: 'nb__tall' }, el('img', { src: u, alt: '' })) : el('img', { src: u, alt: '' })) : el('div', { className: 'nb__empty' }, el('span', null, p.hint || 'Image'), el(Button, { variant: 'secondary', onClick: open }, 'Choisir')));
    } });
  }
  // le site affiche du texte brut : on convertit pour qu'un « & » reste un « & »
  var enc = function (v) { return String(v || '').replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
  var dec = function (v) { return String(v || '').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, '\u00a0').replace(/&amp;/g, '&'); };
  function Txt(p) {
    return el(RichText, { tagName: p.tag || 'div', className: p.className, value: enc(p.value), allowedFormats: [], disableLineBreaks: !p.multiline, placeholder: p.placeholder, onChange: function (v) { p.onChange(dec(v)); }, preserveWhiteSpace: !!p.multiline });
  }
  var lines = function (s) { return String(s || '').split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean); };
  // liste modifiable sur place (étiquettes, résultats) : Entrée ajoute, × retire
  function List(p) {
    var box = wp.element.useRef(null);
    var raw = String(p.value || '').split(/\r?\n/); if (raw.length === 1 && !raw[0]) raw = [];
    var items = raw.map(function (t, i) { return { t: t, i: i }; });
    if (!p.selected) items = items.filter(function (x) { return x.t.trim(); });
    var save = function (n) { p.onChange(n.join('\n')); };
    var add = function (at) {
      var n = raw.slice(); n.splice(at, 0, n.length ? '' : ' '); save(n);
      setTimeout(function () { var f = box.current && box.current.querySelectorAll('[contenteditable]')[at]; if (f) f.focus(); }, 60);
    };
    return el('div', { className: p.className, ref: box }, items.map(function (x) {
      return el('div', { key: x.i, className: p.itemClass + ' nb__item', onKeyDownCapture: function (e) { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); add(x.i + 1); } } },
        el(Txt, { tag: 'div', className: p.textClass, value: x.t, placeholder: p.placeholder, onChange: function (v) { var n = raw.slice(); n[x.i] = v.replace(/\n/g, ' '); save(n); } }),
        p.selected ? el('button', { type: 'button', className: 'nb__x', 'aria-label': 'Retirer', title: 'Retirer', onClick: function () { save(raw.filter(function (_, k) { return k !== x.i; })); } }, '×') : null);
    }), p.selected || !items.length ? el('button', { type: 'button', className: 'nb__add', onClick: function () { add(raw.length); } }, p.addLabel) : null);
  }
  // sans texte : le site affiche le titre par défaut, ou rien. Le champ vide n'apparaît que si la section est sélectionnée.
  function Label(a, set, def, selected) {
    if (!a.label && !def && !selected) return null;
    return el(Txt, { className: 'nb__label' + (def ? ' nb__label--def' : ''), value: a.label, placeholder: def || 'Petit titre (facultatif)', onChange: function (v) { set({ label: v }); } });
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
    var acf = useHead();
    return el('section', useBlockProps({ className: 'nb' }), Tag('Introduction'),
      el('div', { className: 'nb__in' },
        el(Txt, { tag: 'p', className: 'nb__lead', value: a.texte, placeholder: 'Une phrase qui résume le projet…', onChange: function (v) { p.setAttributes({ texte: v }); } }),
        el('div', { className: 'nb__meta' },
          el('div', null, el('div', { className: 'nb__label' }, 'Format'), el('div', { className: 'nb__pills' }, el('div', { className: 'nb__pill nb__pill--line' }, el(Txt, { value: acf.type_projet, placeholder: 'Type de projet', onChange: function (v) { setHead({ type_projet: v }); } })))),
          el('div', null, el('div', { className: 'nb__label' }, 'Client'), el(Txt, { className: 'nb__client', value: acf.client, placeholder: 'Nom du client', onChange: function (v) { setHead({ client: v }); } })))));
  }, { texte: 'Un format culturel digital-first qui condense expertise, storytelling et divertissement.' });

  // ---------- Le défi
  reg('defi', 'Le défi', 'flag', 'Grand titre, approche, objectif et étiquettes.', { label: S, titre: S, approche: S, objectif: S, points: S }, function (p) {
    var a = p.attributes, set = p.setAttributes;
    var on = p.isSelected;
    return el('section', useBlockProps({ className: 'nb nb--white' }), Tag('Le défi'),
      el('div', { className: 'nb__in' }, Label(a, set, 'Le défi', on),
        el('div', { className: 'nb__cols' },
          el(Txt, { tag: 'h2', className: 'nb__h2', value: a.titre, placeholder: 'Le grand titre du défi…', onChange: function (v) { set({ titre: v }); } }),
          el('div', { className: 'nb__stack' },
            a.approche || on ? el('div', { className: 'nb__p' }, el('strong', null, 'Notre approche. '), el(Txt, { tag: 'span', value: a.approche, placeholder: 'Comment nous avons traité le sujet…', onChange: function (v) { set({ approche: v }); } })) : null,
            a.objectif || on ? el('div', { className: 'nb__p' }, el('strong', null, 'L’objectif. '), el(Txt, { tag: 'span', value: a.objectif, placeholder: 'Ce que le client voulait obtenir…', onChange: function (v) { set({ objectif: v }); } })) : null,
            lines(a.points).length || on ? el(List, { className: 'nb__pills nb__pills--defi', itemClass: 'nb__pill', value: a.points, selected: on, placeholder: 'Étiquette', addLabel: '+ Étiquette', onChange: function (v) { set({ points: v }); } }) : null))));
  });

  // ---------- Texte
  reg('texte', 'Texte', 'text', 'Un titre à gauche, un paragraphe à droite.', { label: S, titre: S, texte: S, fond: { type: 'string', default: 'clair' } }, function (p) {
    var a = p.attributes, set = p.setAttributes;
    return el(Fragment, null,
      el(InspectorControls, null, el(PanelBody, { title: 'Réglages' },
        el(SelectControl, { label: 'Fond', value: a.fond, options: [{ label: 'Clair (comme la page)', value: 'clair' }, { label: 'Blanc', value: 'blanc' }], onChange: function (v) { set({ fond: v }); } }))),
      el('section', useBlockProps({ className: 'nb' + (a.fond === 'blanc' ? ' nb--white' : '') }), Tag('Texte'),
        el('div', { className: 'nb__in' }, Label(a, set, '', p.isSelected),
          el('div', { className: 'nb__cols' },
            a.titre || p.isSelected || !a.texte ? el(Txt, { tag: 'h2', className: 'nb__h2', value: a.titre, placeholder: 'Titre (facultatif)…', onChange: function (v) { set({ titre: v }); } }) : null,
            el(Txt, { tag: 'p', className: 'nb__p', multiline: true, value: a.texte, placeholder: 'Paragraphe…', onChange: function (v) { set({ texte: v }); } })))));
  });

  // ---------- Image pleine largeur
  reg('image', 'Image pleine largeur', 'format-image', 'Bandeau panoramique bord à bord (21:9, 2560 px conseillé).', { image: N }, function (p) {
    var a = p.attributes, set = p.setAttributes;
    return el(Fragment, null,
      el(BlockControls, null, el(ToolbarGroup, null, el(Pick, { value: a.image, onChange: function (v) { set({ image: v }); }, render: function (open) { return el(ToolbarButton, { icon: 'format-image', label: 'Changer l’image', onClick: open }); } }))),
      el('section', useBlockProps({ className: 'nb nb--flush' }), Tag('Image pleine largeur'),
        el(MediaBox, { id: a.image, size: 'full', className: 'nb__media--bleed', tall: true, selected: p.isSelected, hint: 'Bandeau panoramique (21:9)', onChange: function (v) { set({ image: v }); } })));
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
    var a = p.attributes, set = p.setAttributes;
    return el('section', useBlockProps({ className: 'nb' }), Tag('Résultats'),
      el('div', { className: 'nb__in' }, Label(a, set, 'Résultats', p.isSelected),
        el(List, { className: 'nb__cards', itemClass: 'nb__card', textClass: 'nb__card-t', value: a.items, selected: p.isSelected, placeholder: 'Un résultat…', addLabel: '+ Résultat', onChange: function (v) { set({ items: v }); } })));
  });

  // ---------- Chiffres clés : 3 cartes, chacune masquable, et la section entière masquable
  reg('chiffres', 'Chiffres clés', 'performance', 'Trois cartes : un chiffre (ou un mot fort) et sa légende. Chaque carte peut être masquée.', { label: S, titre: S, masque: { type: 'boolean', default: false }, items: { type: 'array', default: [{ v: '', l: '' }, { v: '', l: '' }, { v: '', l: '' }] } }, function (p) {
    var a = p.attributes, set = p.setAttributes, items = (a.items || []).slice(0, 3);
    while (items.length < 3) items.push({ v: '', l: '' });
    var up = function (i, k, v) { var n = items.map(function (x) { return Object.assign({}, x); }); n[i][k] = v; set({ items: n }); };
    var Toggle = C.ToggleControl, on = p.isSelected;
    var shown = items.map(function (it, i) { return { it: it, i: i }; }).filter(function (x) { return on || (!x.it.off && (x.it.v || x.it.l)); });
    if (!shown.length) shown = items.map(function (it, i) { return { it: it, i: i }; });
    return el(Fragment, null,
      el(InspectorControls, null, el(PanelBody, { title: 'Affichage' },
        el(Toggle, { label: 'Masquer toute la section', checked: !!a.masque, onChange: function (v) { set({ masque: v }); } }),
        items.map(function (it, i) { return el(Toggle, { key: i, label: 'Afficher le chiffre ' + (i + 1), checked: !it.off, disabled: !!a.masque, onChange: function (v) { up(i, 'off', !v); } }); }),
        el('p', { style: { fontSize: 12, color: '#757575', margin: 0 } }, 'Une carte vide n’apparaît pas sur le site.'))),
      el('section', useBlockProps({ className: 'nb', style: a.masque ? { opacity: 0.45 } : null }), Tag(a.masque ? 'Chiffres clés — section masquée' : 'Chiffres clés'),
        el('div', { className: 'nb__in' }, Label(a, set, '', on),
          a.titre || on ? el(Txt, { tag: 'h2', className: 'nb__h2 nb__h2--chiffres', value: a.titre, placeholder: 'Titre (facultatif)…', onChange: function (v) { set({ titre: v }); } }) : null,
          el('div', { className: 'nb__cards' }, shown.map(function (x) { var it = x.it, i = x.i;
            return el('div', { key: i, className: 'nb__card', style: it.off ? { opacity: 0.35 } : (!it.v && !it.l ? { opacity: 0.6 } : null) },
              el(Txt, { className: 'nb__num', value: it.v, placeholder: '+120', onChange: function (v) { up(i, 'v', v); } }),
              el(Txt, { className: 'nb__cap', value: it.l, placeholder: 'Légende', onChange: function (v) { up(i, 'l', v); } }),
              on ? el('button', { type: 'button', className: 'nb__hide', onClick: function () { up(i, 'off', !it.off); } }, it.off ? 'Afficher' : 'Masquer') : null);
          })))));
  });

  // ---------- Vidéo YouTube / Vimeo
  reg('video', 'Vidéo horizontale (16:9)', 'video-alt3', 'Fichier MP4 ou lien YouTube / Vimeo, avec image d’aperçu.', { label: S, url: S, fichier: N, apercu: N }, function (p) {
    var a = p.attributes, set = p.setAttributes;
    var y = (a.url || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{6,})/);
    var own = useImg(a.apercu, 'large'), hero = useHeroImg();
    var mp4 = useSelect(function (s) { var m = a.fichier && s('core').getMedia(a.fichier); return m ? m.source_url : ''; }, [a.fichier]) || (/\.(mp4|webm|mov)(\?|$)/i.test(a.url || '') ? a.url : '');
    var poster = own || (y ? 'https://i.ytimg.com/vi/' + y[1] + '/maxresdefault.jpg' : a.url ? hero : '');
    return el(Fragment, null,
      el(InspectorControls, null, el(PanelBody, { title: 'Vidéo' },
        el(Pick, { label: a.fichier ? 'Changer le fichier MP4' : 'Choisir un fichier MP4 (16:9)', types: ['video'], value: a.fichier, onChange: function (id) { set({ fichier: id }); } }),
        a.fichier ? el(Button, { variant: 'link', isDestructive: true, onClick: function () { set({ fichier: 0 }); } }, 'Retirer le MP4') : null,
        el(TextControl, { label: 'ou lien YouTube / Vimeo', type: 'url', placeholder: 'https://www.youtube.com/watch?v=…', value: a.url, onChange: function (v) { set({ url: v }); } }),
        el(Pick, { label: a.apercu ? 'Changer l’image d’aperçu' : 'Image d’aperçu (facultatif)', value: a.apercu, onChange: function (v) { set({ apercu: v }); } }),
        a.apercu ? el(Button, { variant: 'link', isDestructive: true, onClick: function () { set({ apercu: 0 }); } }, 'Retirer l’aperçu') : null)),
      el('section', useBlockProps({ className: 'nb nb--bottom', }), Tag('Vidéo'),
        el('div', { className: 'nb__in' }, Label(a, set, 'La vidéo', p.isSelected),
          el('div', { className: 'nb__media nb__video' },
            mp4 ? el('video', { src: mp4 + '#t=0.1', controls: true, playsInline: true, preload: 'metadata', poster: own || undefined }) : poster ? el('img', { src: poster, alt: '' }) : null,
            mp4 ? null : poster ? el('span', { className: 'nb__play' }) : el('div', { className: 'nb__empty', style: { color: '#c8ccd8' } }, 'Collez le lien de la vidéo dans la barre latérale →')))));
  });

  // ---------- Vidéos verticales (iPhone)
  function Phone(p) {
    var u = useImg(p.v.apercu, 'large'), hero = useHeroImg();
    var mp4 = useSelect(function (s) { var m = p.v.fichier && s('core').getMedia(p.v.fichier); return m ? m.source_url : ''; }, [p.v.fichier]) || (!p.v.fichier && p.v.url) || '';
    var y = (p.v.short || '').match(/(?:shorts\/|youtu\.be\/|watch\?v=)([\w-]{6,})/);
    var src = u || p.v.apercuUrl || (y ? 'https://i.ytimg.com/vi/' + y[1] + '/oar2.jpg' : '');
    if (!src && !p.v.fichier && p.v.url) src = hero;
    var has = p.v.fichier || p.v.url || p.v.short;
    return el('div', { className: 'nb__phone', style: has ? null : { opacity: 0.45 } },
      el('div', { className: 'nb__phone-screen' }, src ? el('img', { src: src, alt: '' }) : (mp4 ? el('video', { src: mp4 + '#t=0.5', muted: true, playsInline: true, preload: 'metadata', style: { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' } }) : null)),
      THEME ? el('img', { className: 'nb__phone-frame', src: THEME + '/assets/iphone-frame.png', alt: '' }) : null,
      has ? el('span', { className: 'nb__phone-play' }) : el('span', { className: 'nb__phone-badge' }, 'Vidéo ' + (p.i + 1) + ' : à choisir →'));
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
        el('div', { className: 'nb__in', style: { padding: '0 clamp(20px, 5vw, 64px)' } }, Label(a, set, vids.filter(function (v) { return v.fichier || v.url || v.short; }).length > 1 ? 'Les vidéos' : 'La vidéo', p.isSelected)),
        el('div', { style: { background: '#fff' } },
          el('div', { className: 'nb__phones', style: a.lien ? { paddingBottom: 22 } : null }, shown.length ? shown.map(function (o) { return el(Phone, { key: o.i, v: o.v, i: o.i }); })
            : el('p', { className: 'nb__p nb__placeholder' }, 'Ajoutez les vidéos dans la barre latérale →')),
          a.lien ? el('span', { className: 'nb__link', style: { margin: 0, paddingBottom: 'clamp(50px, 9vh, 110px)' } }, (/instagram/i.test(a.lien) ? 'Voir sur Instagram' : /tiktok/i.test(a.lien) ? 'Voir sur TikTok' : /youtu/i.test(a.lien) ? 'Voir sur YouTube' : /linkedin/i.test(a.lien) ? 'Voir sur LinkedIn' : 'Voir la publication') + ' ↗') : null)));
  });

  // ---------- Galerie défilante (défile aussi dans l'éditeur, en pause au survol ou à la sélection)
  function Thumb(p) { var u = useImg(p.id, 'large'); return el('div', { className: 'nb__media', style: { aspectRatio: p.ratio } }, u ? el('img', { src: u, alt: '' }) : null); }
  reg('galerie', 'Galerie défilante', 'format-gallery', 'Images qui défilent en continu sur le site.', { label: S, images: A, format: { type: 'string', default: 'paysage' } }, function (p) {
    var a = p.attributes, set = p.setAttributes, ratio = a.format === 'portrait' ? '9 / 16' : '16 / 9';
    return el(Fragment, null,
      el(BlockControls, null, el(ToolbarGroup, null, el(Pick, { multiple: true, value: a.images, onChange: function (v) { set({ images: v }); }, render: function (open) { return el(ToolbarButton, { icon: 'format-gallery', label: 'Modifier la galerie', onClick: open }); } }))),
      el(InspectorControls, null, el(PanelBody, { title: 'Galerie' },
        el(Pick, { primary: !a.images.length, label: a.images.length ? 'Modifier la galerie (' + a.images.length + ')' : 'Choisir les images', multiple: true, value: a.images, onChange: function (v) { set({ images: v }); } }),
        el(SelectControl, { label: 'Format des images', value: a.format, options: [{ label: 'Paysage', value: 'paysage' }, { label: 'Portrait (vertical)', value: 'portrait' }], onChange: function (v) { set({ format: v }); } }),
        el('p', { style: { fontSize: 12, color: '#757575' } }, 'Dans la médiathèque, glissez les images pour changer leur ordre.'))),
      el('section', useBlockProps({ className: 'nb nb--bottom', style: { paddingLeft: 0, paddingRight: 0, overflow: 'hidden' } }), Tag('Galerie défilante'),
        el('div', { className: 'nb__in', style: { padding: '0 clamp(20px, 5vw, 64px)' } }, Label(a, set, 'Images', p.isSelected)),
        a.images.length ? el('div', { className: 'nb__strip nb__strip--run' + (a.format === 'portrait' ? ' nb__strip--portrait' : ''), style: { animationDuration: a.images.length * 6 + 's' } }, a.images.concat(a.images).map(function (id, i) { return el(Thumb, { key: i, id: id, ratio: ratio }); }))
          : el('div', { className: 'nb__strip' }, [0, 1, 2].map(function (i) { return el('div', { key: i, className: 'nb__media', style: { aspectRatio: ratio } }, i === 0 ? el('div', { className: 'nb__empty' }, el(Pick, { primary: true, label: 'Choisir les images', multiple: true, value: a.images, onChange: function (v) { set({ images: v }); } })) : null); }))));
  });

  // ---------- En-tête de la page (image plein écran, client, type, titre) : modifiable sur place, au-dessus des sections
  var E = wp.element, NED = window.NUEE_EDITOR || {};
  function Plain(p) {
    var ref = E.useRef(null);
    E.useEffect(function () { var n = ref.current; if (n && n.textContent !== (p.value || '') && n.ownerDocument.activeElement !== n) n.textContent = p.value || ''; });
    return el(p.tag || 'span', { ref: ref, className: p.className, contentEditable: 'plaintext-only', suppressContentEditableWarning: true, role: 'textbox', 'aria-label': p.placeholder, 'data-ph': p.placeholder,
      onInput: function (e) { var n = e.currentTarget, t = n.textContent.replace(/\s*\n\s*/g, ' '); if (!t) n.textContent = ''; p.onChange(t); },
      onBlur: function (e) { if (e.currentTarget.textContent !== (p.value || '')) e.currentTarget.textContent = p.value || ''; },
      onFocus: function () { wp.data.dispatch('core/block-editor').clearSelectedBlock(); },
      onPaste: function (e) { e.stopPropagation(); }, onCopy: function (e) { e.stopPropagation(); }, onCut: function (e) { e.stopPropagation(); },
      onKeyDown: function (e) { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); } if (!((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's')) e.stopPropagation(); } });
  }
  function pos(v) { var m = String(v || '50% 50%').match(/([\d.]+)%\s+([\d.]+)%/); return m ? { x: +m[1], y: +m[2] } : { x: 50, y: 50 }; }
  function Hero() {
    var h = useHead(), src = useImg(h.image_entete || h.image_carte, 'full');
    var title = useSelect(function (s) { return s('core/editor').getEditedPostAttribute('title') || ''; }, []);
    var st = E.useState(null), nat = st[0], setNat = st[1], cr = E.useState(false), crop = cr[0], setCrop = cr[1], dr = E.useState(null), live = dr[0], setLive = dr[1], drag = E.useRef(null);
    var at = live || pos(h.cadrage_entete), portrait = !!(nat && nat.w < nat.h), css = Math.round(at.x) + '% ' + Math.round(at.y) + '%';
    var media = function (label, cls) { return el(MediaUpload, { allowedTypes: ['image'], value: h.image_entete || undefined, onSelect: function (m) { setHead({ image_entete: m.id }); }, render: function (o) { return el('button', { type: 'button', className: cls, onClick: o.open }, label); } }); };
    return el('section', { className: 'nh' + (portrait ? ' nh--portrait' : '') + (crop ? ' nh--crop' : ''),
      onPointerDown: crop ? function (e) { if (e.target.closest('button')) return; var r = e.currentTarget.getBoundingClientRect(), k = Math.max(r.width / nat.w, r.height / nat.h); drag.current = { x: e.clientX, y: e.clientY, from: at, ox: (nat.w * k - r.width) * 1.15, oy: (nat.h * k - r.height) * 1.15 }; e.currentTarget.setPointerCapture(e.pointerId); } : undefined,
      onPointerMove: crop ? function (e) { var d = drag.current; if (!d) return; var c = function (v) { return Math.max(0, Math.min(100, v)); }; d.now = { x: d.ox > 2 ? c(d.from.x - (e.clientX - d.x) / d.ox * 100) : d.from.x, y: d.oy > 2 ? c(d.from.y - (e.clientY - d.y) / d.oy * 100) : d.from.y }; setLive(d.now); } : undefined,
      onPointerUp: crop ? function () { var n = drag.current && drag.current.now; if (n) setHead({ cadrage_entete: Math.round(n.x) + '% ' + Math.round(n.y) + '%' }); drag.current = null; setLive(null); } : undefined,
      onPointerCancel: crop ? function () { drag.current = null; setLive(null); } : undefined },
      el('div', { className: 'nh__media' }, src ? el('img', { className: 'nh__bg', src: src, alt: '', draggable: false, style: { objectPosition: css }, onLoad: function (e) { setNat({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight }); } }) : null, src && portrait ? el('img', { className: 'nh__sharp', src: src, alt: '', draggable: false }) : null),
      el('div', { className: 'nh__shade' }),
      el('div', { className: 'nh__menu', 'aria-hidden': true }, THEME ? el('img', { src: THEME + '/assets/nuee-wordmark-dark.webp', alt: '' }) : null, el('div', null, ['Accueil', 'Services', 'Approche', 'Réalisations', 'Who', 'Jobs'].map(function (t) { return el('span', { key: t, className: t === 'Réalisations' ? 'is-on' : '' }, t); })), el('b', null, 'Parler à un expert')),
      src ? el('div', { className: 'nh__tools' }, media('Changer l’image', 'nh__btn'), portrait || !nat ? null : el('button', { type: 'button', className: 'nh__btn', 'aria-pressed': crop, onClick: function () { setCrop(!crop); } }, crop ? 'Terminer' : 'Recadrer')) : el('div', { className: 'nh__none' }, media('Choisir l’image plein écran', 'nh__btn')),
      crop && !live ? el('div', { className: 'nh__hint' }, 'Glissez l’image pour la recadrer') : null,
      el('div', { className: 'nh__text' },
        el('div', { className: 'nh__client' }, el(Plain, { value: h.client, placeholder: 'Client', onChange: function (v) { setHead({ client: v }); } }), ' · ', el(Plain, { value: h.type_projet, placeholder: 'Type de projet', onChange: function (v) { setHead({ type_projet: v }); } })),
        el(Plain, { tag: 'h1', className: 'nh__title', value: title, placeholder: 'Titre du projet', onChange: function (v) { wp.data.dispatch('core/editor').editPost({ title: v }); } })));
  }
  function Next() {
    var n = NED.next; if (!n) return null;
    return el('section', { className: 'nn', title: 'Ajouté automatiquement par le site' }, el('div', null, el('div', null, el('div', { className: 'nn__l' }, 'Projet suivant · ' + n.client), el('div', { className: 'nn__t' }, n.title)), el('div', { className: 'nn__a' }, '→')));
  }
  // place l'en-tête et le pied dans la zone d'édition (elle est recréée quand on change d'appareil)
  function Canvas() {
    var st = E.useState(null), spots = st[0], setSpots = st[1];
    E.useEffect(function () {
      var cur = null;
      var look = function () {
        var f = document.querySelector('iframe[name="editor-canvas"]'), d = f && f.contentDocument, root = d && d.querySelector('.is-root-container');
        if (!root) { if (cur) { cur = null; setSpots(null); } return; }
        if (cur && cur.top.isConnected && cur.end.isConnected && cur.root === root) return;
        d.querySelectorAll('.nuee-spot').forEach(function (x) { x.remove(); });
        var mk = function () { var x = d.createElement('div'); x.className = 'nuee-spot'; x.contentEditable = 'false'; return x; };
        cur = { root: root, top: mk(), end: mk() };
        root.parentNode.insertBefore(cur.top, root); root.parentNode.insertBefore(cur.end, root.nextSibling);
        setSpots(cur);
      };
      look(); var t = setInterval(look, 400);
      return function () { clearInterval(t); if (cur) { cur.top.remove(); cur.end.remove(); } };
    }, []);
    return spots ? el(Fragment, null, E.createPortal(el(Hero), spots.top), E.createPortal(el(Next), spots.end)) : null;
  }
  function Card() {
    var h = useHead(), src = useImg(h.image_carte || h.image_entete, 'large');
    var title = useSelect(function (s) { return s('core/editor').getEditedPostAttribute('title') || ''; }, []);
    return el(Fragment, null,
      el('p', { style: { margin: '0 0 8px', color: '#757575', fontSize: 12 } }, 'La carte dans les grilles du site :'),
      el('div', { style: { position: 'relative', aspectRatio: NED.carte || '4 / 3', borderRadius: 12, overflow: 'hidden', background: '#e9eefb' } }, src ? el('img', { src: src, alt: '', style: { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' } }) : null),
      el('div', { style: { margin: '8px 0 10px', lineHeight: 1.35 } }, el('div', { style: { fontWeight: 500 } }, title || 'Titre du projet'), el('div', { style: { color: '#6b7180', fontSize: 12 } }, h.client || 'Client')),
      el(MediaUpload, { allowedTypes: ['image'], value: h.image_carte || undefined, onSelect: function (m) { setHead({ image_carte: m.id }); }, render: function (o) { return el(Button, { variant: 'secondary', onClick: o.open }, h.image_carte ? 'Changer l’image de la carte' : 'Choisir l’image de la carte'); } }),
      el('div', { style: { marginTop: 16 } }, el(SelectControl, { label: 'Catégorie (filtre de la page Réalisations)', value: h.categorie || 'Marques', options: ['Marques', 'Institutions', 'Médias'].map(function (t) { return { label: t, value: t }; }), onChange: function (v) { setHead({ categorie: v }); } })));
  }
  var Panel = wp.editor && wp.editor.PluginDocumentSettingPanel;
  if (wp.plugins && NED.projet) wp.plugins.registerPlugin('nuee-projet', { icon: null, render: function () {
    return el(Fragment, null, el(Canvas), Panel ? el(Panel, { name: 'carte', title: 'Carte du projet' }, el(Card)) : null);
  } });
  if (NED.projet) wp.domReady(function () {
    var d = wp.data.dispatch('core/editor'), s = wp.data.select('core/editor'), k = 'nuee-projet/carte';
    try { if (!localStorage.getItem('nuee-carte-ouverte') && s.isEditorPanelOpened && !s.isEditorPanelOpened(k)) d.toggleEditorPanelOpened(k); localStorage.setItem('nuee-carte-ouverte', '1'); } catch (e) {}
  });
})(window.wp);
