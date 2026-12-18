const canvas = document.getElementById('canvas-ruleta');
const ctx = canvas.getContext('2d');

const temas = {
    universal: {
        primario: '#4F46E5', secundario: '#06B6D4',
        fondo: 'linear-gradient(135deg, #EEF2FF 0%, #E0F2FE 50%, #F3E8FF 100%)',
        tarjeta: '#FFFFFF', texto: '#1E1B4B', borde: '#A5B4FC',
        ruleta: ['#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#EC4899', '#06B6D4', '#EF4444', '#6366F1']
    },
    lila: {
        primario: '#9D00FF', secundario: '#FF007F',
        fondo: 'linear-gradient(135deg, #F8EDFF 0%, #FFE8F3 50%, #F2E2FF 100%)',
        tarjeta: '#FFFFFF', texto: '#2D004D', borde: '#D580FF',
        ruleta: ['#FF007F', '#8A2BE2', '#00E5FF', '#FF1493', '#00E676', '#FF6D00', '#D500F9', '#2979FF']
    },
    fuego: {
        primario: '#EA580C', secundario: '#EAB308',
        fondo: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 50%, #FFEDD5 100%)',
        tarjeta: '#FFFFFF', texto: '#451A03', borde: '#FCD34D',
        ruleta: ['#EF4444', '#F59E0B', '#EA580C', '#10B981', '#D97706', '#DC2626', '#EAB308', '#B91C1C']
    },
    oscuro: {
        primario: '#00E5FF', secundario: '#FF007F',
        fondo: 'linear-gradient(135deg, #0F172A 0%, #1E1B4B 100%)',
        tarjeta: '#1E293B', texto: '#F8FAFC', borde: '#334155',
        ruleta: ['#FF007F', '#00E5FF', '#00E676', '#D500F9', '#FF6D00', '#2979FF', '#FFD600', '#8A2BE2']
    }
};

let coloresActuales = temas.universal.ruleta;
let participantes = [];
let anguloActual = 0;
let girando = false;
let ultimoGanador = null; // Guarda el ganador anterior para borrarlo antes del siguiente giro

function cambiarTema(nombreTema, boton) {
    const t = temas[nombreTema];
    document.documentElement.style.setProperty('--color-primario', t.primario);
    document.documentElement.style.setProperty('--color-secundario', t.secundario);
    document.documentElement.style.setProperty('--fondo-pagina', t.fondo);
    document.documentElement.style.setProperty('--tarjeta-bg', t.tarjeta);
    document.documentElement.style.setProperty('--texto-principal', t.texto);
    document.documentElement.style.setProperty('--borde-input', t.borde);
    
    coloresActuales = t.ruleta;
    document.querySelectorAll('.btn-tema').forEach(b => b.classList.remove('activo'));
    boton.classList.add('activo');
    dibujarRuleta();
}

function obtenerParticipantes() {
    const texto = document.getElementById('lista-nombres').value;
    return texto.split('\n').map(n => n.trim()).filter(n => n.length > 0);
}

function actualizarRuleta() {
    participantes = obtenerParticipantes();
    document.getElementById('total-boletos').innerText = participantes.length;
    dibujarRuleta();
}

function dibujarRuleta() {
    const total = participantes.length;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const centro = canvas.width / 2;
    const radio = centro - 10;

    if (total === 0) {
        ctx.beginPath();
        ctx.arc(centro, centro, radio, 0, 2 * Math.PI);
        ctx.fillStyle = 'rgba(128, 128, 128, 0.15)';
        ctx.fill();
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--color-primario');
        ctx.font = 'bold 20px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Pega los nombres a la izquierda', centro, centro);
        return;
    }

    const arco = (2 * Math.PI) / total;

    for (let i = 0; i < total; i++) {
        const anguloInicio = anguloActual + i * arco;
        const anguloFin = anguloInicio + arco;

        ctx.beginPath();
        ctx.moveTo(centro, centro);
        ctx.arc(centro, centro, radio, anguloInicio, anguloFin);
        ctx.fillStyle = coloresActuales[i % coloresActuales.length];
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();

        ctx.save();
        ctx.translate(centro, centro);
        ctx.rotate(anguloInicio + arco / 2);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 14px Arial';
        ctx.fillText(participantes[i].substring(0, 18), radio - 15, 5);
        ctx.restore();
    }
}

function iniciarSorteo() {
    if (girando) return;

    // Si ya hubo un ganador en el giro anterior, lo eliminamos de la lista antes de volver a girar
    if (ultimoGanador !== null) {
        const textarea = document.getElementById('lista-nombres');
        const listaActual = obtenerParticipantes();
        // Elimina todas las apariciones de la persona que ya ganó (para que no gane 2 premios)
        const nuevaLista = listaActual.filter(n => n.toLowerCase() !== ultimoGanador.toLowerCase());
        textarea.value = nuevaLista.join('\n');
        ultimoGanador = null;
        actualizarRuleta();
    }

    if (participantes.length < 2) {
        alert('Necesitas al menos 2 participantes activos para girar la ruleta.');
        return;
    }

    girando = true;
    document.getElementById('btn-spin').disabled = true;
    document.getElementById('cartel-centro').style.display = 'none';

    const duracionSeg = parseInt(document.getElementById('duracion').value);
    const duracionMs = duracionSeg * 1000;

    // Elegir un ganador completamente aleatorio en cada giro
    const total = participantes.length;
    const indiceGanadorElegido = Math.floor(Math.random() * total);
    const arco = (2 * Math.PI) / total;

    // Calcular el ángulo exacto para que ese ganador quede justo bajo la flecha superior (1.5 * PI)
    const centroSectorGanador = indiceGanadorElegido * arco + arco / 2;
    const anguloDestinoBase = (1.5 * Math.PI - centroSectorGanador + 2 * Math.PI) % (2 * Math.PI);

    // Sumar entre 7 y 11 vueltas completas desde el ángulo actual
    const vueltasExtra = (Math.floor(Math.random() * 5) + 7) * 2 * Math.PI;
    const diferenciaAngulo = (anguloDestinoBase - (anguloActual % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    const recorridoTotal = vueltasExtra + diferenciaAngulo;

    const anguloInicial = anguloActual;
    const inicio = performance.now();

    function animar(ahora) {
        const transcurrido = ahora - inicio;
        const progreso = Math.min(transcurrido / duracionMs, 1);
        const easeOut = 1 - Math.pow(1 - progreso, 3);

        anguloActual = (anguloInicial + recorridoTotal * easeOut) % (2 * Math.PI);
        dibujarRuleta();

        const restante = Math.ceil((duracionMs - transcurrido) / 1000);
        document.getElementById('contador-texto').innerText = restante > 0 ? `⏳ ${restante}` : '🎉 ¡TENEMOS GANADOR! 🎉';

        if (progreso < 1) {
            requestAnimationFrame(animar);
        } else {
            finalizarSorteo(indiceGanadorElegido);
        }
    }
    requestAnimationFrame(animar);
}

function finalizarSorteo(indiceGanador) {
    girando = false;
    document.getElementById('btn-spin').disabled = false;

    const ganador = participantes[indiceGanador];
    const premio = document.getElementById('premio').value;
    
    // Guardamos este ganador para eliminarlo automáticamente cuando presiones Girar otra vez
    ultimoGanador = ganador;

    document.getElementById('nombre-ganador-centro').innerText = ganador;
    document.getElementById('premio-ganador-centro').innerText = `Ganó: ${premio} 🏆`;
    document.getElementById('cartel-centro').style.display = 'block';
    document.getElementById('btn-spin').innerText = '🔄 ¡ELIMINAR GANADOR Y GIRAR DE NUEVO!';

    if (typeof confetti === 'function') {
        confetti({ particleCount: 160, spread: 85, origin: { y: 0.6 } });
    }
}

function abrirModal() { document.getElementById('modal-auth').style.display = 'flex'; }
function cerrarModal() { document.getElementById('modal-auth').style.display = 'none'; }
function simularLogin() {
    const email = document.getElementById('auth-email').value;
    if (!email) return alert('Escribe tu correo');
    localStorage.setItem('usuario_rifaspin', email);
    document.getElementById('usuario-saludo').innerText = `Hola, ${email.split('@')[0]}`;
    document.getElementById('btn-auth').innerText = '💾 Guardar Lista';
    cerrarModal();
}

dibujarRuleta();
