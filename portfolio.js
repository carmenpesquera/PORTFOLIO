const escena = document.querySelector(".escena");
const controles = document.querySelector(".controles");
const selector = document.querySelector(".selector");
const botones = [...selector.querySelectorAll("button")];
const anuncio = document.querySelector("#proyecto-actual");
const movimientoReducido = window.matchMedia("(prefers-reduced-motion: reduce)");

const proyectos = [...escena.querySelectorAll(".proyecto")].map(elemento => {
  const imagen = elemento.querySelector("img");
  return {
    clave: elemento.dataset.proyecto,
    elemento,
    enlace: elemento.querySelector(".enlace-proyecto"),
    titulo: elemento.querySelector("h2"),
    detalles: elemento.querySelectorAll(".disciplina, .descripcion, .llamada"),
    imagenLista: imagen.decode?.().catch(() => {})
  };
});

let activo = proyectos.find(proyecto => `#${proyecto.clave}` === location.hash) ?? proyectos[0];
let solicitado = activo;
let cambiando = false;

function mostrarProyecto(proyecto, saliente) {
  const trasladarFoco = document.activeElement === activo.enlace && proyecto !== activo;
  activo = proyecto;
  escena.dataset.activo = proyecto.clave;

  for (const item of proyectos) {
    item.elemento.inert = item !== proyecto;
    if (item === proyecto) {
      item.elemento.dataset.estado = "activo";
      item.elemento.removeAttribute("aria-hidden");
    } else {
      item.elemento.dataset.estado = item === saliente ? "saliente" : "oculto";
      item.elemento.setAttribute("aria-hidden", "true");
    }
  }

  for (const boton of botones) {
    boton.setAttribute("aria-pressed", String(boton.dataset.proyecto === proyecto.clave));
  }

  if (trasladarFoco) proyecto.enlace.focus({ preventScroll: true });
}

function puedeAnimar() {
  return !movimientoReducido.matches && typeof escena.animate === "function";
}

function animarFicha(proyecto, entrando, demora = 0, desdeArriba = false) {
  const opciones = {
    delay: demora,
    duration: entrando ? 460 : 260,
    easing: entrando ? "cubic-bezier(.16, 1, .3, 1)" : "cubic-bezier(.48, 0, .74, .44)",
    fill: "both"
  };
  const sentido = entrando && !desdeArriba ? 1 : -1;
  const tituloVisible = { transform: "translateY(0)" };
  const tituloOculto = { transform: `translateY(${sentido * 110}%)` };
  const detalleVisible = { opacity: 1, transform: "translateY(0)" };
  const detalleOculto = { opacity: 0, transform: `translateY(${sentido * 8}px)` };

  return [
    proyecto.titulo.animate(entrando ? [tituloOculto, tituloVisible] : [tituloVisible, tituloOculto], opciones),
    ...[...proyecto.detalles].map(detalle =>
      detalle.animate(entrando ? [detalleOculto, detalleVisible] : [detalleVisible, detalleOculto], opciones)
    )
  ];
}

function animarPortada(proyecto, saliente) {
  const adelante = proyectos.indexOf(proyecto) > proyectos.indexOf(saliente);
  return proyecto.enlace.animate(
    [
      { clipPath: adelante ? "inset(100% 0 0 0)" : "inset(0 0 100% 0)" },
      { clipPath: "inset(0 0 0 0)" }
    ],
    { duration: 580, easing: "cubic-bezier(.58, .08, .22, 1)", fill: "both" }
  );
}

function esperar(animaciones) {
  return Promise.allSettled(animaciones.map(animacion => animacion.finished));
}

function actualizarDireccion(proyecto) {
  const destino = `#${proyecto.clave}`;
  if (location.hash !== destino) history.replaceState(history.state, "", destino);
}

async function cambiarProyecto() {
  if (cambiando || solicitado === activo) return;
  cambiando = true;

  while (solicitado !== activo) {
    const destino = solicitado;
    await destino.imagenLista;
    if (solicitado !== destino) continue;

    if (!puedeAnimar()) {
      mostrarProyecto(destino);
      actualizarDireccion(destino);
      continue;
    }

    const anterior = activo;
    const salida = animarFicha(anterior, false);
    await esperar(salida);

    // Atender la selección más reciente cuando el título ya ha salido.
    const siguiente = solicitado;
    const animar = puedeAnimar();
    mostrarProyecto(siguiente, animar && siguiente !== anterior ? anterior : undefined);
    if (siguiente !== anterior) actualizarDireccion(siguiente);
    salida.forEach(animacion => animacion.cancel());

    if (animar) {
      const entrada = siguiente === anterior
        ? animarFicha(siguiente, true, 0, true)
        : [animarPortada(siguiente, anterior), ...animarFicha(siguiente, true, 285)];
      await esperar(entrada);
      mostrarProyecto(siguiente);
      entrada.forEach(animacion => animacion.cancel());
    }
  }

  anuncio.textContent = activo.titulo.textContent;
  cambiando = false;
}

function seleccionarProyecto(proyecto) {
  solicitado = proyecto;
  cambiarProyecto();
}

function desplazarProyecto(sentido) {
  const destino = proyectos[proyectos.indexOf(solicitado) + sentido];
  if (destino) seleccionarProyecto(destino);
}

selector.addEventListener("click", evento => {
  const boton = evento.target.closest("button[data-proyecto]");
  if (!boton) return;
  seleccionarProyecto(proyectos.find(proyecto => proyecto.clave === boton.dataset.proyecto));
});

document.addEventListener("keydown", evento => {
  if (evento.altKey || evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
  const anterior = ["ArrowLeft", "ArrowUp", "PageUp"].includes(evento.key);
  const siguiente = ["ArrowRight", "ArrowDown", "PageDown"].includes(evento.key);
  if (!anterior && !siguiente) return;
  evento.preventDefault();
  desplazarProyecto(anterior ? -1 : 1);
});

const rueda = { instante: 0, sentido: 0, distancia: 0, usada: false };
window.addEventListener("wheel", evento => {
  if (evento.ctrlKey || evento.metaKey) return;
  const modo = evento.deltaMode;
  const delta = Math.abs(evento.deltaY) >= Math.abs(evento.deltaX) ? evento.deltaY : evento.deltaX;
  if (!delta) return;

  const ahora = performance.now();
  const sentido = Math.sign(delta);
  if (sentido !== rueda.sentido || ahora - rueda.instante > 160) {
    rueda.distancia = 0;
    rueda.usada = false;
  }
  rueda.instante = ahora;
  rueda.sentido = sentido;
  rueda.distancia += Math.abs(delta) * (modo === 1 ? 16 : modo === 2 ? innerHeight : 1);

  if (rueda.distancia >= 38 && !rueda.usada) {
    rueda.usada = true;
    desplazarProyecto(sentido);
  }
}, { passive: true });

let toque;
let evitarClic = false;
escena.addEventListener("pointerdown", evento => {
  if (!evento.isPrimary) return;
  evitarClic = false;
  if (evento.pointerType === "touch") {
    toque = { id: evento.pointerId, x: evento.clientX, y: evento.clientY };
  }
});

escena.addEventListener("pointercancel", evento => {
  if (toque?.id === evento.pointerId) toque = undefined;
});

escena.addEventListener("pointerup", evento => {
  if (toque?.id !== evento.pointerId) return;
  const x = toque.x - evento.clientX;
  const y = toque.y - evento.clientY;
  toque = undefined;
  const distancia = Math.abs(y) >= Math.abs(x) ? y : x;
  if (Math.abs(distancia) >= 44) {
    evitarClic = true;
    desplazarProyecto(Math.sign(distancia));
  }
});

escena.addEventListener("click", evento => {
  if (evitarClic && evento.detail > 0) {
    evento.preventDefault();
    evitarClic = false;
  }
}, true);

window.addEventListener("hashchange", () => {
  const proyecto = proyectos.find(item => `#${item.clave}` === location.hash);
  if (proyecto) seleccionarProyecto(proyecto);
});

movimientoReducido.addEventListener?.("change", () => {
  if (movimientoReducido.matches) {
    escena.getAnimations?.({ subtree: true }).forEach(animacion => animacion.cancel());
  }
});

mostrarProyecto(activo);
controles.hidden = false;
