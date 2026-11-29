window.__ModuleLoader__.load({
  id: '@local/dsh-inline-cards',
  factory(require) {
    const {createElement: h, useId, useState, useMemo} = require('react');
    const slot = 'conversation.chat.markdown.fence';
    const numeric = x => typeof x === 'number' && Number.isFinite(x) && Math.abs(x) <= 1e9;
    const text = (x, n) => typeof x === 'string' && x.length > 0 && x.length <= n;
    const operators = new Map([
      ['+', (a,b) => a+b], ['-', (a,b) => a-b], ['*', (a,b) => a*b], ['/', (a,b) => a/b],
    ]);
    function parse(code) {
      try {
        if (typeof code !== 'string' || code.length > 8192) return null;
        const c = JSON.parse(code);
        if (c?.version !== 1 || !text(c.title, 120) || (c.description !== undefined && !text(c.description, 1000)) || !Array.isArray(c.inputs) || c.inputs.length > 8 || !Array.isArray(c.outputs) || !c.outputs.length || c.outputs.length > 8) return null;
        const ids = new Set();
        const toggles = new Set();
        for (const i of c.inputs) {
          if (!i || typeof i.id !== 'string' || !/^[a-zA-Z][a-zA-Z0-9_]{0,31}$/.test(i.id) || ids.has(i.id) || toggles.has(i.id) || !text(i.label, 80)) return null;
          if (i.type === 'toggle') {
            if (typeof i.default !== 'boolean') return null;
            toggles.add(i.id);
            continue;
          }
          if (!numeric(i.default)) return null;
          ids.add(i.id);
          if (i.type === 'slider') {
            if (![i.min,i.max,i.step].every(numeric) || i.min >= i.max || i.step <= 0 || (i.max-i.min)/i.step > 10000 || i.default < i.min || i.default > i.max) return null;
            const index = (i.default-i.min)/i.step;
            if (Math.abs(index-Math.round(index)) > 1e-8) return null;
          } else if (i.type === 'select') {
            if (!Array.isArray(i.options) || !i.options.length || i.options.length > 20 || !i.options.every(o => o && text(o.label,80) && numeric(o.value)) || new Set(i.options.map(o => o.value)).size !== i.options.length || !i.options.some(o => o.value === i.default)) return null;
          } else return null;
        }
        let budget = 128;
        function valid(e, depth = 0) {
          if (--budget < 0 || depth > 10) return false;
          return numeric(e) || ids.has(e) || (Array.isArray(e) && e.length === 3 && operators.has(e[0]) && valid(e[1], depth+1) && valid(e[2], depth+1));
        }
        if (!c.outputs.every(o => o && text(o.label,80) && valid(o.expr) && (o.unit === undefined || text(o.unit,24)))) return null;
        if (c.reset !== undefined && (!c.inputs.length || !text(c.reset?.label, 80))) return null;
        const f = c.figure;
        if (f !== undefined && (f?.type !== 'rectangle' || !text(f.label, 120) || !valid(f.width) || !valid(f.height) || (f.grid !== undefined && !toggles.has(f.grid)))) return null;
        return c;
      } catch { return null; }
    }
    function evaluate(expr, values) {
      if (!Array.isArray(expr)) return typeof expr === 'number' ? expr : values.get(expr);
      const n = operators.get(expr[0])(evaluate(expr[1],values), evaluate(expr[2],values));
      return Number.isFinite(n) ? n : NaN;
    }
    function Rectangle({figure, values}) {
      const w = evaluate(figure.width, values), height = evaluate(figure.height, values);
      if (![w,height].every(n => numeric(n) && n >= 1e-6)) return null;
      const scale = Math.min(296/w, 136/height);
      const x = (320-w*scale)/2, y = (160-height*scale)/2;
      const lines = [];
      if ((figure.grid === undefined || values.get(figure.grid)) && scale >= 5) {
        for (let i = 1; i < w; i++) lines.push(`M ${x+i*scale} ${y} v ${height*scale}`);
        for (let i = 1; i < height; i++) lines.push(`M ${x} ${y+i*scale} h ${w*scale}`);
      }
      return h('svg',{viewBox:'0 0 320 160',role:'img','aria-label':`${figure.label}: ${w} × ${height}`,style:{display:'block',width:'100%',maxWidth:'32rem',marginInline:'auto',color:accent}},
        h('rect',{x,y,width:w*scale,height:height*scale,fill:'currentColor',fillOpacity:0.16,stroke:'currentColor'}),
        lines.length ? h('path',{d:lines.join(' '),fill:'none',stroke:'currentColor',strokeOpacity:0.35}) : null);
    }
    const accent = 'var(--dsw-alias-state-business-primary, currentColor)';
    const panel = {
      background:'var(--dsw-alias-card-fill, transparent)',
      border:'1px solid var(--dsw-alias-border-l1, currentColor)',
      borderRadius:'var(--dsw-radius-lg, 0.75rem)',
      padding:'1rem', margin:'0.75em 0', display:'grid', gap:'0.8rem',
      minWidth:0, overflowWrap:'anywhere', accentColor:accent,
    };
    const controlCss = `
      @media (hover: hover) {
        .dsh-inline-card-action:hover { background-color:var(--dsw-alias-card-fill-hover, ButtonFace) !important; border-color:${accent} !important; }
      }
      @media (forced-colors: none) {
        input.dsh-inline-card-range { appearance:none; inline-size:100%; min-inline-size:0; block-size:1.75rem; margin:0; background:transparent; cursor:pointer; }
        @media (hover: hover) {
          input.dsh-inline-card-range:hover::-webkit-slider-thumb { box-shadow:0 0 0 3px color-mix(in srgb, ${accent} 25%, transparent); }
          input.dsh-inline-card-range:hover::-moz-range-thumb { box-shadow:0 0 0 3px color-mix(in srgb, ${accent} 25%, transparent); }
        }
        input.dsh-inline-card-range:focus { outline:none; }
        input.dsh-inline-card-range:focus-visible::-webkit-slider-thumb { outline:2px solid var(--dsw-focus-ring-color, ${accent}); outline-offset:2px; }
        input.dsh-inline-card-range:focus-visible::-moz-range-thumb { outline:2px solid var(--dsw-focus-ring-color, ${accent}); outline-offset:2px; }
        input.dsh-inline-card-range::-webkit-slider-runnable-track { height:0.3125rem; border-radius:999px; background:linear-gradient(to right, ${accent} var(--dsh-card-progress), var(--dsw-alias-border-l1, GrayText) var(--dsh-card-progress)); }
        input.dsh-inline-card-range::-webkit-slider-thumb { appearance:none; width:1rem; height:1rem; margin-top:-0.34375rem; border:1px solid ${accent}; border-radius:50%; corner-shape:round; background:${accent}; }
        input.dsh-inline-card-range::-moz-range-track { height:0.3125rem; border-radius:999px; background:var(--dsw-alias-border-l1, GrayText); }
        input.dsh-inline-card-range::-moz-range-progress { height:0.3125rem; border-radius:999px; background:${accent}; }
        input.dsh-inline-card-range::-moz-range-thumb { width:1rem; height:1rem; border:1px solid ${accent}; border-radius:50%; background:${accent}; }
      }`;
    const selectStyle = {
      minWidth:0, maxWidth:'100%', minHeight:'2rem', font:'inherit',
      backgroundColor:'var(--dsw-alias-card-tile-fill, Field)',
      color:'var(--dsw-alias-label-primary, FieldText)',
      border:'1px solid var(--dsw-alias-border-l1, ButtonBorder)',
      borderRadius:'var(--dsw-radius-sm, 0.375rem)', paddingInline:'0.5rem',
    };
    const checkboxStyle = {
      order:-1, margin:0, flexShrink:0, cursor:'pointer',
      inlineSize:'1rem', blockSize:'1rem', accentColor:accent,
    };
    const buttonStyle = {...selectStyle, justifySelf:'start', paddingInline:'0.75rem', cursor:'pointer', whiteSpace:'normal', overflowWrap:'anywhere'};
    function Card({card}) {
      const id = useId();
      const defaults = () => new Map(card.inputs.map(i => [i.id,i.default]));
      const [values, set] = useState(defaults);
      const change = (i,e) => {
        const value = i.type === 'toggle' ? e.currentTarget.checked : Number(e.currentTarget.value);
        set(prev => new Map(prev).set(i.id,value));
      };
      return h('section', {'aria-labelledby':id, style:panel},
        h('strong',{id},card.title), card.description && h('div',null,card.description),
        ...card.inputs.map(i => h('div',{key:i.id,style:i.type === 'toggle'
          ? {display:'flex',alignItems:'center',justifyContent:'flex-start',gap:'0.5rem'}
          : {display:'grid',gridTemplateColumns:'minmax(0, 1fr)',minWidth:0,gap:'0.25rem'}},
          h('label',{htmlFor:`${id}-${i.id}`},i.type === 'slider' ? `${i.label} · ${values.get(i.id)}` : i.label),
          i.type === 'slider' ? h('input',{id:`${id}-${i.id}`,type:'range',className:'dsh-inline-card-range',style:{'--dsh-card-progress':`${100*(values.get(i.id)-i.min)/(i.max-i.min)}%`},min:i.min,max:i.max,step:i.step,value:values.get(i.id),onChange:e=>change(i,e)}) :
          i.type === 'toggle' ? h('input',{id:`${id}-${i.id}`,type:'checkbox',style:checkboxStyle,checked:values.get(i.id),onChange:e=>change(i,e)}) :
          h('select',{id:`${id}-${i.id}`,className:'dsh-inline-card-action',style:selectStyle,value:values.get(i.id),onChange:e=>change(i,e)}, ...i.options.map(o=>h('option',{key:o.value,value:o.value},o.label))))),
        ...(card.reset ? [h('button',{key:'reset',type:'button',className:'dsh-inline-card-action',style:buttonStyle,onClick:() => set(defaults)},card.reset.label)] : []),
        ...card.outputs.map((o,k) => {
          const n = evaluate(o.expr,values);
          return h('div',{key:k},o.label,': ',h('output',null, Number.isFinite(n) ? `${Number(n.toPrecision(10))}${o.unit ? ` ${o.unit}` : ''}` : '—'));
        }), (card.reset || card.inputs.some(i => i.type === 'slider' || i.type === 'select')) ? h('style',null,controlCss) : null,
        card.figure ? h(Rectangle,{figure:card.figure,values}) : null);
    }
    function Layer({code, streaming, children}) {
      const card = useMemo(() => streaming ? null : parse(code), [code,streaming]);
      return card ? h(Card,{key:code,card}) : children;
    }
    return {
      inject:['slots'],
      apply(ctx) {
        ctx.slots.inject(slot, () => ctx.slots.register({name:slot,key:'dsh-card',id:'@local/dsh-inline-cards/fence'},Layer));
      },
    };
  },
});
