/**
 * Lynxon 品牌外观（客户端）。
 *
 * - 首屏（`conversation.hero.brand.mark`）：猞猁标志 + 字标「LYNXON」+ 细竖线 +「灵犀」，替代 DeepSeek 鲸鱼；
 *   宿主 HeroShell 写死的「探索未至之境 / 预览版」那一组没有插槽，按本包的标记元素把它单独隐藏（宿主源码不改）。
 * - 侧栏（`sidebar.brand.mark` / `sidebar.brand.name`）：同一只猞猁与字标，与首屏一致；Lynxon 品牌只在本包，Ontos 插件不碰品牌行。
 * - 首页鲸鱼背景来自 ui-brand-official 的 `conversation.hero.frame` 层，由本包的 cordis.patch.yml 禁用该包去掉。
 * 颜色只用宿主令牌，亮暗主题自动跟随。
 */
window.__ModuleLoader__.load({
  id: '@local/lynxon-ui',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const MARK_ATTR = 'data-lynxon-hero-mark';
    const STYLE_ID = 'lynxon-ui-style';

    // 猞猁标志：耳尖簇毛与两颊毛须，眼睛与鼻子镂空。
    const LYNX_PATH = 'M6 9.5 4.9 3.2 4.7.8l1.2 2.2 3.3 3.6Q12 6 14.8 6.6l3.3-3.6L19.3.8l-.2 2.4L18 9.5q2.3 2.5 1.4 4.9l1.8 2Q17.6 21.2 12 21.2T2.8 16.4l1.8-2Q3.7 12 6 9.5ZM7.8 12.9q1.8-1.7 3.3-.5-1.7 1.3-3.3.5Zm8.4 0q-1.8-1.7-3.3-.5 1.7 1.3 3.3.5ZM10.9 15.6h2.2L12 16.9Z';

    const STYLE = `
      /* 宿主的「探索未至之境 / 预览版」：标题行里除标志热区以外的那一组。 */
      [data-conversation-content] div:has(> span [${MARK_ATTR}]) > span:not(:has([${MARK_ATTR}])) { display: none !important; }

      .lynxon-hero {
        display: inline-flex; align-items: center; gap: 14px;
        color: var(--dsw-alias-label-primary);
        animation: lynxon-hero-in 520ms cubic-bezier(.2,.7,.2,1) both;
      }
      .lynxon-hero-mark { display: block; flex: none; overflow: visible; }
      .lynxon-hero-word {
        font-family: Inter, 'SF Pro Display', system-ui, sans-serif;
        font-size: 24px; line-height: 32px; font-weight: 600;
        letter-spacing: .3em; margin-right: -.3em; /* 抵掉末字的字距，视觉居中 */
      }
      .lynxon-hero-rule { width: 1px; height: 18px; flex: none; background: var(--dsw-alias-border-l2, currentColor); }
      .lynxon-hero-cn {
        font-size: 20px; line-height: 32px; font-weight: 400; letter-spacing: .16em; margin-right: -.16em;
        color: var(--dsw-alias-label-secondary);
      }
      @keyframes lynxon-hero-in { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
      @media (prefers-reduced-motion: reduce) { .lynxon-hero { animation: none; } }
      @media (max-width: 420px) { .lynxon-hero-rule, .lynxon-hero-cn { display: none; } }

      .lynxon-side-mark { display: block; color: var(--dsw-alias-label-primary, currentColor); }
      .lynxon-side-name { font-size: 14px; font-weight: 600; letter-spacing: .17em; text-transform: uppercase; white-space: nowrap; }
    `;

    function Lynx({ size, className, extra }) {
      return h('svg', {
        className: [extra, className].filter(Boolean).join(' '),
        width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': 'true',
      }, h('path', { fill: 'currentColor', fillRule: 'evenodd', d: LYNX_PATH }));
    }

    /** 首屏品牌组：标志带宿主的 className（悬停时与原鲸鱼同样轻摆）。 */
    function HeroBrand({ size, className }) {
      return h('span', { className: 'lynxon-hero', [MARK_ATTR]: '', role: 'img', 'aria-label': '灵犀 Lynxon' },
        h(Lynx, { size: Math.max(size ?? 34, 34) + 2, className, extra: 'lynxon-hero-mark' }),
        h('span', { className: 'lynxon-hero-word', 'aria-hidden': 'true' }, 'LYNXON'),
        h('span', { className: 'lynxon-hero-rule', 'aria-hidden': 'true' }),
        h('span', { className: 'lynxon-hero-cn', 'aria-hidden': 'true' }, '灵犀'));
    }

    function SideMark({ size }) {
      return h(Lynx, { size: size ?? 24, extra: 'lynxon-side-mark' });
    }

    function SideName() {
      return h('span', { className: 'lynxon-side-name', title: '灵犀 Lynxon' }, 'Lynxon');
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.effect(() => {
          if (typeof document === 'undefined' || document.getElementById(STYLE_ID) !== null) return () => {};
          const style = document.createElement('style');
          style.id = STYLE_ID;
          style.textContent = STYLE;
          document.head.appendChild(style);
          return () => { style.remove(); };
        }, 'lynxon-ui: style');
        ctx.slots.inject('conversation.hero.brand.mark', () => ctx.slots.register({
          name: 'conversation.hero.brand.mark',
        }, HeroBrand));
        ctx.slots.inject('sidebar.brand.mark', () => ctx.slots.inject('sidebar.brand.name', function* () {
          yield ctx.slots.register({ name: 'sidebar.brand.mark' }, SideMark);
          yield ctx.slots.register({ name: 'sidebar.brand.name' }, SideName);
        }));
      },
    };
  },
});
