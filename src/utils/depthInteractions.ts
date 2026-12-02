const depthSurfaceSelector = [
  '.stat-card',
  '.insight-panel',
  '.recent-case-panel',
  '.repository-stats .stat-item',
  '.activity-panel',
  '.repository-toolbar',
  '.case-table-wrap',
  '.case-info-card',
  '.case-evidence-card',
  '.related-case-card',
  '.repository-discussion-panel',
  '.workspace-hero',
  '.workspace-panel',
  '.features .border.rounded-3',
  '#how-it-works article',
  '#audience article',
  '.note-card',
  '.collection-row',
  '.settings-panel',
  '.summary-panel',
  '.session-dialog',
  '.message-sidebar',
  '.thread-header',
  '.compose-body',
  '.contact-details',
  '.profile-banner',
  '.profile-panel',
  '.verification-panel',
  '.organization-panel',
  '.organization-card',
  '.create-panel',
  '.members-panel',
  '.access-card',
  '.auth-container',
  '.admin-login-card',
  '.admin-content .card',
  '.admin-content .metric-card',
  '.admin-content .overview-card',
  '.admin-content .report-card',
  '.admin-content .data-panel',
  '.admin-content .metric-panel',
  '.admin-content .overview-panel',
  '.admin-content .security-panel',
  '.archives-header',
  '.archives-filters',
  '.archives-table-wrapper',
  '.case-header',
  '.case-tracking-container',
  '.evidence-modal',
  '.evidence-preview-dialog'
].join(',');

function closestDepthSurface(target: EventTarget | null): HTMLElement | null {
  if (!(target instanceof Element)) return null;
  return target.closest<HTMLElement>(depthSurfaceSelector);
}

export function installDepthInteractions(root: Document = document): () => void {
  const view = root.defaultView;
  const reducedMotion = view?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;
  if (reducedMotion) return () => undefined;

  const onPointerMove = (event: Event) => {
    const pointer = event as PointerEvent;
    if (pointer.pointerType === 'touch') return;

    const surface = closestDepthSurface(pointer.target);
    if (!surface) return;

    const bounds = surface.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;

    const x = Math.min(1, Math.max(0, (pointer.clientX - bounds.left) / bounds.width));
    const y = Math.min(1, Math.max(0, (pointer.clientY - bounds.top) / bounds.height));
    const rotateX = ((0.5 - y) * 5.5).toFixed(2);
    const rotateY = ((x - 0.5) * 5.5).toFixed(2);

    surface.classList.add('dess-tilt-card', 'dess-tilt-card-active');
    surface.style.setProperty('--dess-tilt-x', `${rotateX}deg`);
    surface.style.setProperty('--dess-tilt-y', `${rotateY}deg`);
  };

  const onPointerOut = (event: Event) => {
    const pointer = event as PointerEvent;
    const surface = closestDepthSurface(pointer.target);
    if (!surface) return;

    const nextTarget = pointer.relatedTarget;
    if (nextTarget instanceof Node && surface.contains(nextTarget)) return;

    surface.classList.remove('dess-tilt-card-active');
    surface.style.removeProperty('--dess-tilt-x');
    surface.style.removeProperty('--dess-tilt-y');
  };

  root.addEventListener('pointermove', onPointerMove, { passive: true });
  root.addEventListener('pointerout', onPointerOut, { passive: true });

  return () => {
    root.removeEventListener('pointermove', onPointerMove);
    root.removeEventListener('pointerout', onPointerOut);
    root.querySelectorAll<HTMLElement>('.dess-tilt-card').forEach((surface) => {
      surface.classList.remove('dess-tilt-card', 'dess-tilt-card-active');
      surface.style.removeProperty('--dess-tilt-x');
      surface.style.removeProperty('--dess-tilt-y');
    });
  };
}
