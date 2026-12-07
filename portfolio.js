const proyectos = {
  aiko: {
    nombre: "Aiko cacao",
    disciplina: "Identidad visual · Packaging",
    descripcion: "Una marca de chocolate pensada para regalar y convertir la degustación en un ritual. El proyecto reúne identidad, packaging y coleccionables.",
    marca: "aiko",
    subtitulo: "cacao",
    imagen: "",
    alt: ""
  },
  alivio: {
    nombre: "Alivio",
    disciplina: "Diseño de producto · Bienestar animal",
    descripcion: "Un kit de bienestar auditivo para perros sensibles al ruido, diseñado para facilitar una habituación progresiva.",
    marca: "alivio",
    subtitulo: "diseño de producto",
    imagen: "",
    alt: ""
  }
};

const selector = document.querySelector(".selector");
const botones = selector.querySelectorAll("button");
const nombre = document.querySelector("#nombre-proyecto");
const disciplina = document.querySelector("#disciplina");
const descripcion = document.querySelector("#descripcion");
const portada = document.querySelector("#portada");
const marca = document.querySelector("#marca");
const foto = document.querySelector("#foto-proyecto");
const leyenda = document.querySelector("#leyenda");
const movimientoReducido = window.matchMedia("(prefers-reduced-motion: reduce)");

function mostrarPortadaTipografica() {
  foto.hidden = true;
  marca.hidden = false;
  leyenda.hidden = false;
}

function mostrarProyecto(clave, animar = true) {
  const proyecto = proyectos[clave];
  nombre.textContent = proyecto.nombre;
  disciplina.textContent = proyecto.disciplina;
  descripcion.textContent = proyecto.descripcion;
  portada.dataset.proyecto = clave;

  const subtitulo = document.createElement("span");
  subtitulo.textContent = proyecto.subtitulo;
  marca.replaceChildren(document.createTextNode(proyecto.marca), subtitulo);

  mostrarPortadaTipografica();
  foto.alt = proyecto.alt;
  if (proyecto.imagen) {
    foto.src = proyecto.imagen;
  } else {
    foto.removeAttribute("src");
  }

  for (const boton of botones) {
    boton.setAttribute("aria-pressed", String(boton.dataset.proyecto === clave));
  }

  if (animar && !movimientoReducido.matches && portada.animate) {
    const fotogramas = [{ opacity: 0.4, transform: "translateY(8px)" }, { opacity: 1, transform: "translateY(0)" }];
    for (const elemento of [portada, nombre]) {
      elemento.getAnimations().forEach(animacion => animacion.cancel());
      elemento.animate(fotogramas, { duration: 260, easing: "ease-out" });
    }
  }
}

foto.addEventListener("load", () => {
  if (!foto.hasAttribute("src") || !foto.naturalWidth) return;
  foto.hidden = false;
  marca.hidden = true;
  leyenda.hidden = true;
});
foto.addEventListener("error", mostrarPortadaTipografica);

for (const boton of botones) {
  boton.addEventListener("click", () => {
    mostrarProyecto(boton.dataset.proyecto);
    nombre.focus({ preventScroll: true });
  });
}

mostrarProyecto("aiko", false);
selector.hidden = false;
