document.addEventListener("DOMContentLoaded", () => {
    // Datos: única fuente para textos y cuadrículas
    // QS World University Rankings 2027 (publicado el 18 de junio de 2026)
    // QS World University Rankings by Subject 2026: Art & Design (publicado el 25 de marzo de 2026)
    const datos = {
        universidades: { total: 1504, origen: 185, destino: 145 },
        // La UCh figura en el tramo 151-200; 155 es su lugar en el listado de QS
        escuelas: { total: 303, origen: 155, destino: 54 },
    };

    // Puntajes (0 a 100) tomados de las planillas QS
    const indicadores = {
        universidades: {
            etiquetas: [
                ["Reputación", "académica"],
                ["Reputación entre", "empleadores"],
                ["Docentes por", "estudiante"],
                ["Citas por", "docente"],
                ["Docentes", "internacionales"],
                ["Estudiantes", "internacionales"],
                ["Red internacional", "de investigación"],
                "Empleabilidad",
                "Sustentabilidad",
            ],
            origen: [92, 85.1, 9.9, 16, 10.6, 8.2, 76.8, 95.7, 66.4],
            destino: [99.3, 91.8, 38.1, 4.2, 11, 3.1, 95.2, 94.2, 80.4],
        },
        escuelas: {
            etiquetas: ["Reputación académica", "Reputación entre empleadores"],
            origen: [52.5, 78.5],
            destino: [63.9, 81.6],
        },
    };

    const nombres = { origen: "Universidad de Chile", destino: "UNAM" };
    const colores = {
        origen: { borde: "rgb(0, 0, 255)", fondo: "rgba(0, 0, 255, 0.15)" },
        destino: { borde: "rgb(255, 0, 0)", fondo: "rgba(255, 0, 0, 0.15)" },
    };

    // Fuente y formato en español para Chart.js
    Chart.defaults.font.family = '"Bricolage Grotesque", Helvetica, Arial, sans-serif';
    Chart.defaults.color = "rgb(60, 60, 60)";
    const decimal = (v) => v.toLocaleString("es-CL");
    const tooltipEs = {
        callbacks: {
            title: (items) => [].concat(items[0].label).join(" "),
            label: (ctx) => `${ctx.dataset.label}: ${decimal(ctx.raw)}`,
        },
    };

    document.querySelectorAll("[data-dato]").forEach((el) => {
        const [grupo, campo] = el.dataset.dato.split(".");
        el.textContent = datos[grupo][campo].toLocaleString("es-CL");
    });

    // Cuadrículas de ranking
    const ranking = (id, { total, origen, destino }) => {
        const min = Math.min(origen, destino);
        const max = Math.max(origen, destino);
        const celdas = Array.from({ length: total }, (_, i) => {
            const n = i + 1;
            const clase = n === destino ? "destino" : n === origen ? "origen" : n > min && n < max ? "entre" : "";
            return `<span class="${clase}">${n}</span>`;
        });
        document.getElementById(id).innerHTML = celdas.join("");
    };

    ranking("universidades", datos.universidades);
    ranking("escuelas", datos.escuelas);

    const series = ({ origen, destino }) => [
        {
            label: nombres.origen,
            data: origen,
            borderColor: colores.origen.borde,
            backgroundColor: colores.origen.fondo,
        },
        {
            label: nombres.destino,
            data: destino,
            borderColor: colores.destino.borde,
            backgroundColor: colores.destino.fondo,
        },
    ];

    // Gráfico 1: radar con nueve indicadores del ranking institucional
    new Chart(document.getElementById("comparaUniversidades"), {
        type: "radar",
        data: {
            labels: indicadores.universidades.etiquetas,
            datasets: series(indicadores.universidades),
        },
        options: {
            aspectRatio: 1,
            scales: {
                r: {
                    min: 0,
                    max: 100,
                    ticks: { stepSize: 25, backdropColor: "transparent" },
                    pointLabels: { font: { size: 11 } },
                },
            },
            plugins: {
                legend: { position: "bottom" },
                tooltip: tooltipEs,
            },
        },
    });

    // Gráfico 2: barras, porque Arte y Diseño solo tiene dos dimensiones (un radar necesita al menos tres)
    new Chart(document.getElementById("comparaEscuelas"), {
        type: "bar",
        data: {
            labels: indicadores.escuelas.etiquetas,
            datasets: series(indicadores.escuelas).map((d) => ({ ...d, borderWidth: 2 })),
        },
        options: {
            aspectRatio: 1.4,
            scales: {
                y: { min: 0, max: 100, ticks: { stepSize: 25 } },
                x: { grid: { display: false } },
            },
            plugins: {
                legend: { position: "bottom" },
                tooltip: tooltipEs,
            },
        },
    });

    // Mapa
    const fau = [-33.4422, -70.638017];
    const fadXochimilco = [19.2565, -99.103]; // Av. Constitución 600, Barrio La Concha, Xochimilco (aprox.)
    const sanCarlos = [19.4336, -99.1295]; // Academia 22, Centro Histórico (aprox.)

    const map = L.map("map", { scrollWheelZoom: false });

    L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
        { maxZoom: 16, attribution: "Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ" }
    ).addTo(map);

    L.polyline([fau, fadXochimilco], { color: "white", weight: 2, dashArray: "4 8" }).addTo(map);

    L.circleMarker(fau, { radius: 8, color: "blue", fillOpacity: 0.6 })
        .addTo(map)
        .bindPopup("<b>Universidad de Chile</b><br />Facultad de Arquitectura y Urbanismo.");

    L.circleMarker(sanCarlos, { radius: 6, color: "red", fillOpacity: 0.3 })
        .addTo(map)
        .bindPopup("<b>Antigua Academia de San Carlos</b><br />Sede histórica de la FAD, en el Centro Histórico.");

    L.circleMarker(fadXochimilco, { radius: 8, color: "red", fillOpacity: 0.6 })
        .addTo(map)
        .bindPopup("<b>UNAM · Facultad de Artes y Diseño</b><br />Plantel Xochimilco, a unos 6.600 km de la FAU.")
        .openPopup();

    map.fitBounds([fau, fadXochimilco], { padding: [40, 40] });
});
