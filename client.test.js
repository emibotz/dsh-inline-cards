import assert from 'node:assert/strict';
import test from 'node:test';

let registration, state;
globalThis.window = {__ModuleLoader__: {load({factory}) {
  const react = {
    createElement: (type, props, ...children) => ({type, props, children}),
    useId: () => 'card-test', useMemo: fn => fn(),
    useState: init => [state ??= init(), update => { state = update(state); }],
  };
  factory(() => react).apply({slots: {
    inject: (_slot, fn) => fn(),
    register: (options, Layer) => { registration = {options, Layer}; },
  }});
}}};
await import('./client.js');
const {options, Layer} = registration;
const card = {version: 1, title: 'Hours', inputs: [
  {id: 'hours', type: 'slider', label: 'Hours', min: 0, max: 8, step: 0.5, default: 2},
  {id: 'days', type: 'select', label: 'Days', default: 3, options: [{label: 'Three', value: 3}, {label: 'Five', value: 5}]},
], outputs: [{label: 'Total', expr: ['*', 'hours', 'days']}]};
const code = JSON.stringify(card);
const fallback = Symbol('fallback');

test('registers a keyed Markdown fence and preserves fallback', () => {
  assert.equal(options.name, 'conversation.chat.markdown.fence');
  assert.equal(options.key, 'dsh-card');
  const children = fallback;
  assert.equal(Layer({code, children, streaming: true}), children);
  for (const bad of ['{', ' '.repeat(8200), JSON.stringify({...card, outputs: [{label: 'Invalid', expr: ['eval', 1, 2]}]})]) {
    assert.equal(Layer({code: bad, children}), children);
  }
});

test('slider and select update the shared calculation', () => {
  const element = Layer({code, children: fallback});
  const render = () => element.type(element.props);
  const result = () => render().children[4].children[2].children[0];
  const change = (index, value) => render().children[index].children[1].props.onChange({currentTarget: {value}});
  assert.equal(result(), '6');
  change(2, '4');
  assert.equal(result(), '12');
  change(3, '5');
  assert.equal(result(), '20');
  state = undefined;
  assert.equal(result(), '6');
});

test('rectangle and calculations share slider state; grid toggles independently', () => {
  state = undefined;
  const shape = {...card, inputs: [
    card.inputs[0], {id:'days',type:'slider',label:'Height',min:1,max:8,step:1,default:3},
    {id:'grid',type:'toggle',label:'Grid',default:true},
  ], outputs: [...card.outputs, {label:'Perimeter',expr:['*',2,['+','hours','days']]}], figure:{type:'rectangle',label:'Rectangle',width:'hours',height:'days',grid:'grid'}};
  const element = Layer({code:JSON.stringify(shape),children:fallback});
  const render = () => element.type(element.props);
  const svg = () => { const el = render().children.at(-1); return el.type(el.props); };
  const ratio = () => { const {width,height} = svg().children[0].props; return width/height; };
  assert.ok(Math.abs(ratio() - 2/3) < 1e-12);
  assert.equal(svg().children[1].type, 'path');
  render().children[2].children[1].props.onChange({currentTarget:{value:'4'}});
  assert.ok(Math.abs(ratio() - 4/3) < 1e-12);
  assert.equal(render().children[5].children[2].children[0], '12');
  assert.equal(render().children[6].children[2].children[0], '14');
  render().children[3].children[1].props.onChange({currentTarget:{value:'2'}});
  assert.ok(Math.abs(ratio() - 2) < 1e-12);
  assert.equal(render().children[5].children[2].children[0], '8');
  assert.equal(render().children[6].children[2].children[0], '12');
  render().children[3].children[1].props.onChange({currentTarget:{value:'3'}});
  render().children[4].children[1].props.onChange({currentTarget:{checked:false}});
  assert.equal(svg().children[1], null);
  assert.ok(Math.abs(ratio() - 4/3) < 1e-12);
  render().children[2].children[1].props.onChange({currentTarget:{value:'0'}});
  assert.equal(svg(), null);
  const resetCard = Layer({code:JSON.stringify({...shape,reset:{label:'Reset'}}),children:fallback});
  const renderReset = () => resetCard.type(resetCard.props);
  const button = renderReset().children.find(child => child?.type === 'button');
  assert.equal(button.props.type, 'button');
  button.props.onClick();
  const resetTree = renderReset();
  assert.equal(resetTree.children[2].children[1].props.value, 2);
  assert.equal(resetTree.children[3].children[1].props.value, 3);
  assert.equal(resetTree.children[4].children[1].props.checked, true);
  assert.equal(resetTree.children[6].children[2].children[0], '6');
  const resetFigure = resetTree.children.at(-1);
  assert.equal(resetFigure.type(resetFigure.props).children[1].type, 'path');
  assert.equal(Layer({code:JSON.stringify({...shape,reset:{label:''}}),children:fallback}),fallback);
  for (const figure of [{...shape.figure, width:'grid'}, {...shape.figure, grid:'hours'}]) {
    assert.equal(Layer({code:JSON.stringify({...shape,figure}),children:fallback}),fallback);
  }
});
