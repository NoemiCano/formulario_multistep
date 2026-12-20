// Abrir modal

const btnReservar = document.getElementById("btnReservar");
const modalGestionarReserva = document.getElementById("gestionarReserva");

btnReservar.addEventListener("click", () => {
	modalGestionarReserva.showModal();
})

// Botones footer
const btnBack = document.getElementById("btnBack");
const btnNext = document.getElementById("btnNext");
const btnCancel = document.getElementById("btnCancel");
const btnConfirm = document.getElementById("btnConfirm");

//Botones cerrar
const btnCerrarReserva = document.getElementById("btnCerrarReserva");
const dialogoAbandono = document.getElementById("confirmarAbandono");
const btnSeguirReserva = document.getElementById("btnSeguirReserva");
const btnAbandonarReserva = document.getElementById("btnAbandonarReserva");

// Formulario

let reservas = [];

const formulario = document.getElementById("formReserva");
const fieldsets = [...formulario.querySelectorAll("fieldset")];
let pasoActual = 0;
const indicadoresPaso = [
	...modalGestionarReserva.querySelectorAll(".pasos li")
];
const campoEntrada = document.getElementById("entrada");
const campoSalida = document.getElementById("salida");
const campoAdultos = document.getElementById("adultos");
const campoNinos = document.getElementById("children");
const precioEstimado = formulario.querySelector(".price-estimate");

const tarifasHabitacion = {
	estandar: 90,
	superior: 120,
	suite: 200
};

// Confirmacion reserva

const avisoConfirmacion = document.getElementById("confirmacionReserva");
const nombreConfirmacion = document.getElementById("confirmacionNombre");
const codigoConfirmacion = document.getElementById("confirmacionCodigo");
const emailConfirmacion = document.getElementById("confirmacionEmail");

// Funciones

function mostrarPaso(indice) {
	pasoActual = indice;

	fieldsets.forEach((fieldset, i) => {
		fieldset.hidden = i !== pasoActual;
	});

	btnBack.hidden = pasoActual === 0;
	btnNext.hidden = pasoActual === fieldsets.length - 1;
	btnConfirm.hidden = pasoActual !== fieldsets.length - 1;

	indicadoresPaso.forEach((indicador, i) => {
		indicador.classList.toggle("activo", i === pasoActual);
		indicador.classList.toggle("completado", i < pasoActual);
	});

	if (pasoActual === fieldsets.length - 1) {
		actualizarResumen();
	}
}

function pasoActualEsValido() {
	const campos = fieldsets[pasoActual].querySelectorAll(
		"input, select, textarea"
	);

	for (const campo of campos) {
		if (!campo.reportValidity()) {
			return (false);
		}
	}
	return (true);
}

function irAlSiguientePaso() {
	if (pasoActualEsValido() && pasoActual < fieldsets.length - 1) {
		mostrarPaso(pasoActual + 1);
	}
}

function irAlPasoAnterior() {
	if (pasoActual > 0) {
		mostrarPaso(pasoActual - 1);
	}
}

function actualizarPrecioEstimado() {
	precioEstimado.textContent = "";

	if (!campoEntrada.value || !campoSalida.value) {
		campoSalida.setCustomValidity("");
		return;
	}

	const fechasEnOrden = campoSalida.value > campoEntrada.value;

	campoSalida.setCustomValidity(
		fechasEnOrden ? "" : "La salida debe ser posterior a la entrada."
	);

	if (!fechasEnOrden || !campoAdultos.value ||
		!campoAdultos.checkValidity() || !campoNinos.checkValidity()) {
		return;
	}

	const [anioEntrada, mesEntrada, diaEntrada] =
		campoEntrada.value.split("-").map(Number);
	const [anioSalida, mesSalida, diaSalida] =
		campoSalida.value.split("-").map(Number);

	const fechaEntrada = Date.UTC(anioEntrada, mesEntrada - 1, diaEntrada);
	const fechaSalida = Date.UTC(anioSalida, mesSalida - 1, diaSalida);
	const noches = (fechaSalida - fechaEntrada) / (1000 * 60 * 60 * 24);

	const habitacionSeleccionada = formulario.querySelector(
		'input[name="habitacion"]:checked'
	);

	if (!habitacionSeleccionada) {
		return;
	}

	const numeroAdultos = Number(campoAdultos.value);
	const numeroNinos = Number(campoNinos.value || 0);
	const personas = numeroAdultos + numeroNinos;
	const tarifaNoche = tarifasHabitacion[habitacionSeleccionada.value];

	let total = tarifaNoche * noches;

	const extrasSeleccionados = [
		...formulario.querySelectorAll('input[name="extras"]:checked')
	].map((extra) => extra.value);

	if (extrasSeleccionados.includes("desayuno")) {
		total += 12 * personas * noches;
	}

	if (extrasSeleccionados.includes("parking")) {
		total += 15 * noches;
	}

	const totalFormateado = new Intl.NumberFormat("es-ES", {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	}).format(total);

	const textoNoches = noches === 1 ? "noche" : "noches";

	precioEstimado.textContent =
		`Precio estimado: ${totalFormateado} € (${noches} ${textoNoches})`;

	return { total, noches, totalFormateado };
}

function generarLocalizador() {
    const caracteres = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let localizador = "MR-";

    for (let i = 0; i < 6; i++) {
        const indice = Math.floor(Math.random() * caracteres.length);
        localizador += caracteres[indice];
    }

    return localizador;
}

function formatearFecha(fechaISO) {
	const [anio, mes, dia] = fechaISO.split("-").map(Number);

	return new Intl.DateTimeFormat("es-ES", {
		day: "numeric",
		month: "long",
		year: "numeric"
	}).format(new Date(anio, mes - 1, dia));
}

function actualizarResumen() {
	const calculo = actualizarPrecioEstimado();

	if (!calculo) {
		return;
	}

	const nombre = document.getElementById("nombre").value.trim();
	const apellidos = document.getElementById("apellidos").value.trim();
	const email = formulario.querySelector(".email__input").value.trim();
	const telefono = formulario.querySelector(".telefono__input").value.trim();

	const numeroAdultos = Number(campoAdultos.value);
	const numeroNinos = Number(campoNinos.value || 0);
	const textoAdultos =
		`${numeroAdultos} ${numeroAdultos === 1 ? "adulto" : "adultos"}`;
	const textoNinos = numeroNinos > 0
		? `, ${numeroNinos} ${numeroNinos === 1 ? "niño" : "niños"}`
		: "";

	const habitacion = formulario.querySelector(
		'input[name="habitacion"]:checked'
	);

	const nombresHabitaciones = {
		estandar: "Estándar",
		superior: "Superior",
		suite: "Suite"
	};

	const nombresExtras = {
		desayuno: "desayuno",
		parking: "parking"
	};

	const extrasSeleccionados = [
		...formulario.querySelectorAll('input[name="extras"]:checked')
	].map((extra) => nombresExtras[extra.value]);

	formulario.querySelector(".estancia__dates").textContent =
		`Del ${formatearFecha(campoEntrada.value)} al ` +
		`${formatearFecha(campoSalida.value)} ` +
		`(${calculo.noches} ${calculo.noches === 1 ? "noche" : "noches"})`;

	formulario.querySelector(".estancia__guests").textContent =
		`${textoAdultos}${textoNinos}`;

	formulario.querySelector(".room__type").textContent =
		`Habitación ${nombresHabitaciones[habitacion.value]}`;

	formulario.querySelector(".room__extra").textContent =
		`Extras: ${extrasSeleccionados.length
			? extrasSeleccionados.join(" y ")
			: "ninguno"}`;

	formulario.querySelector(".titular__name").textContent =
		`${nombre} ${apellidos}`;

	const resumenMail = formulario.querySelector(".titular__mail");
	const resumenTelefono = resumenMail.querySelector(".titular__tel");

	resumenTelefono.textContent = telefono;

	resumenMail.replaceChildren(
		document.createTextNode(email),
		document.createTextNode(" · "),
		resumenTelefono
	);

	formulario.querySelector(".step4__totalPrice strong").textContent =
		`${calculo.totalFormateado} €`;
}

[campoEntrada, campoSalida, campoAdultos, campoNinos].forEach((campo) => {
	campo.addEventListener("input", actualizarPrecioEstimado);
});

formulario
	.querySelectorAll('input[name="habitacion"], input[name="extras"]')
	.forEach((campo) => {
		campo.addEventListener("change", actualizarPrecioEstimado);
	});

actualizarPrecioEstimado();

mostrarPaso(0);

btnNext.addEventListener("click", irAlSiguientePaso);
btnBack.addEventListener("click", irAlPasoAnterior);

function solicitarAbandono() {
	if (!dialogoAbandono.open) {
		dialogoAbandono.showModal();
	}
}

btnCancel.addEventListener("click", solicitarAbandono);
btnCerrarReserva.addEventListener("click", solicitarAbandono);

modalGestionarReserva.addEventListener("click", (event) => {
	if (event.target === modalGestionarReserva) {
		solicitarAbandono();
	}
});

modalGestionarReserva.addEventListener("cancel", (event) => {
	event.preventDefault();
	solicitarAbandono();
});

btnSeguirReserva.addEventListener("click", () => {
	dialogoAbandono.close();
});

btnAbandonarReserva.addEventListener("click", () => {
	dialogoAbandono.close();
	formulario.reset();
	mostrarPaso(0);
	modalGestionarReserva.close();
});

formulario.addEventListener("submit", (event) => {
    event.preventDefault();

    const calculo = actualizarPrecioEstimado();

    if (!calculo) {
        return;
    }

    const habitacion = formulario.querySelector(
        'input[name="habitacion"]:checked'
    );

    const reserva = {
        localizador: generarLocalizador(),
        nombre: document.getElementById("nombre").value.trim(),
        apellidos: document.getElementById("apellidos").value.trim(),
        email: formulario.querySelector(".email__input").value.trim(),
        telefono: formulario.querySelector(".telefono__input").value.trim(),
        entrada: campoEntrada.value,
        salida: campoSalida.value,
        adultos: Number(campoAdultos.value),
        ninos: Number(campoNinos.value || 0),
        habitacion: habitacion.value,
        extras: [
            ...formulario.querySelectorAll('input[name="extras"]:checked')
        ].map((extra) => extra.value),
        total: calculo.total
    };

    reservas.push(reserva);

    nombreConfirmacion.textContent = reserva.nombre;
    codigoConfirmacion.textContent = reserva.localizador;
    emailConfirmacion.textContent = reserva.email;
    avisoConfirmacion.hidden = false;

    modalGestionarReserva.close();
    formulario.reset();
    mostrarPaso(0);
    actualizarPrecioEstimado();
});
