<?php
/* Premier affichage instantané de l'accueil : HTML statique identique au haut de page animé,
   retiré en fondu dès que le site animé est prêt (voir componentDidMount dans site.html).
   Si vous modifiez le titre ou les boutons du haut de l'accueil dans site.html, reportez-les ici. */
if (!defined('ABSPATH')) exit;
function nuee_shell_home() {
	ob_start(); ?>
<style>#nuee-shell .ns-d{display:none}#nuee-shell .ns-m{display:flex}@media (min-width:1040px){#nuee-shell .ns-d{display:block}#nuee-shell .ns-m{display:none}}</style>
<div id="nuee-shell" aria-hidden="true" style="position:fixed;inset:0;z-index:95;pointer-events:none;overflow:hidden;background:var(--grad-lavis);font-family:var(--font-sans);transition:opacity .5s ease;">
  <div style="position:absolute;inset:-20%;background:radial-gradient(46% 44% at 22% 28%, rgba(178,205,252,0.95) 0%, rgba(178,205,252,0) 68%);"></div>
  <div style="position:absolute;inset:-20%;background:radial-gradient(48% 46% at 78% 22%, rgba(255,214,236,0.95) 0%, rgba(255,214,236,0) 70%);"></div>
  <div style="position:absolute;inset:-20%;background:radial-gradient(40% 38% at 60% 78%, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0) 72%);"></div>
  <div style="position:fixed;top:14px;left:0;right:0;display:flex;align-items:center;justify-content:space-between;gap:24px;width:min(1240px, calc(100% - clamp(20px, 4vw, 48px)));margin:0 auto;padding:10px 10px 10px clamp(16px, 3vw, 26px);box-sizing:border-box;border-radius:999px;backdrop-filter:blur(16px) saturate(150%);-webkit-backdrop-filter:blur(16px) saturate(150%);background:rgba(255,255,255,0.62);border:1px solid rgba(120,110,180,0.16);box-shadow:inset 0 1px 0 rgba(255,255,255,0.9), 0 6px 24px -8px rgba(70,60,140,0.22), 0 1px 3px rgba(70,60,140,0.08);">
    <span style="display:block;filter:drop-shadow(-0.5px 0 0 rgba(255,120,200,0.35)) drop-shadow(0.5px 0 0 rgba(90,190,235,0.35)) drop-shadow(0 0 0.5px rgba(90,80,150,0.45)) drop-shadow(0 1px 2px rgba(70,60,140,0.25));"><span style="display:block;height:clamp(17px, 2vw, 22px);aspect-ratio:1934 / 538;background:linear-gradient(180deg, #ffffff 0%, #f1eef9 55%, #e6e3f4 100%);-webkit-mask:url(assets/nuee-wordmark-dark.webp) center / contain no-repeat;mask:url(assets/nuee-wordmark-dark.webp) center / contain no-repeat;"></span></span>
    <span class="ns-d" style="padding:9px clamp(13px, 1.6vw, 20px);border-radius:999px;background:var(--nuee-glass-blue);border:1px solid rgba(255,255,255,0.85);color:var(--nuee-glass-blue-ink);font-size:var(--fs-body);white-space:nowrap;"><?php echo esc_html__('Parler à un expert', 'nuee'); ?></span>
    <span class="ns-m" style="width:44px;height:44px;flex-direction:column;align-items:center;justify-content:center;gap:5px;"><i style="width:20px;height:1.5px;border-radius:2px;background:var(--nuee-ink);"></i><i style="width:20px;height:1.5px;border-radius:2px;background:var(--nuee-ink);"></i><i style="width:20px;height:1.5px;border-radius:2px;background:var(--nuee-ink);"></i></span>
  </div>
  <div style="position:relative;display:flex;align-items:center;gap:clamp(10px, 2vw, 22px);padding:clamp(124px, 16vh, 170px) 0 clamp(8px, 2vh, 22px);width:var(--nuee-3d-w, 100%);max-width:calc(100% - 2 * clamp(18px, 5vw, 64px));margin:0 auto;box-sizing:border-box;color:var(--nuee-ink-3);font-size:clamp(13px, 1.5vw, 24px);letter-spacing:-0.01em;">
    <span>Petits écrans</span><span style="flex:1;height:1px;background:rgba(52,58,71,0.26);"></span><span>Grandes idées</span>
  </div>
  <div style="position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;gap:clamp(18px, 3vh, 26px);padding:clamp(18px, 5vh, 70px) 20px 0;">
    <h1 style="margin:0;max-width:min(92vw, 21ch);font-size:var(--fs-h1);font-weight:500;line-height:1.06;letter-spacing:-0.04em;color:var(--nuee-ink);text-wrap:balance;">Les audiences digitales sont exigeantes. Elles méritent du contenu à la hauteur.</h1>
    <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center;">
      <span style="padding:12px clamp(18px, 2vw, 26px);border-radius:999px;background:rgba(255,255,255,0.55);border:1px solid rgba(255,255,255,0.85);font-size:var(--fs-body);color:var(--nuee-ink-2);">Nos services</span>
      <span style="padding:12px clamp(18px, 2vw, 26px);border-radius:999px;border:1px solid rgba(52,58,71,0.22);font-size:var(--fs-body);color:var(--nuee-ink-2);">Parler à un expert</span>
    </div>
  </div>
</div>
<script>setTimeout(function(){var s=document.getElementById('nuee-shell');if(s){s.style.opacity='0';setTimeout(function(){s.remove()},600)}},12000);</script>
<?php return ob_get_clean();
}
