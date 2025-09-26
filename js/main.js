document.addEventListener("DOMContentLoaded", cargarDatos);

const btnBuscar = document.getElementById("btnBuscar");
const inputBuscar = document.getElementById("inputBuscar");
const lista = document.getElementById("lista");

let peliculas = [];

btnBuscar.addEventListener("click", filtrarPeliculas);

inputBuscar.addEventListener("keypress", function(e) {
    if (e.key === "Enter") {
        filtrarPeliculas();
    }
});

// Cargar datos desde API
async function cargarDatos() {
    try {
        const respuesta = await fetch("https://japceibal.github.io/japflix_api/movies-data.json");
        peliculas = await respuesta.json();
        lista.innerHTML = "<p class='text-light'>Ingrese un término de búsqueda y presione 'Buscar'.</p>";
    } catch (error) {
        console.error("Error al cargar los datos:", error);
        lista.innerHTML = "<p class='text-light'>No se pudieron cargar las películas.</p>";
    }
}

// Filtrar películas
function filtrarPeliculas() {
    const termino = inputBuscar.value.trim().toLowerCase();

    if (!termino) {
        lista.innerHTML = "<p class='text-light'>Por favor ingrese algo para buscar.</p>";
        return;
    }

    const resultados = peliculas.filter(pelicula => {
        const title = pelicula.title.toLowerCase();
        const tagline = (pelicula.tagline || "").toLowerCase();
        const overview = (pelicula.overview || "").toLowerCase();
        const genres = pelicula.genres.map(g => g.name.toLowerCase());

        return title.includes(termino) ||
               tagline.includes(termino) ||
               overview.includes(termino) ||
               genres.some(g => g.includes(termino));
    });

    if (resultados.length === 0) {
        lista.innerHTML = "<p class='text-light'>No se encontraron películas.</p>";
    } else {
        mostrarPeliculas(resultados);
    }
}

// Mostrar resultados en la lista
function mostrarPeliculas(arrayPeliculas) {
    lista.innerHTML = "";

    arrayPeliculas.forEach(pelicula => {
        const li = document.createElement("li");
        li.className = "list-group-item bg-dark text-light d-flex flex-column mb-2 rounded p-3 movie-card";
        li.style.cursor = "pointer";

        const titulo = document.createElement("h4");
        titulo.textContent = pelicula.title;

        const descripcion = document.createElement("p");
        descripcion.textContent = pelicula.tagline || "Sin descripción";

        const estrellas = document.createElement("div");
        estrellas.className = "stars mb-2";

        const rating = Math.ceil(pelicula.vote_average / 2);
        for (let i = 1; i <= 5; i++) {
            const span = document.createElement("span");
            span.className = i <= rating ? "fa fa-star checked" : "fa fa-star";
            estrellas.appendChild(span);
        }

        li.appendChild(titulo);
        li.appendChild(descripcion);
        li.appendChild(estrellas);
        li.addEventListener("click", () => mostrarDetalles(pelicula));
        lista.appendChild(li);
    });
}

// Función mostrarDetalles usando offcanvas y dropdown
function mostrarDetalles(pelicula) {
    // Actualizar contenido del offcanvas
    document.getElementById("detalleTitulo").textContent = pelicula.title;
    document.getElementById("detalleDescripcion").textContent = pelicula.tagline || "Sin descripción";

    // Rating en estrellas
    const estrellasDiv = document.getElementById("detalleRating");
    estrellasDiv.innerHTML = "";
    const rating = Math.ceil(pelicula.vote_average / 2);
    for (let i = 1; i <= 5; i++) {
        const span = document.createElement("span");
        span.className = i <= rating ? "fa fa-star checked" : "fa fa-star";
        estrellasDiv.appendChild(span);
    }

    // Datos adicionales para el dropdown
    document.getElementById("detalleAno").textContent = "Año de lanzamiento: " + (pelicula.release_date ? pelicula.release_date.split("-")[0] : "N/A");
    document.getElementById("detalleDuracion").textContent = "Duración: " + (pelicula.runtime ? pelicula.runtime + " min" : "N/A");
    document.getElementById("detallePresupuesto").textContent = "Presupuesto: $" + (pelicula.budget ? pelicula.budget.toLocaleString() : "N/A");
    document.getElementById("detalleGanancias").textContent = "Ganancias: $" + (pelicula.revenue ? pelicula.revenue.toLocaleString() : "N/A");

    // Mostrar el offcanvas
    var offcanvasElement = document.getElementById('offcanvasDetalles');
    var bsOffcanvas = new bootstrap.Offcanvas(offcanvasElement);
    bsOffcanvas.show();
}
