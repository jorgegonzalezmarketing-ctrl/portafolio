document.addEventListener('DOMContentLoaded', () => {
    // Referencias a elementos del DOM
    const videoGrid = document.getElementById('videoGrid');
    const filterButtons = document.querySelectorAll('.filter-pills button');

    // Función para transformar el link de Google Drive (de 'view' a 'preview')
    // Esto permite que se incruste en un iframe. Mantenemos la mejor calidad posible.
    function getIncrustarLink(driveLink) {
        if (!driveLink) return '';
        // Reemplaza /view?usp=drive_link con /preview y forza la UI mínima
        let url = driveLink.replace(/\/view.*$/, '/preview');
        // Agregamos parámetros de calidad HD y autoplay para cuando le den click
        return url + '?hd=1&autoplay=1';
    }

    // Función para obtener el ID del video de Google Drive
    // Se extrae la cadena de texto entre /d/ y /view
    function getDriveId(driveLink) {
        const match = driveLink.match(/\/d\/(.+?)\//);
        return match ? match[1] : null;
    }

    // Renderizar la cuadrícula de videos
    function renderGallery(filter = 'Todos') {
        videoGrid.innerHTML = ''; // Limpiar grilla

        const filteredVideos = misVideos.filter(video => 
            filter === 'Todos' || video.categoria === filter
        );

        filteredVideos.forEach((video, index) => {
            // Animación de cascada
            const delay = index * 0.1;
            const driveId = getDriveId(video.enlaceDrive);
            const embedUrl = getIncrustarLink(video.enlaceDrive);
            // La URL oculta de Google Drive para sacar el thumbnail sin autenticación:
            const thumbnailUrl = driveId ? `https://drive.google.com/thumbnail?id=${driveId}&sz=w800` : ''; 
            
            const card = document.createElement('div');
            card.className = 'video-card';
            card.style.animation = `fadeUp 0.6s ease ${delay}s backwards`;
            
            card.innerHTML = `
                <img src="${thumbnailUrl}" alt="${video.titulo}" class="video-thumbnail" onerror="this.src='data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs='; this.parentElement.style.background='#333'">
                <div class="hover-player-container"></div>
                <div class="play-icon">
                    <i data-lucide="play" fill="white"></i>
                </div>
                <div class="card-overlay">
                    <h3>${video.titulo}</h3>
                    <span>${video.categoria}</span>
                </div>
            `;

            // Al dar click en la tarjeta, ocultamos play/textos y cargamos el iframe in-place
            card.addEventListener('click', () => {
                // Si ya está reproduciendo, no hacemos nada
                if (card.classList.contains('playing')) return;

                // Pausar/Destruir cualquier otro video que se esté reproduciendo en otra tarjeta
                document.querySelectorAll('.video-card.playing').forEach(otherCard => {
                   otherCard.classList.remove('playing');
                   otherCard.querySelector('.hover-player-container').innerHTML = '';
                });

                // Activar el video actual
                card.classList.add('playing');
                container.innerHTML = `<iframe class="in-place-player" src="${embedUrl}" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>`;
            });

            videoGrid.appendChild(card);
        });

        // Re-inicializar iconos Lucide en los nuevos elementos inyectados
        lucide.createIcons();
    }

    // Filtros
    filterButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Reset active class
            filterButtons.forEach(b => b.classList.remove('active'));
            // Set active class
            e.target.classList.add('active');
            
            const category = e.target.textContent;
            renderGallery(category);
        });
    });

    // Inicializar galería
    renderGallery();

});

// Keyframes para la animación de entrada de la galería agregada vía JS
const styleSheet = document.createElement("style");
styleSheet.innerText = `
@keyframes fadeUp {
    from { opacity: 0; transform: translateY(30px); }
    to { opacity: 1; transform: translateY(0); }
}
`;
document.head.appendChild(styleSheet);
