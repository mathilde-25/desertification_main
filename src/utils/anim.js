import anime from 'animejs';

export function normalizeEase(easing) {
  if (!easing || typeof easing !== 'string') return 'easeOutQuad';
  let e = easing.trim();
  if (e === 'outQuad') return 'easeOutQuad';
  if (e === 'inOutQuad') return 'easeInOutQuad';
  if (e === 'inOutCubic') return 'easeInOutCubic';
  if (e === 'outCubic') return 'easeOutCubic';
  if (e === 'outBack') return 'easeOutBack';
  if (e.startsWith('outElastic')) return 'easeOutElastic(1, .6)';
  return e;
}

export function anim(targets, params = {}) {
  const animeFn = (typeof anime === 'function') ? anime : (anime?.default || anime);

  // If called like anim({ targets: ..., x: ..., duration: ... })
  if (typeof targets === 'object' && targets !== null && !params.targets && targets.targets !== undefined) {
    const { targets: t, easing, ease, ...rest } = targets;
    return animeFn({
      targets: t,
      ...rest,
      easing: normalizeEase(ease || easing)
    });
  }

  // If called like anim(targets, { x: ..., duration: ... })
  const { easing, ease, ...rest } = params;
  return animeFn({
    targets,
    ...rest,
    easing: normalizeEase(ease || easing)
  });
}

export default anim;
