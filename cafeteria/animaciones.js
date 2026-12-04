/* Animaciones con GSAP. Si la libreria no carga o se pide menos movimiento, todo se ve quieto.
   Para ocultar se usa opacity (nunca autoAlpha ni visibility): el teclado sigue llegando a todo. */
(() => {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();
  const todos = s => gsap.utils.toArray(s);
  // una sola vez, al entrar en pantalla
  const alVer = (el, start = 'top 86%') => ({ trigger: el, start, once: true });
  // ligado al desplazamiento
  const atado = (el, start, end, scrub = .6) => ({ trigger: el, start, end, scrub });

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // entradas con algo que se puede enfocar dentro: si llega el foco, terminan al momento
    const entradas = [];
    const alEnfocar = (zona, anim) => entradas.push([zona, anim]);
    const enfoque = e => entradas.forEach(([zona, anim]) => { if (zona.contains(e.target)) anim.progress(1); });
    document.addEventListener('focusin', enfoque);

    // barra de progreso y sombra del menu
    const barra = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'progreso' }));
    barra.setAttribute('aria-hidden', 'true');
    gsap.to(barra, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .3 } });
    ScrollTrigger.create({ start: 40, end: 'max', toggleClass: { targets: document.querySelector('.nav'), className: 'con-sombra' } });

    // portada: la foto se asienta; al bajar, foto y texto se separan en profundidad.
    // Se animan variables CSS porque motion.js ya usa la propiedad scale de la foto en su entrada.
    gsap.fromTo('.hero--place .hero__bg > img', { '--hz': 1.18 }, { '--hz': 1, duration: 2.2, ease: 'power3.out' });
    gsap.fromTo('.hero--place > .hero__bg', { '--hy': '0%' }, { '--hy': '16%', ease: 'none',
      scrollTrigger: atado('.hero--place', 'top top', 'bottom top', true) });
    gsap.to('.hero--place > .wrap', { y: -60, ease: 'none', scrollTrigger: atado('.hero--place', '35% top', 'bottom top', true) });

    // oferta de la portada: los productos suben uno tras otro y el punto aparece con ellos
    gsap.from('.oferta li', { y: 26, opacity: 0, duration: .7, delay: .5, stagger: .12, ease: 'back.out(1.8)', clearProps: 'transform,opacity' });

    // titulos que se descubren de abajo arriba, y su texto detras
    todos('main .section-head').forEach(cab => {
      const tl = gsap.timeline({ scrollTrigger: alVer(cab) });
      tl.from(cab.querySelector('h2'), { y: 48, clipPath: 'inset(0 0 100% 0)', duration: .9, ease: 'power4.out', clearProps: 'transform,clipPath' });
      const p = cab.querySelector('p');
      if (p) tl.from(p, { y: 20, opacity: 0, duration: .6, ease: 'power3.out', clearProps: 'transform,opacity' }, '-=.55');
    });

    // precios: el titulo del grupo aparece, cada fila entra desde un lado, con su importe real
    todos('.menu-groups > div').forEach(grupo => {
      gsap.from(grupo.querySelector('h3'), { y: 18, opacity: 0, duration: .6, ease: 'power3.out',
        clearProps: 'transform,opacity', scrollTrigger: alVer(grupo) });
      gsap.from(grupo.querySelectorAll('.rows > li'), { x: -36, opacity: 0, duration: .7, stagger: .09, ease: 'power3.out',
        clearProps: 'transform,opacity', scrollTrigger: alVer(grupo) });
    });

    // fotos: cortinilla al aparecer y profundidad dentro del marco (la de #visita ya tiene su propio efecto)
    todos('.pair > .shot, #local .pl-photo, .trio > .shot, #cita .pl-photo').forEach((marco, i) => {
      alEnfocar(marco, gsap.fromTo(marco, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.15,
        delay: (i % 3) * .12, ease: 'power4.inOut', clearProps: 'clipPath', scrollTrigger: alVer(marco, 'top 90%') }));
      const foto = marco.querySelector('img');
      gsap.fromTo(foto, { '--py': '-5%' }, { '--py': '5%', ease: 'none', scrollTrigger: atado(marco, 'top bottom', 'bottom top') });
      gsap.fromTo(foto, { '--z': 1.34 }, { '--z': 1.13, duration: 1.8, ease: 'power3.out', scrollTrigger: alVer(marco, 'top 90%') });
    });

    // seccion oscura: se abre hasta ocupar todo el ancho, y su texto sube en cadena
    gsap.fromTo('#local', { clipPath: 'inset(0% 6% 0% 6% round 32px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)',
      ease: 'none', scrollTrigger: atado('#local', 'top bottom', 'top 30%') });
    gsap.from('#local .historia__texto > p', { y: 34, opacity: 0, duration: .8, stagger: .14, ease: 'power3.out',
      clearProps: 'transform,opacity', scrollTrigger: alVer('#local .historia__texto') });

    // ubicacion: el nombre del barrio sube una vez y los datos entran en cadena
    gsap.from('#visita .visit__address', { y: 28, opacity: 0, duration: .8, ease: 'power3.out',
      clearProps: 'transform,opacity', scrollTrigger: alVer('#visita .visit__address') });
    alEnfocar(document.querySelector('#visita .visit'), gsap.from('#visita .visit__zona, #visita .hours > *, #visita .wa > p', {
      y: 22, opacity: 0, duration: .6, stagger: .06, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: alVer('#visita .visit') }));
    // el boton solo se funde: motion.css ya tiene una transicion sobre su transform
    alEnfocar(document.querySelector('#visita .wa'), gsap.from('#visita .wa > .btn', {
      opacity: 0, duration: .8, delay: .4, clearProps: 'opacity', scrollTrigger: alVer('#visita .wa') }));

    // formulario: los campos se montan uno tras otro
    alEnfocar(document.querySelector('#cita .form'), gsap.from('#cita .form > *', { y: 26, opacity: 0, duration: .6, stagger: .07,
      ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: alVer('#cita .form') }));

    // pie: el nombre sube letra a letra y despues entran los datos
    const nombre = document.querySelector('.close__word');
    const marca = nombre.textContent.trim();
    nombre.replaceChildren(...[...marca].map(c => Object.assign(document.createElement('span'), { className: 'letra', textContent: c })));
    gsap.from(nombre.children, { yPercent: 70, rotation: 8, opacity: 0, duration: .8, stagger: .06, ease: 'back.out(1.6)',
      scrollTrigger: alVer(nombre, 'top 95%') });
    alEnfocar(document.querySelector('.closing__links'), gsap.from('.closing__links .grid > *, .footer__nav > *, .footer__legal > *', {
      y: 24, opacity: 0, duration: .6, stagger: .06, ease: 'power3.out', clearProps: 'transform,opacity',
      scrollTrigger: alVer('.closing__links', 'top 95%') }));

    // al volver a "menos movimiento": se quita lo que GSAP no deshace solo
    return () => {
      document.removeEventListener('focusin', enfoque);
      barra.remove();
      nombre.textContent = marca;
    };
  });

  // con raton: los botones principales se inclinan hacia el cursor
  mm.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', () => {
    const quitar = todos('.btn--primary').map(boton => {
      const p = { x: 0, y: 0 };
      const pinta = () => { boton.style.translate = `${p.x}px ${p.y}px`; };
      const mueve = e => {
        const r = boton.getBoundingClientRect();
        gsap.to(p, { x: (e.clientX - r.left - r.width / 2) * .18, y: (e.clientY - r.top - r.height / 2) * .3, duration: .3, onUpdate: pinta, overwrite: true });
      };
      const suelta = () => gsap.to(p, { x: 0, y: 0, duration: .7, ease: 'elastic.out(1, .4)', onUpdate: pinta, overwrite: true });
      boton.addEventListener('pointermove', mueve);
      boton.addEventListener('pointerleave', suelta);
      return () => { boton.removeEventListener('pointermove', mueve); boton.removeEventListener('pointerleave', suelta); gsap.killTweensOf(p); boton.style.translate = ''; };
    });
    return () => quitar.forEach(f => f());
  });

  addEventListener('load', () => ScrollTrigger.refresh());
})();
