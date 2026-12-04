/* Animaciones con GSAP. Si la libreria no carga o se pide menos movimiento, todo se ve quieto. */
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
    // barra de progreso y sombra del menu
    const barra = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'progreso' }));
    barra.setAttribute('aria-hidden', 'true');
    gsap.to(barra, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .3 } });
    const menu = document.querySelector('.nav');
    ScrollTrigger.create({ start: 40, end: 'max', toggleClass: { targets: menu, className: 'con-sombra' } });

    // portada: la foto se asienta; al bajar, foto y texto se separan en profundidad
    gsap.from('.hero--place .hero__bg img', { scale: 1.18, duration: 2.2, ease: 'power3.out' });
    gsap.to('.hero--place .hero__bg', { yPercent: 16, ease: 'none', scrollTrigger: atado('.hero--place', 'top top', 'bottom top', true) });
    gsap.to('.hero--place > .wrap', { y: -60, ease: 'none', scrollTrigger: atado('.hero--place', '35% top', 'bottom top', true) });

    // oferta de la portada: los servicios suben uno tras otro y el punto aparece con ellos
    gsap.from('.oferta li', { y: 26, opacity: 0, duration: .7, delay: .5, stagger: .12, ease: 'back.out(1.8)', clearProps: 'transform,opacity' });

    // titulos que se descubren de abajo arriba, y su texto detras
    todos('main .section-head').forEach(cab => {
      const tl = gsap.timeline({ scrollTrigger: alVer(cab) });
      tl.from(cab.querySelector('h2'), { y: 48, clipPath: 'inset(0 0 100% 0)', duration: .9, ease: 'power4.out', clearProps: 'transform,clipPath' });
      const p = cab.querySelector('p');
      if (p) tl.from(p, { y: 20, opacity: 0, duration: .6, ease: 'power3.out', clearProps: 'transform,opacity' }, '-=.55');
    });

    // precios: cada fila entra desde un lado y el importe cuenta hasta su valor
    todos('.menu-groups .rows').forEach(lista => {
      gsap.from(lista.querySelectorAll('li'), { x: -36, opacity: 0, duration: .7, stagger: .09, ease: 'power3.out',
        clearProps: 'transform,opacity', scrollTrigger: alVer(lista) });
      lista.querySelectorAll('.rows__value').forEach((celda, i) => {
        const texto = celda.textContent, fin = parseInt(texto, 10);
        if (!fin) return;
        const n = { v: 0 };
        gsap.to(n, { v: fin, duration: 1.1, delay: i * .09, ease: 'power2.out', scrollTrigger: alVer(lista),
          onUpdate: () => { celda.textContent = texto.replace(/^\d+/, Math.round(n.v)); } });
      });
    });

    // fotos: cortinilla al aparecer y profundidad dentro del marco (la del local ya tiene su propio efecto)
    todos('.pair > .shot, .trio > .shot, #cita .pl-photo').forEach((marco, i) => {
      gsap.fromTo(marco, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.15,
        delay: (i % 3) * .12, ease: 'power4.inOut', clearProps: 'clipPath', scrollTrigger: alVer(marco, 'top 90%') });
      const foto = marco.querySelector('img');
      gsap.fromTo(foto, { '--py': '-5%' }, { '--py': '5%', ease: 'none', scrollTrigger: atado(marco, 'top bottom', 'bottom top') });
      gsap.fromTo(foto, { '--z': 1.34 }, { '--z': 1.13, duration: 1.8, ease: 'power3.out', scrollTrigger: alVer(marco, 'top 90%') });
    });

    // seccion oscura: se abre hasta ocupar todo el ancho
    gsap.fromTo('#local', { clipPath: 'inset(0% 6% 0% 6% round 32px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)',
      ease: 'none', scrollTrigger: atado('#local', 'top bottom', 'top 30%') });

    // ubicacion: el nombre del barrio se desliza y los datos entran en cadena
    gsap.fromTo('#visita .type-moment', { x: -90, opacity: .15 }, { x: 0, opacity: 1, ease: 'none',
      scrollTrigger: atado('#visita .type-moment', 'top bottom', 'top 45%') });
    gsap.from('#visita .hours > *, #visita .visit__col .btn, #visita .visit__rows > li', { y: 22, opacity: 0, duration: .6,
      stagger: .06, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: alVer('#visita .visit') });

    // formulario: los campos se montan uno tras otro
    gsap.from('#cita .form > *', { y: 26, opacity: 0, duration: .6, stagger: .07, ease: 'power3.out',
      clearProps: 'transform,opacity', scrollTrigger: alVer('#cita .form') });

    // pie: el nombre sube letra a letra
    const nombre = document.querySelector('.close__word');
    if (nombre) {
      const texto = nombre.textContent.trim();
      nombre.replaceChildren(...[...texto].map(c => Object.assign(document.createElement('span'), { className: 'letra', textContent: c })));
      gsap.from(nombre.children, { yPercent: 70, rotation: 8, opacity: 0, duration: .8, stagger: .06, ease: 'back.out(1.6)',
        scrollTrigger: alVer(nombre, 'top 95%') });
    }
    gsap.from('.closing__links .grid > *, .footer__nav > *', { y: 24, opacity: 0, duration: .6, stagger: .08, ease: 'power3.out',
      clearProps: 'transform,opacity', scrollTrigger: alVer('.closing__links', 'top 95%') });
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
      return () => { boton.removeEventListener('pointermove', mueve); boton.removeEventListener('pointerleave', suelta); boton.style.translate = ''; };
    });
    return () => quitar.forEach(f => f());
  });

  addEventListener('load', () => ScrollTrigger.refresh());
})();
