// Interface for VNode
export interface VNode {
  type: string | ComponentFunction;
  props: Record<string, any>;
  children: (VNode | string | number)[];
}

export interface ComponentProps {
  children?: (VNode | string | number)[];
  [key: string]: any;
}

export type ComponentFunction = (props: ComponentProps) => VNode;

export function createElement(
 type: string | ComponentFunction,
 props: Record<string, any> | null,
 ...children: (VNode | string | number)[]
): VNode {

 const finalProps = props || {};
  const flatChildren = children
    .flat()
    .filter(c => c !== null && c !== undefined && typeof c !== 'boolean');

 finalProps.children = flatChildren; 

 return { 
    type, 
    props: finalProps, 
    children: flatChildren 
  };
}

export function createFragment(
  props: Record<string, any> | null,
  ...children: (VNode | string | number)[]
): VNode {
  return createElement('fragment', props, ...children);
}


export function renderToDOM(vnode: VNode | string | number): Node {
  if (typeof vnode === 'string' || typeof vnode === 'number') {
    return document.createTextNode(String(vnode));
  }
  if (typeof vnode.type === 'function') {
    const rendered = vnode.type(vnode.props);
    return renderToDOM(rendered);
  }

  if (vnode.type === 'fragment') {
    const fragment = document.createDocumentFragment();
    vnode.children.forEach(child => {
      fragment.appendChild(renderToDOM(child));
    });
    return fragment;
  }
  const SVG_TAGS = new Set([
    'svg', 'g', 'path', 'rect', 'circle', 'ellipse', 'polyline', 'polygon', 'line', 'text', 'defs', 'use', 'clipPath'
  ]);
  const isSvg = typeof vnode.type === 'string' && SVG_TAGS.has(vnode.type);
  const el = isSvg
    ? document.createElementNS('http://www.w3.org/2000/svg', vnode.type as string)
    : document.createElement(vnode.type as string);

  const propsObj = vnode.props || {};
  for (const [key, value] of Object.entries(propsObj)) {
    if (key === 'children') {
            continue; 
        }
    if (key === 'ref' && typeof value === 'object' && value !== null && 'current' in value) {
        (value as { current: HTMLElement | null }).current = el as HTMLElement;
        continue;
    } else if (key === 'ref' && typeof value === 'function') {
        value(el); 
        continue;
    }
    if (key === 'className' && typeof value === 'string') {
      (el as HTMLElement).className = value;
    } else if (key === 'style') {
      if (value && typeof value === 'object') {
        for (const [styleKey, styleValue] of Object.entries(value)) {
          try {
            if (styleKey in el.style) {
              (el.style as any)[styleKey] = String(styleValue);
            } else {
              const cssKey = styleKey.replace(/[A-Z]/g, s => '-' + s.toLowerCase());
              el.style.setProperty(cssKey, String(styleValue));
            }
          } catch {
            const cssKey = styleKey.replace(/[A-Z]/g, s => '-' + s.toLowerCase());
            el.style.setProperty(cssKey, String(styleValue));
          }
        }
      } else if (typeof value === 'string') {
        el.setAttribute('style', value);
      }
  } else if (key.startsWith('on') && typeof value === 'function') {
      const eventName = key.slice(2).toLowerCase();
      el.addEventListener(eventName, value);
    } else {
      if (typeof value === 'boolean') {
        if (value) {
          el.setAttribute(key, ''); 
        } else {
          
        }
      } else if (value !== null && value !== undefined) {
        el.setAttribute(key, String(value));
      }
    }
  }

  vnode.children.forEach(child => {
    el.appendChild(renderToDOM(child));
  });

  return el;
}

let GLOBAL_STATE_ARRAY: any[] = [];
let HOOK_INDEX = 0;
let rootContainer: HTMLElement | null = null;
let rootVNode: VNode | null = null;

function reRender() {
    if (rootContainer && rootVNode) {
        HOOK_INDEX = 0; 
        
        rootContainer.innerHTML = ''; 
        rootContainer.appendChild(renderToDOM(rootVNode));
    }
}

let GLOBAL_STATE_VALUE: any = null;
let INITIAL_VALUE: any = null; 

export function useState<T>(initialValue: T): [() => T, (newValue: T) => void] {
    const stateIndex = HOOK_INDEX;
    
    if (GLOBAL_STATE_ARRAY[stateIndex] === undefined) {
        GLOBAL_STATE_ARRAY[stateIndex] = initialValue;
    }
    
    HOOK_INDEX++; 

    const get = () => GLOBAL_STATE_ARRAY[stateIndex] as T;
    
    const set = (newValue: T) => {
        if (GLOBAL_STATE_ARRAY[stateIndex] !== newValue) {
            GLOBAL_STATE_ARRAY[stateIndex] = newValue;
            reRender();
        }
    };
    
    return [get, set];
}

export function mount(vnode: VNode, container: HTMLElement): void {
    rootContainer = container;
    rootVNode = vnode; 
    container.innerHTML = '';
    container.appendChild(renderToDOM(vnode));
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      [elemName: string]: any;
    }
  }
}

export function useRef<T>(initialValue: T): { current: T } {
    const refIndex = HOOK_INDEX;

    if (GLOBAL_STATE_ARRAY[refIndex] === undefined) {
        GLOBAL_STATE_ARRAY[refIndex] = { current: initialValue };
    }

    HOOK_INDEX++; 
    return GLOBAL_STATE_ARRAY[refIndex] as { current: T };
}

