const $ = id => document.getElementById(id);

function showError(message) {
  $('errorMessage').textContent = message;
  $('errorMessage').classList.remove('hidden');
}

function hideError() {
  $('errorMessage').textContent = '';
  $('errorMessage').classList.add('hidden');
}

async function api(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'No se pudo completar la solicitud.');
  }

  return data;
}

async function loadConfig() {
  try {
    const cfg = await api('/api/config');

    $('brandTitle').textContent = cfg.title;
    $('brandSubtitle').textContent = cfg.subtitle;
    document.title = `${cfg.title} | Crear bot`;

        if (cfg.backgroundUrl) {
      const url = cfg.backgroundUrl.replace(/["\\\s]/g, '');
      const img = new Image();

      img.onload = () => {
        $('bg').style.backgroundImage = `url("${url}")`;
      };

      img.onerror = () => {
        console.warn('No se pudo cargar el fondo:', url);
      };

      img.src = url;
        }
    if (cfg.titleImageUrl) {
      $('titleImage').src = cfg.titleImageUrl;
      $('titleImage').classList.remove('hidden');
    }

    if (cfg.connectButtonImageUrl) {
      $('buttonImage').src = cfg.connectButtonImageUrl;
      $('buttonImage').classList.remove('hidden');
    }
  } catch (error) {
    console.error('Configuración:', error);
  }
}

$('createForm').addEventListener('submit', async event => {
  event.preventDefault();
  hideError();

  const botName = $('botName').value.trim();
  const phone = $('phone').value.replace(/\D/g, '');

  if (botName.length < 2 || botName.length > 32) {
    return showError('El nombre debe tener entre 2 y 32 caracteres.');
  }

  if (phone.length < 8 || phone.length > 15) {
    return showError('Introduce un número internacional válido.');
  }

  const button = $('createButton');
  button.disabled = true;
  $('buttonText').textContent = 'CREANDO SERVICIO...';

  try {
    await api('/api/crear-bot', {
      method: 'POST',
      body: JSON.stringify({ botName, phone })
    });

    $('formCard').classList.add('hidden');
    $('successCard').classList.remove('hidden');

  } catch (error) {
    showError(error.message);
    button.disabled = false;
    $('buttonText').textContent = 'CREAR MI BOT';
  }
});

$('understoodButton').addEventListener('click', () => {
  $('successCard').classList.add('hidden');
});

loadConfig();
