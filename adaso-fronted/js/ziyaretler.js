let editingZiyaretId = null;

function toggleMenu() {
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.toggle('open');
}

function toggleUserMenu() {
    const dropdown = document.getElementById('userDropdown');
    dropdown.classList.toggle('show');
}

function cikisYap() {
    if (confirm('Çıkış yapmak istediğinizden emin misiniz?')) {
        localStorage.removeItem('aktifKullanici');
        window.location.href = 'index.html';
    }
    return false;
}

function openAddModal() {
    editingZiyaretId = null;
    document.getElementById('modalTitle').innerText = '🚗 Yeni Ziyaret Ekle';
    document.getElementById('ziyaretModal').style.display = 'block';
    clearForm();
    history.pushState({modal: true}, '', '');
}

function closeModal() {
    document.getElementById('ziyaretModal').style.display = 'none';
}

function clearForm() {
    document.getElementById('ziyaretTarihi').value = '';
    document.getElementById('ziyaretSaati').value = '';
    document.getElementById('firma').value = '';
    document.getElementById('customFirma').value = '';
    document.getElementById('customFirma').style.display = 'none';
    document.getElementById('ziyaretci').value = '';
    document.getElementById('amac').value = '';
    document.getElementById('durum').value = 'Planlandı';
    document.getElementById('notlar').value = '';
    document.getElementById('detayliBilgi').value = '';
    document.getElementById('katilimcilar').value = '';
    document.getElementById('lokasyon').value = '';
    document.getElementById('gelirTutari').value = '';
    document.getElementById('giderTutari').value = '';
    document.getElementById('finansalAciklama').value = '';
    document.getElementById('dosya').value = '';
}

function saveZiyaret() {
    const tarih = document.getElementById('ziyaretTarihi').value;
    const saat = document.getElementById('ziyaretSaati').value;
    const firmaSelect = document.getElementById('firma').value;
    const customFirma = document.getElementById('customFirma').value;
    const firma = firmaSelect === 'custom' ? customFirma : firmaSelect;
    const ziyaretci = document.getElementById('ziyaretci').value;
    const amac = document.getElementById('amac').value;
    const durum = document.getElementById('durum').value;
    const notlar = document.getElementById('notlar').value;
    const detayliBilgi = document.getElementById('detayliBilgi').value;
    const katilimcilar = document.getElementById('katilimcilar').value;
    const lokasyon = document.getElementById('lokasyon').value;
    const gelirTutari = parseFloat(document.getElementById('gelirTutari').value) || 0;
    const giderTutari = parseFloat(document.getElementById('giderTutari').value) || 0;
    const finansalAciklama = document.getElementById('finansalAciklama').value;
    const dosyalar = document.getElementById('dosya').files;
    
    if (!tarih || !saat || !firma || !ziyaretci || !amac) {
        alert('Lütfen tüm zorunlu alanları doldurun!');
        return;
    }
    

    const dosyaIsimleri = [];
    for (let i = 0; i < dosyalar.length; i++) {
        dosyaIsimleri.push(dosyalar[i].name);
    }
    
    let ziyaretler = JSON.parse(localStorage.getItem('ziyaretler')) || [];
    let gelirGider = JSON.parse(localStorage.getItem('gelirGider')) || [];
    
    const ziyaretData = {
        id: editingZiyaretId || Date.now(),
        tarih,
        saat,
        firma,
        ziyaretci,
        amac,
        durum,
        notlar,
        detayliBilgi,
        katilimcilar,
        lokasyon,
        dosyalar: dosyaIsimleri,
        gelirTutari,
        giderTutari,
        finansalAciklama
    };
    
    if (editingZiyaretId) {
        const index = ziyaretler.findIndex(z => z.id === editingZiyaretId);
        if (index !== -1) {
            ziyaretler[index] = ziyaretData;
        }
        editingZiyaretId = null;
    } else {
        ziyaretler.push(ziyaretData);
    }
    

    if (gelirTutari > 0) {
        gelirGider.push({
            id: Date.now() + Math.random(),
            tarih,
            aciklama: finansalAciklama || `${firma} - ${amac} (Gelir)`,
            tur: 'Gelir',
            tutar: gelirTutari,
            kategori: 'Ziyaret',
            ziyaretId: ziyaretData.id
        });
    }
    
    if (giderTutari > 0) {
        gelirGider.push({
            id: Date.now() + Math.random() + 1000,
            tarih,
            aciklama: finansalAciklama || `${firma} - ${amac} (Gider)`,
            tur: 'Gider',
            tutar: giderTutari,
            kategori: 'Ziyaret',
            ziyaretId: ziyaretData.id
        });
    }
    
    localStorage.setItem('ziyaretler', JSON.stringify(ziyaretler));
    localStorage.setItem('gelirGider', JSON.stringify(gelirGider));
    loadZiyaretler();
    updateZiyaretStats();
    closeModal();
}

function viewDetail(id) {
    const existingDetail = document.querySelector('.detail-row');
    if (existingDetail) {
        existingDetail.remove();
        return;
    }
    
    const ziyaretler = JSON.parse(localStorage.getItem('ziyaretler')) || [];
    const ziyaret = ziyaretler.find(z => z.id === id);
    
    if (ziyaret) {
        const rows = document.querySelectorAll('#ziyaretTable tr');
        let targetRow = null;
        
        rows.forEach(row => {
            const detailBtn = row.querySelector('.detail-btn');
            if (detailBtn && detailBtn.onclick.toString().includes(id)) {
                targetRow = row;
            }
        });
        
        if (targetRow) {
            const detailRow = document.createElement('tr');
            detailRow.className = 'detail-row';
            detailRow.innerHTML = `
                <td colspan="6" style="padding: 0;">
                    <div style="padding: 15px; background: #f8f9fa; border-left: 3px solid #A52A2A;">
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 0.9rem; margin-bottom: 10px; text-align: left;">
                            <div><strong>Tarih:</strong> ${ziyaret.tarih}</div>
                            <div><strong>Saat:</strong> ${ziyaret.saat}</div>
                            <div><strong>Firma:</strong> ${ziyaret.firma}</div>
                            <div><strong>Ziyaretçi:</strong> ${ziyaret.ziyaretci}</div>
                            <div><strong>Amaç:</strong> ${ziyaret.amac}</div>
                            <div><strong>Durum:</strong> ${ziyaret.durum}</div>
                        </div>
                        ${ziyaret.notlar ? `<div style="margin-bottom: 10px; font-size: 0.9rem;"><strong>Notlar:</strong> ${ziyaret.notlar}</div>` : ''}
                        ${ziyaret.detayliBilgi ? `<div style="margin-bottom: 10px; font-size: 0.9rem;"><strong>Detaylı Bilgi:</strong> ${ziyaret.detayliBilgi}</div>` : ''}
                        ${ziyaret.katilimcilar ? `<div style="margin-bottom: 10px; font-size: 0.9rem;"><strong>Katılımcılar:</strong> ${ziyaret.katilimcilar}</div>` : ''}
                        ${ziyaret.lokasyon ? `<div style="margin-bottom: 10px; font-size: 0.9rem;"><strong>Lokasyon:</strong> ${ziyaret.lokasyon}</div>` : ''}
                        <button onclick="hideDetail()" style="background: #6c757d; color: white; border: none; padding: 4px 8px; border-radius: 4px; cursor: pointer; margin-top: 10px; font-size: 0.8rem;">Gizle</button>
                    </div>
                </td>
            `;
            
            targetRow.parentNode.insertBefore(detailRow, targetRow.nextSibling);
            history.pushState({detail: true}, '', '');
        }
    }
}

function hideDetail() {
    const detailRow = document.querySelector('.detail-row');
    if (detailRow) {
        detailRow.remove();
    }
}


function loadFirmalar() {
    const firmalar = JSON.parse(localStorage.getItem('firmalar')) || [];
    const firmaSelect = document.getElementById('firma');
    

    while (firmaSelect.children.length > 2) {
        firmaSelect.removeChild(firmaSelect.lastChild);
    }
    

    firmalar.forEach(firma => {
        const option = document.createElement('option');
        option.value = firma.firmaAdi;
        option.textContent = firma.firmaAdi;
        firmaSelect.appendChild(option);
    });
}


function toggleCustomFirma() {
    const firmaSelect = document.getElementById('firma');
    const customFirma = document.getElementById('customFirma');
    
    if (firmaSelect.value === 'custom') {
        customFirma.style.display = 'block';
        customFirma.required = true;
        firmaSelect.required = false;
    } else {
        customFirma.style.display = 'none';
        customFirma.required = false;
        firmaSelect.required = true;
        customFirma.value = '';
    }
}

function editZiyaret(id) {
    const ziyaretler = JSON.parse(localStorage.getItem('ziyaretler')) || [];
    const ziyaret = ziyaretler.find(z => z.id === id);
    
    if (ziyaret) {
        editingZiyaretId = id;
        document.getElementById('modalTitle').innerText = '✏️ Ziyaret Düzenle';
        document.getElementById('ziyaretTarihi').value = ziyaret.tarih;
        document.getElementById('ziyaretSaati').value = ziyaret.saat;
        document.getElementById('firma').value = ziyaret.firma;
        document.getElementById('ziyaretci').value = ziyaret.ziyaretci;
        document.getElementById('amac').value = ziyaret.amac;
        document.getElementById('durum').value = ziyaret.durum;
        document.getElementById('notlar').value = ziyaret.notlar || '';
        document.getElementById('ziyaretModal').style.display = 'block';
        history.pushState({modal: true}, '', '');
    }
}

function loadZiyaretler() {
    const ziyaretler = JSON.parse(localStorage.getItem('ziyaretler')) || [];
    const tbody = document.querySelector('#ziyaretTable');
    tbody.innerHTML = '';
    
    ziyaretler.forEach(ziyaret => {
        const row = document.createElement('tr');
        let statusClass = 'planned';
        if (ziyaret.durum === 'Tamamlandı') statusClass = 'completed';
        if (ziyaret.durum === 'İptal Edildi') statusClass = 'cancelled';
        
        row.innerHTML = `
            <td>${ziyaret.tarih}</td>
            <td>${ziyaret.firma}</td>
            <td>${ziyaret.ziyaretci}</td>
            <td>${ziyaret.amac}</td>
            <td><span class="status ${statusClass}">${ziyaret.durum}</span></td>
            <td>
                <button class="detail-btn" onclick="viewDetail(${ziyaret.id})" title="Detay Gör">👁️</button>
                <button class="edit-btn" onclick="editZiyaret(${ziyaret.id})" title="Düzenle">✏️</button>
                <button class="delete-btn" onclick="deleteZiyaret(${ziyaret.id})" title="Sil">🗑️</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function deleteZiyaret(id) {
    if (confirm('Bu ziyareti silmek istediğinizden emin misiniz?')) {
        let ziyaretler = JSON.parse(localStorage.getItem('ziyaretler')) || [];
        ziyaretler = ziyaretler.filter(ziyaret => ziyaret.id !== id);
        localStorage.setItem('ziyaretler', JSON.stringify(ziyaretler));
        loadZiyaretler();
    }
}

document.addEventListener('DOMContentLoaded', function() {
    const aktifKullanici = localStorage.getItem('aktifKullanici');
    if (aktifKullanici) {
        try {
            const veri = JSON.parse(localStorage.getItem(aktifKullanici));
            const isim = veri.adsoyad ? veri.adsoyad.split(' ')[0] : aktifKullanici;
            document.getElementById('userName').innerText = isim;
            document.querySelector('.user-avatar').innerText = isim.charAt(0).toUpperCase();
        } catch {
            document.getElementById('userName').innerText = aktifKullanici;
            document.querySelector('.user-avatar').innerText = aktifKullanici.charAt(0).toUpperCase();
        }
    }
    loadZiyaretler();
    loadFirmalar();
    updateZiyaretStats();
    
    const editZiyaretId = localStorage.getItem('editZiyaretId');
    if (editZiyaretId) {
        localStorage.removeItem('editZiyaretId');
        setTimeout(() => {
            editZiyaret(parseInt(editZiyaretId));
        }, 500);
    }
});

window.addEventListener('popstate', function(event) {
    if (document.getElementById('ziyaretModal').style.display === 'block') {
        closeModal();
    }
    if (document.querySelector('.detail-row')) {
        hideDetail();
    }
});

document.addEventListener('click', function(event) {
    const userSection = document.querySelector('.user-section');
    const dropdown = document.getElementById('userDropdown');
    const sidebar = document.getElementById('sidebar');
    const hamburger = document.querySelector('.hamburger');
    
    if (!userSection.contains(event.target)) {
        dropdown.classList.remove('show');
    }
    
    if (!sidebar.contains(event.target) && !hamburger.contains(event.target)) {
        sidebar.classList.remove('open');
    }
});

function searchZiyaretler() {
    const searchTerm = document.querySelector('.search-input').value.toLowerCase();
    const ziyaretler = JSON.parse(localStorage.getItem('ziyaretler')) || [];
    const tbody = document.querySelector('#ziyaretTable');
    tbody.innerHTML = '';
    
    const filteredZiyaretler = ziyaretler.filter(ziyaret => 
        ziyaret.firma.toLowerCase().includes(searchTerm) ||
        ziyaret.ziyaretci.toLowerCase().includes(searchTerm) ||
        ziyaret.amac.toLowerCase().includes(searchTerm)
    );
    
    if (filteredZiyaretler.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: #666;">Arama sonucu bulunamadı</td></tr>';
        return;
    }
    
    filteredZiyaretler.forEach(ziyaret => {
        const row = document.createElement('tr');
        let statusClass = 'planned';
        if (ziyaret.durum === 'Tamamlandı') statusClass = 'completed';
        if (ziyaret.durum === 'İptal Edildi') statusClass = 'cancelled';
        
        row.innerHTML = `
            <td>${ziyaret.tarih}</td>
            <td>${ziyaret.firma}</td>
            <td>${ziyaret.ziyaretci}</td>
            <td>${ziyaret.amac}</td>
            <td><span class="status ${statusClass}">${ziyaret.durum}</span></td>
            <td>
                <button class="detail-btn" onclick="viewDetail(${ziyaret.id})" title="Detay Gör">👁️</button>
                <button class="edit-btn" onclick="editZiyaret(${ziyaret.id})" title="Düzenle">✏️</button>
                <button class="delete-btn" onclick="deleteZiyaret(${ziyaret.id})" title="Sil">🗑️</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

document.querySelector('.search-btn').addEventListener('click', searchZiyaretler);
document.querySelector('.search-input').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') searchZiyaretler();
});

function updateZiyaretStats() {
    const ziyaretler = JSON.parse(localStorage.getItem('ziyaretler')) || [];
    
    const totalZiyaret = ziyaretler.length;
    const tamamlananZiyaret = ziyaretler.filter(z => z.durum === 'Tamamlandı').length;
    const planlananZiyaret = ziyaretler.filter(z => z.durum === 'Planlandı').length;
    
    document.getElementById('totalZiyaret').textContent = totalZiyaret;
    document.getElementById('tamamlananZiyaret').textContent = tamamlananZiyaret;
    document.getElementById('planlananZiyaret').textContent = planlananZiyaret;
}