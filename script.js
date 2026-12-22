// KLHS EcoPortal OKI — grafik hotspot dan peta konteks administrasi.
document.addEventListener('DOMContentLoaded', () => {
  // Grafik hotspot 2023 (data dipertahankan dari versi sumber).
  const labels = ['Pampangan', 'Cengal', 'Tulung Selapan', 'Sungai Menang', 'Pangkalan Lampam'];
  const values = [655, 601, 461, 254, 221];
  const canvas = document.getElementById('hotspotChart');
  if (canvas && window.Chart) {
    new Chart(canvas, {
      type: 'bar',
      data: { labels, datasets: [{ label: 'Jumlah hotspot', data: values,
        backgroundColor: ['#087653', '#168b60', '#37a777', '#74bd92', '#a4d2b2'],
        borderRadius: 7, maxBarThickness: 58 }] },
      options: { responsive: true, plugins: { legend: { display: false },
        tooltip: { callbacks: { label: c => `${c.parsed.y} hotspot` } } },
        scales: { y: { beginAtZero: true, grid: { color: '#e7eee8' }, ticks: { stepSize: 100 } },
          x: { grid: { display: false }, ticks: { maxRotation: 0, minRotation: 0, font: { size: 10 } } } } }
    });
  }

  const mapEl = document.getElementById('map');
  const statusEl = document.getElementById('mapStatus');
  const uploadEl = document.getElementById('geojsonUpload');
  const districtListEl = document.getElementById('districtList');
  const districtInfoEl = document.getElementById('districtInfo');
  if (!mapEl) return;

  const districts = [
    'Air Sugihan', 'Cengal', 'Jejawi', 'Kayuagung', 'Lempuing', 'Lempuing Jaya',
    'Mesuji', 'Mesuji Makmur', 'Mesuji Raya', 'Pampangan', 'Pedamaran',
    'Pedamaran Timur', 'Pangkalan Lampam', 'Sirah Pulau Padang', 'Sungai Menang',
    'Tanjung Lubuk', 'Teluk Gelam', 'Tulung Selapan'
  ];
  let activeDistrict = '';
  districts.forEach(name => {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'district-choice'; button.textContent = name;
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      activeDistrict = name;
      districtListEl.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.textContent === name)));
      districtInfoEl.textContent = `Kecamatan ${name}, Kabupaten Ogan Komering Ilir, Provinsi Sumatera Selatan. Data profil rinci dan geometri batas belum tersedia di dalam paket ini.`;
      if (geoLayer) {
        let matched = false;
        geoLayer.eachLayer(layer => {
          const nm = getFeatureName(layer.feature && layer.feature.properties);
          if (normalize(nm) === normalize(name)) {
            matched = true; map.fitBounds(layer.getBounds(), { padding: [28, 28], maxZoom: 12 });
            layer.openPopup(); layer.setStyle({ weight: 3, fillOpacity: 0.8 });
          }
        });
        if (!matched) setStatus(`Nama ${name} belum ditemukan pada GeoJSON yang dimuat.`, 'is-warning');
      }
    });
    districtListEl.appendChild(button);
  });

  if (!window.L) {
    setStatus('Pustaka Leaflet tidak berhasil dimuat. Periksa koneksi internet atau coba muat ulang halaman.', 'is-warning');
    mapEl.innerHTML = '<p style="padding:20px;color:#16352c">Peta interaktif belum dapat dimulai karena pustaka Leaflet tidak tersedia.</p>';
    return;
  }

  // Titik tengah hanya untuk posisi awal tampilan peta, bukan titik kantor camat atau batas wilayah.
  const map = L.map(mapEl, { center: [-3.38, 105.35], zoom: 8, zoomControl: true, preferCanvas: true });
  const baseLayers = {};
  const carto = L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
    subdomains: 'abcd', maxZoom: 20,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
  });
  const osm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  });
  carto.addTo(map);
  baseLayers['CARTO Positron'] = carto;
  baseLayers['OpenStreetMap'] = osm;
  L.control.layers(baseLayers, null, { collapsed: true }).addTo(map);

  let geoLayer = null;
  const palette = ['#087653','#1f9d74','#4db894','#d9b65b','#e08e45','#c85a53','#3b82a6','#5c6bc0','#8e6bb8','#b86b8e','#2e7d32','#689f38','#afb42b','#f59e0b','#00897b','#0288d1','#795548','#546e7a'];
  function setStatus(message, type) {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.className = 'map-status' + (type ? ' ' + type : '');
  }
  function normalize(value) { return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, ''); }
  function getFeatureName(props) {
    if (!props) return '';
    const keys = ['NAMOBJ','WADMKC','NAME_3','kecamatan','KECAMATAN','name','NAME','nm_kecamatan','NM_KEC','district','NAMKecamatan'];
    for (const key of keys) if (props[key] && String(props[key]).trim()) return String(props[key]).trim();
    return '';
  }
  function validateGeoJSON(data) {
    if (!data || data.type !== 'FeatureCollection' || !Array.isArray(data.features)) throw new Error('GeoJSON harus berupa FeatureCollection.');
    if (data.features.length !== 18) throw new Error(`Ditemukan ${data.features.length} fitur; dibutuhkan tepat 18 fitur kecamatan.`);
    const seen = new Set();
    for (const feature of data.features) {
      const type = feature && feature.geometry && feature.geometry.type;
      if (!['Polygon','MultiPolygon'].includes(type)) throw new Error('Semua fitur harus berupa Polygon atau MultiPolygon, bukan titik/garis.');
      const name = getFeatureName(feature.properties);
      if (!name) throw new Error('Ada fitur yang tidak memiliki atribut nama kecamatan.');
      const key = normalize(name);
      if (seen.has(key)) throw new Error(`Nama kecamatan ganda: ${name}.`);
      seen.add(key);
    }
    const missing = districts.filter(n => !seen.has(normalize(n)));
    if (missing.length) throw new Error('Nama kecamatan tidak cocok: ' + missing.join(', ') + '. Periksa ejaan/atribut GeoJSON.');
  }
  function renderGeoJSON(data, sourceName) {
    validateGeoJSON(data);
    if (geoLayer) map.removeLayer(geoLayer);
    geoLayer = L.geoJSON(data, {
      style: feature => {
        const idx = districts.findIndex(n => normalize(n) === normalize(getFeatureName(feature.properties)));
        return { color: '#073b2d', weight: 1.5, opacity: 0.95, fillColor: palette[Math.max(idx,0)], fillOpacity: 0.48 };
      },
      onEachFeature: (feature, layer) => {
        const name = getFeatureName(feature.properties);
        layer.bindTooltip(name, { permanent: true, direction: 'center', className: 'kecamatan-label' });
        const props = feature.properties || {};
        const info = Object.entries(props).filter(([k,v]) => v !== null && v !== '' && !['geometry'].includes(k)).slice(0,8)
          .map(([k,v]) => `<div><b>${escapeHTML(k)}:</b> ${escapeHTML(String(v))}</div>`).join('');
        layer.bindPopup(`<div style="font-family:Arial,sans-serif;font-size:12px"><strong>${escapeHTML(name)}</strong><div>Kecamatan di Kabupaten Ogan Komering Ilir</div>${info}</div>`);
        layer.on('click', () => {
          activeDistrict = name;
          districtInfoEl.textContent = `Kecamatan ${name}, Kabupaten Ogan Komering Ilir, Provinsi Sumatera Selatan. Informasi atribut tersedia pada popup peta.`;
          districtListEl.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(normalize(b.textContent) === normalize(name))));
        });
        layer.on('mouseover', function() { this.setStyle({ weight: 2.8, fillOpacity: 0.72 }); });
        layer.on('mouseout', function() { geoLayer.resetStyle(this); });
      }
    }).addTo(map);
    map.fitBounds(geoLayer.getBounds(), { padding: [24,24] });
    setStatus(`Berhasil memuat 18 poligon kecamatan dari ${sourceName}. Data tetap perlu dicocokkan dengan sumber resmi untuk penggunaan hukum.`, 'is-ok');
  }
  function escapeHTML(value) { return value.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

  // Muat berkas lokal bila pemilik situs telah menambahkan GeoJSON tervalidasi.
  fetch('data/oki_kecamatan.geojson').then(response => {
    if (!response.ok) throw new Error('Berkas batas belum dipasang.');
    return response.json();
  }).then(data => renderGeoJSON(data, 'data/oki_kecamatan.geojson')).catch(() => {
    setStatus('Peta dasar aktif. Belum ada GeoJSON batas kecamatan di folder data; tidak ditampilkan titik kantor camat sebagai pengganti poligon.', 'is-warning');
  });

  if (uploadEl) uploadEl.addEventListener('change', event => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try { renderGeoJSON(JSON.parse(String(reader.result)), file.name); }
      catch (error) { setStatus('GeoJSON tidak dapat digunakan: ' + error.message, 'is-warning'); }
    };
    reader.readAsText(file);
  });
  setTimeout(() => map.invalidateSize(), 250);
  window.addEventListener('resize', () => map.invalidateSize());
});
