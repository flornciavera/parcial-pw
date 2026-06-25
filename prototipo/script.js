// =========================================================
// 1. DECLARACIÓN DE VARIABLES Y ELEMENTOS DEL DOM
// =========================================================
const videoElement = document.getElementById('videoElement');
const canvasElement = document.getElementById('canvasElement');
const captureButton = document.getElementById('captureButton');
const resultMessage = document.getElementById('resultMessage');

// Contexto del canvas para dibujar la imagen
const ctx = canvasElement.getContext('2d');
// Dimensiones del video/canvas (debe coincidir con la configuración del video)
const WIDTH = 320;
const HEIGHT = 240;

// =========================================================
// 2. FUNCIÓN DE MAPEO DE COLOR
// =========================================================
function getColorName(r, g, b) {
    // Diccionario de colores clave (puedes ampliar esta lista)
    const colorMap = [
        // Primarios y Secundarios
        { name: "Rojo", r: 255, g: 0, b: 0 },
        { name: "Verde", r: 0, g: 255, b: 0 },
        { name: "Azul", r: 0, g: 0, b: 255 },
        { name: "Amarillo", r: 255, g: 255, b: 0 },
        { name: "Naranja", r: 255, g: 165, b: 0 },
        { name: "Púrpura", r: 128, g: 0, b: 128 },
        // Neutros
        { name: "Blanco", r: 255, g: 255, b: 255 },
        { name: "Negro", r: 0, g: 0, b: 0 },
        { name: "Gris Claro", r: 200, g: 200, b: 200 },
        { name: "Gris Oscuro", r: 80, g: 80, b: 80 },
        // Otros tonos comunes
        { name: "Marrón", r: 165, g: 42, b: 42 },
        { name: "Cian", r: 0, g: 255, b: 255 },
        { name: "Rosa", r: 255, g: 192, b: 203 },
        { name: "Beige", r: 245, g: 245, b: 220 }, // Un color más común
    ];

    let minDistance = Infinity;
    let closestColorName = "Color Desconocido";

    // Busca el color más cercano usando la Distancia Euclidiana
    for (const color of colorMap) {
        // Distancia: d = sqrt( (R1-R2)^2 + (G1-G2)^2 + (B1-B2)^2 )
        const distance = Math.sqrt(
            Math.pow(r - color.r, 2) +
            Math.pow(g - color.g, 2) +
            Math.pow(b - color.b, 2)
        );

        if (distance < minDistance) {
            minDistance = distance;
            closestColorName = color.name;
        }
    }
    
    // Umbral de 120 para detectar si es un tono intermedio
    if (minDistance > 120) { 
        // Si el color no es puro, se etiqueta como "Tono cercano a"
        return "Tono cercano al " + closestColorName;
    }
    
    return closestColorName;
}

// =========================================================
// 3. FUNCIÓN PARA INICIAR LA CÁMARA (Mejorada para UX)
// =========================================================
function startCamera() {
    // Mensaje inicial de carga
    resultMessage.innerHTML = "<h2>Iniciando cámara...</h2><p>Por favor, espera.</p>"; 
    
    // API MediaDevices
    navigator.mediaDevices.getUserMedia({ 
        video: { 
            width: WIDTH, 
            height: HEIGHT 
        } 
    })
    .then(function(stream) {
        videoElement.srcObject = stream;
        
        // Cuando la cámara está lista para mostrar el video
        videoElement.onloadedmetadata = function(e) {
            videoElement.play(); 
            // Nuevo mensaje de éxito
            resultMessage.innerHTML = "<h2>¡Cámara Lista!</h2><p>Apunta el recuadro y presiona 'Capturar Color'.</p>";
        };
    })
    .catch(function(err) {
        console.error("Error al acceder a la cámara: ", err);
        resultMessage.innerHTML = "<h2>¡Error! 😥</h2><p>No se pudo acceder a la cámara. Asegúrate de dar permiso.</p>";
        // Deshabilitar el botón si la cámara falla
        captureButton.disabled = true; 
        captureButton.textContent = "Cámara No Disponible";
    });
}

// =========================================================
// 4. EVENTO PRINCIPAL: CAPTURAR Y ANALIZAR
// =========================================================
captureButton.addEventListener('click', function() {
    // 4.1. Configurar el canvas al tamaño de captura
    canvasElement.width = WIDTH;
    canvasElement.height = HEIGHT;

    // 4.2. Dibujar el fotograma actual del video en el canvas
    ctx.drawImage(videoElement, 0, 0, WIDTH, HEIGHT);

    // 4.3. Obtener el color del píxel central (área de 3x3 para más precisión)
    const centerX = Math.floor(WIDTH / 2);
    const centerY = Math.floor(HEIGHT / 2);
    
    // Obtener los datos de los píxeles
    const pixelData = ctx.getImageData(centerX - 1, centerY - 1, 3, 3).data;
    
    // Calcular el color RGB promedio del área central
    let totalR = 0, totalG = 0, totalB = 0;
    const numPixels = pixelData.length / 4; 
    
    for (let i = 0; i < pixelData.length; i += 4) {
        totalR += pixelData[i];
        totalG += pixelData[i + 1];
        totalB += pixelData[i + 2];
    }
    
    const avgR = Math.floor(totalR / numPixels);
    const avgG = Math.floor(totalG / numPixels);
    const avgB = Math.floor(totalB / numPixels);

    // 4.4. Mapear el RGB al nombre del color
    const colorName = getColorName(avgR, avgG, avgB);
    
    // 4.5. Mostrar el resultado con el color de fondo coincidente
    resultMessage.innerHTML = `
        <h2>El color del objeto es:</h2>
        <span style="background-color: rgb(${avgR}, ${avgG}, ${avgB}); 
                      color: white; /* Para contraste */
                      font-size: 1.5em; 
                      font-weight: bold; 
                      text-shadow: 1px 1px 3px rgba(0,0,0,0.5);">
            ${colorName}
        </span>
        <p>RGB Capturado: (${avgR}, ${avgG}, ${avgB})</p>
    `;
});

// =========================================================
// 5. INICIALIZACIÓN
// =========================================================
// Inicia la cámara al cargar la página
window.onload = startCamera;