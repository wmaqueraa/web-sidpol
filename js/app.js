const SIDPOL_API_BASE_URL = 'http://localhost:3000/api/sidpol/vehiculos/requisitoria';
const DENUNCIAS_API_URL = 'http://localhost:3000/api/sidpol/vehiculos/capturas-activas';
const ESTADO_DENUNCIA_SIN_CAPTURA = 'SIN_ORDEN';

const searchForm = document.getElementById('searchForm');
const placaInput = document.getElementById('placa');
const loading = document.getElementById('loading');
const resultContainer = document.getElementById('resultContainer');
const consultaVehicularView = document.getElementById('consultaVehicularView');
const denunciasView = document.getElementById('denunciasView');
const navConsultaVehicular = document.getElementById('navConsultaVehicular');
const navDenuncias = document.getElementById('navDenuncias');
const btnCargarDenuncias = document.getElementById('btnCargarDenuncias');
const denunciasLoading = document.getElementById('denunciasLoading');
const denunciasContainer = document.getElementById('denunciasContainer');

searchForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const placa = formatearPlaca(placaInput.value);

    ocultarResultado();
    mostrarCarga();

    try {
        const data = await consultarOrdenCaptura(placa);
        mostrarResultado(data, placa);
    } catch (error) {
        console.error('Error al consultar SIDPOL:', error);
        mostrarErrorConexion();
    } finally {
        ocultarCarga();
        resultContainer.classList.remove('hidden');
    }
});

navConsultaVehicular.addEventListener('click', (event) => {
    event.preventDefault();
    mostrarVistaConsultaVehicular();
});

navDenuncias.addEventListener('click', (event) => {
    event.preventDefault();
    mostrarVistaDenuncias();
    cargarDenunciasSinCaptura();
});

btnCargarDenuncias.addEventListener('click', cargarDenunciasSinCaptura);

function formatearPlaca(valor) {
    const placa = valor.trim().toUpperCase().replace(/\s+/g, '');

    if (placa.length === 6 && !placa.includes('-')) {
        return `${placa.substring(0, 3)}-${placa.substring(3)}`;
    }

    return placa;
}

async function consultarOrdenCaptura(placa) {
    const url = `${SIDPOL_API_BASE_URL}/${encodeURIComponent(placa)}`;

    const response = await fetch(url, {
        method: 'GET',
        headers: {
            'Accept': 'application/json'
            // Si tu API requiere token:
            // 'Authorization': 'Bearer TU_TOKEN_AQUI'
        }
    });

    if (!response.ok) {
        throw new Error(`Error en el servidor: ${response.status}`);
    }

    return response.json();
}

function mostrarResultado(data, placa) {
    resultContainer.innerHTML = tieneOrdenCaptura(data)
        ? plantillaConCaptura(data, placa)
        : plantillaSinCaptura(placa);
}

function tieneOrdenCaptura(data) {
    return data.tieneOrdenCaptura  === true || data.estado_actual === 'CON_ORDEN_CAPTURA';
}

function plantillaConCaptura(data, placa) {
    return `
        <div class="bg-red-50 border border-red-200 rounded-xl shadow-lg overflow-hidden">
            <div class="bg-red-600 px-6 py-4 text-white flex items-center space-x-3">
                <i class="fa-solid fa-triangle-exclamation text-2xl animate-bounce"></i>
                <h3 class="text-lg font-bold uppercase tracking-wider">Vehiculo con Orden de Captura Vigente</h3>
            </div>
            <div class="p-6">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div class="bg-white p-3 rounded border border-red-100">
                        <span class="font-bold text-gray-500 block text-xs uppercase">Placa Consultada:</span>
                        <span class="text-xl font-mono font-bold text-red-700">${data.vehiculo_placa || placa}</span>
                    </div>
                    <div class="bg-white p-3 rounded border border-red-100">
                        <span class="font-bold text-gray-500 block text-xs uppercase">Autoridad Solicitante:</span>
                        <span class="font-semibold text-gray-800">${data.autoridad_solicitante || 'Juzgado de Investigacion Preparatoria'}</span>
                    </div>
                    <div class="bg-white p-3 rounded border border-red-100">
                        <span class="font-bold text-gray-500 block text-xs uppercase">Nro. de Oficio / Denuncia:</span>
                        <span class="font-mono font-semibold text-gray-800">${data.numero_denuncia || 'OF-NRO-PENDIENTE'}</span>
                    </div>
                    <div class="bg-white p-3 rounded border border-red-100">
                        <span class="font-bold text-gray-500 block text-xs uppercase">Fecha de Registro:</span>
                        <span class="font-semibold text-gray-800">${data.hecho_fecha_hora || 'Reciente'}</span>
                    </div>
                    <div class="bg-white p-3 rounded border border-red-100 md:col-span-2">
                        <span class="font-bold text-gray-500 block text-xs uppercase">Motivo del Requerimiento:</span>
                        <span class="font-semibold text-red-700 font-medium">${data.hecho_relato || 'REQUISITORIA VIGENTE POR ROBO'}</span>
                    </div>
                </div>
                <div class="mt-6 bg-red-100 border-l-4 border-red-600 p-3 text-xs text-red-900 font-semibold uppercase tracking-wide">
                    Accion Requerida: Interceptar unidad y comunicar inmediatamente a la comisaria del sector o la DIPROVE.
                </div>
            </div>
        </div>
    `;
}

function plantillaSinCaptura(placa) {
    return `
        <div class="bg-emerald-50 border border-emerald-200 rounded-xl shadow-lg overflow-hidden">
            <div class="bg-emerald-600 px-6 py-4 text-white flex items-center space-x-3">
                <i class="fa-solid fa-circle-check text-2xl"></i>
                <h3 class="text-lg font-bold uppercase tracking-wider">Vehiculo sin Novedad</h3>
            </div>
            <div class="p-6 text-center md:text-left flex flex-col md:flex-row items-center md:space-x-6">
                <div class="bg-emerald-100 text-emerald-700 p-4 rounded-full text-4xl mb-4 md:mb-0">
                    <i class="fa-solid fa-car-shield"></i>
                </div>
                <div>
                    <p class="text-gray-800 font-semibold text-lg mb-1">La unidad con placa <span class="font-mono bg-white px-2 py-0.5 rounded border border-emerald-300 text-emerald-800">${placa}</span></p>
                    <p class="text-sm text-gray-600">No registra ordenes de captura vigentes, requisitorias policiales judiciales ni impedimentos de circulacion en el sistema SIDPOL al dia de hoy.</p>
                </div>
            </div>
        </div>
    `;
}

function mostrarErrorConexion() {
    resultContainer.innerHTML = `
        <div class="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-lg shadow-md">
            <div class="flex">
                <div class="flex-shrink-0"><i class="fa-solid fa-triangle-exclamation text-amber-600 text-lg"></i></div>
                <div class="ml-3">
                    <h3 class="text-sm font-bold text-amber-800 uppercase">Error de Conexion</h3>
                    <p class="text-xs text-amber-700 mt-1">
                        No se pudo conectar con el servidor de SIDPOL (localhost:3000). Verifique que el servicio backend este corriendo o revise las politicas de CORS.
                    </p>
                </div>
            </div>
        </div>
    `;
}

function mostrarVistaConsultaVehicular() {
    consultaVehicularView.classList.remove('hidden');
    denunciasView.classList.add('hidden');
    activarNav(navConsultaVehicular);
    desactivarNav(navDenuncias);
}

function mostrarVistaDenuncias() {
    consultaVehicularView.classList.add('hidden');
    denunciasView.classList.remove('hidden');
    activarNav(navDenuncias);
    desactivarNav(navConsultaVehicular);
}

function activarNav(link) {
    link.classList.add('bg-white/10', 'text-white');
    link.classList.remove('text-gray-300');
}

function desactivarNav(link) {
    link.classList.remove('bg-white/10', 'text-white');
    link.classList.add('text-gray-300');
}

async function cargarDenunciasSinCaptura() {
    mostrarCargaDenuncias();

    try {
        const denuncias = await consultarDenunciasSinCaptura();
        mostrarDenuncias(denuncias);
    } catch (error) {
        console.error('Error al consultar denuncias:', error);
        mostrarErrorDenuncias();
    } finally {
        ocultarCargaDenuncias();
    }
}

async function consultarDenunciasSinCaptura() {
    const response = await fetch(DENUNCIAS_API_URL, {
        method: 'GET',
        headers: {
            'Accept': 'application/json'
        }
    });

    if (!response.ok) {
        throw new Error(`Error en el servidor: ${response.status}`);
    }

    const data = await response.json();
    return normalizarDenuncias(data).filter(esDenunciaSinCaptura);
}

function normalizarDenuncias(data) {
    if (Array.isArray(data)) {
        return data;
    }

    if (Array.isArray(data.vehiculos)) {
        return data.vehiculos;
    }

    if (Array.isArray(data.data)) {
        return data.data;
    }

    if (Array.isArray(data.items)) {
        return data.items;
    }

    return [];
}

function esDenunciaSinCaptura(denuncia) {
    const estado = denuncia.estado || denuncia.estado_actual || denuncia.estadoCaptura;

    if (!estado) {
        return true;
    }

    return estado === ESTADO_DENUNCIA_SIN_CAPTURA;
}

function mostrarDenuncias(denuncias) {
    if (denuncias.length === 0) {
        denunciasContainer.innerHTML = `
            <div class="bg-gray-50 border border-gray-200 rounded-lg p-4 text-sm text-gray-600">
                No se encontraron denuncias de robo de auto con estado ${ESTADO_DENUNCIA_SIN_CAPTURA}.
            </div>
        `;
        return;
    }

    const filas = denuncias.map((denuncia) => `
        <tr class="border-b border-gray-100 hover:bg-gray-50">
            <td class="px-4 py-3 font-mono text-sm font-semibold text-gray-900">${valorTabla(denuncia.numero_denuncia || denuncia.numerO_denuncia || denuncia.numer_denuncia)}</td>
            <td class="px-4 py-3 text-sm text-gray-700">${valorTabla(denuncia.vehiculo_placa)}</td>
            <td class="px-4 py-3 text-sm text-gray-700">${valorTabla(denuncia.comisaria_registro)}</td>
            <td class="px-4 py-3 text-sm text-gray-700">${valorTabla(denuncia.fecha_orden_captura)}</td>
            <td class="px-4 py-3 text-sm text-gray-700">${valorTabla(denuncia.fecha_captura || denuncia['fecha captura'] || denuncia['fecha _captura'])}</td>
        </tr>
    `).join('');

    denunciasContainer.innerHTML = `
        <table class="min-w-full border border-gray-200 rounded-lg overflow-hidden">
            <thead class="bg-gray-100 text-gray-700 uppercase text-xs">
                <tr>
                    <th class="px-4 py-3 text-left">Numero denuncia</th>
                    <th class="px-4 py-3 text-left">Numero de Placa</th>
                    <th class="px-4 py-3 text-left">Comisario registro</th>
                    <th class="px-4 py-3 text-left">Fecha orden captura</th>
                    <th class="px-4 py-3 text-left">Fecha captura</th>
                </tr>
            </thead>
            <tbody class="bg-white">
                ${filas}
            </tbody>
        </table>
    `;
}

function mostrarErrorDenuncias() {
    denunciasContainer.innerHTML = `
        <div class="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-lg shadow-md">
            <div class="flex">
                <div class="flex-shrink-0"><i class="fa-solid fa-triangle-exclamation text-amber-600 text-lg"></i></div>
                <div class="ml-3">
                    <h3 class="text-sm font-bold text-amber-800 uppercase">Error de Conexion</h3>
                    <p class="text-xs text-amber-700 mt-1">
                        No se pudo consultar el listado de denuncias. Verifique que el backend este corriendo y tenga CORS habilitado para localhost:8080.
                    </p>
                </div>
            </div>
        </div>
    `;
}

function mostrarCargaDenuncias() {
    denunciasContainer.classList.add('hidden');
    denunciasLoading.classList.remove('hidden');
    btnCargarDenuncias.disabled = true;
    btnCargarDenuncias.classList.add('opacity-70', 'cursor-not-allowed');
}

function ocultarCargaDenuncias() {
    denunciasLoading.classList.add('hidden');
    denunciasContainer.classList.remove('hidden');
    btnCargarDenuncias.disabled = false;
    btnCargarDenuncias.classList.remove('opacity-70', 'cursor-not-allowed');
}

function valorTabla(valor) {
    if (valor === null || valor === undefined || valor === '') {
        return '-';
    }

    return escaparHtml(String(valor));
}

function escaparHtml(valor) {
    return valor
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
}

function mostrarCarga() {
    loading.classList.remove('hidden');
}

function ocultarCarga() {
    loading.classList.add('hidden');
}

function ocultarResultado() {
    resultContainer.classList.add('hidden');
    resultContainer.innerHTML = '';
}
