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


function openAddModal() {
    editingFirmaId = null;
    document.getElementById('modalTitle').innerText = '🏢 Yeni Firma Ekle';
    document.getElementById('firmaModal').style.display = 'block';
    clearForm();
    history.pushState({modal: true}, '', '');
}

function closeModal() {
    document.getElementById('firmaModal').style.display = 'none';
}

function clearForm() {
    document.getElementById('firmaAdi').value = '';
    document.getElementById('sektor').value = '';
    document.getElementById('telefon').value = '';
    document.getElementById('email').value = '';
    document.getElementById('yetkiliKisi').value = '';
    document.getElementById('yetkiliNumara').value = '';
    document.getElementById('adres').value = '';
}

function saveFirma() {
    const firmaAdi = document.getElementById('firmaAdi').value;
    const sektor = document.getElementById('sektor').value;
    const telefon = document.getElementById('telefon').value;
    const email = document.getElementById('email').value;
    const yetkiliKisi = document.getElementById('yetkiliKisi').value;
    const yetkiliNumara = document.getElementById('yetkiliNumara').value;
    const adres = document.getElementById('adres').value;
    
    if (!firmaAdi || !sektor || !telefon || !yetkiliKisi || !yetkiliNumara) {
        alert('Lütfen tüm zorunlu alanları doldurun!');
        return;
    }
    
    let firmalar = JSON.parse(localStorage.getItem('firmalar')) || [];
    
    if (editingFirmaId) {
        const index = firmalar.findIndex(f => f.id === editingFirmaId);
        if (index !== -1) {
            firmalar[index] = {
                id: editingFirmaId,
                firmaAdi,
                sektor,
                telefon,
                email: email || '-',
                yetkiliKisi,
                yetkiliNumara,
                adres
            };
        }
        editingFirmaId = null;
    } else {
        const yeniFirma = {
            id: Date.now(),
            firmaAdi,
            sektor,
            telefon,
            email: email || '-',
            yetkiliKisi,
            yetkiliNumara,
            adres
        };
        firmalar.push(yeniFirma);
    }
    
    localStorage.setItem('firmalar', JSON.stringify(firmalar));
    loadFirmalar();
    closeModal();
}

let editingFirmaId = null;

function editFirma(id) {
    const firmalar = JSON.parse(localStorage.getItem('firmalar')) || [];
    const firma = firmalar.find(f => f.id === id);
    
    if (firma) {
        editingFirmaId = id;
        document.getElementById('modalTitle').innerText = '✏️ Firma Düzenle';
        document.getElementById('firmaAdi').value = firma.firmaAdi;
        document.getElementById('sektor').value = firma.sektor;
        document.getElementById('telefon').value = firma.telefon;
        document.getElementById('email').value = firma.email;
        document.getElementById('yetkiliKisi').value = firma.yetkiliKisi || '';
        document.getElementById('yetkiliNumara').value = firma.yetkiliNumara || '';
        document.getElementById('adres').value = firma.adres || '';
        document.getElementById('firmaModal').style.display = 'block';
        history.pushState({modal: true}, '', '');
    }
}

function viewDetail(id) {
    const existingDetail = document.querySelector('.detail-row');
    if (existingDetail) {
        existingDetail.remove();
        return;
    }
    
    const firmalar = JSON.parse(localStorage.getItem('firmalar')) || [];
    const ziyaretler = JSON.parse(localStorage.getItem('ziyaretler')) || [];
    const firma = firmalar.find(f => f.id === id);
    
    if (firma) {
        const firmaGorusmeleri = ziyaretler.filter(z => z.firma === firma.firmaAdi);
        
        const rows = document.querySelectorAll('#firmaTable tr');
        let targetRow = null;
        
        rows.forEach(row => {
            const detailBtn = row.querySelector('.detail-btn');
            if (detailBtn && detailBtn.onclick.toString().includes(id)) {
                targetRow = row;
            }
        });
        
        if (targetRow) {
            let gorusmelerHTML = '';
            if (firmaGorusmeleri.length > 0) {
                gorusmelerHTML = '<div style="margin-top: 15px;"><strong>Görüşmeler:</strong></div>';
                firmaGorusmeleri.forEach(gorusme => {
                    let statusClass = 'planned';
                    if (gorusme.durum === 'Tamamlandı') statusClass = 'completed';
                    if (gorusme.durum === 'İptal Edildi') statusClass = 'cancelled';
                    
                    gorusmelerHTML += `
                        <div style="background: white; padding: 8px; margin: 5px 0; border-radius: 4px; border-left: 2px solid #A52A2A; font-size: 0.85rem;">
                            <div style="display: flex; justify-content: space-between; align-items: center;">
                                <span><strong>${gorusme.tarih}</strong> - ${gorusme.ziyaretci}</span>
                                <span class="status ${statusClass}" style="font-size: 0.75rem; padding: 2px 6px;">${gorusme.durum}</span>
                            </div>
                            <div style="color: #666; margin-top: 3px;">${gorusme.amac}</div>
                        </div>
                    `;
                });
            } else {
                gorusmelerHTML = '<div style="margin-top: 15px; color: #666; font-style: italic;">Henüz görüşme kaydı bulunmuyor</div>';
            }
            
            const detailRow = document.createElement('tr');
            detailRow.className = 'detail-row';
            detailRow.innerHTML = `
                <td colspan="7" style="padding: 0;">
                    <div style="padding: 15px; background: #f8f9fa; border-left: 3px solid #A52A2A;">
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 0.9rem; margin-bottom: 10px; text-align: left;">
                            <div><strong>Firma Adı:</strong> ${firma.firmaAdi}</div>
                            <div><strong>Sektör:</strong> ${firma.sektor}</div>
                            <div><strong>Telefon:</strong> ${firma.telefon}</div>
                            <div><strong>E-posta:</strong> ${firma.email || '-'}</div>
                            <div><strong>Yetkili Kişi:</strong> ${firma.yetkiliKisi || '-'}</div>
                            <div><strong>Yetkili Numarası:</strong> ${firma.yetkiliNumara || '-'}</div>
                        </div>
                        ${firma.adres ? `<div style="margin-bottom: 10px; font-size: 0.9rem;"><strong>Adres:</strong> ${firma.adres}</div>` : ''}
                        ${gorusmelerHTML}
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
    const tbody = document.querySelector('#firmaTable');
    tbody.innerHTML = '';
    
    firmalar.forEach(firma => {
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td>${firma.firmaAdi}</td>
            <td>${firma.sektor}</td>
            <td>${firma.telefon}</td>
            <td>${firma.email}</td>
            <td>${firma.yetkiliKisi || '-'}</td>
            <td>${firma.yetkiliNumara || '-'}</td>
            <td>
                <button class="detail-btn" onclick="viewDetail(${firma.id})" title="Detay Gör">👁️</button>
                <button class="edit-btn" onclick="editFirma(${firma.id})" title="Düzenle">✏️</button>
                <button class="delete-btn" onclick="deleteFirma(${firma.id})" title="Sil">🗑️</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function deleteFirma(id) {
    if (confirm('Bu firmayı silmek istediğinizden emin misiniz?')) {
        let firmalar = JSON.parse(localStorage.getItem('firmalar')) || [];
        firmalar = firmalar.filter(firma => firma.id !== id);
        localStorage.setItem('firmalar', JSON.stringify(firmalar));
        loadFirmalar();
    }
}

function updateStats() {
    const firmalar = JSON.parse(localStorage.getItem('firmalar')) || [];
    const ziyaretler = JSON.parse(localStorage.getItem('ziyaretler')) || [];
    
    document.querySelector('.stat-card:nth-child(1) h3').textContent = firmalar.length;
    
    const ziyaretEdilenFirmalar = new Set(ziyaretler.filter(z => z.durum === 'Tamamlandı').map(z => z.firma));
    document.querySelector('.stat-card:nth-child(2) h3').textContent = ziyaretEdilenFirmalar.size;
    
    const bekleyenZiyaretler = ziyaretler.filter(z => z.durum === 'Planlandı').length;
    document.querySelector('.stat-card:nth-child(3) h3').textContent = bekleyenZiyaretler;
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
    loadFirmalar();
    updateStats();
});

window.addEventListener('popstate', function(event) {
    if (document.getElementById('firmaModal').style.display === 'block') {
        closeModal();
    }
    if (document.querySelector('.detail-row')) {
        hideDetail();
    }
});

function searchFirmalar() {
    const searchTerm = document.querySelector('.search-input').value.toLowerCase();
    const firmalar = JSON.parse(localStorage.getItem('firmalar')) || [];
    const tbody = document.querySelector('#firmaTable');
    tbody.innerHTML = '';
    
    const filteredFirmalar = firmalar.filter(firma => 
        firma.firmaAdi.toLowerCase().includes(searchTerm) ||
        firma.sektor.toLowerCase().includes(searchTerm) ||
        (firma.yetkiliKisi && firma.yetkiliKisi.toLowerCase().includes(searchTerm))
    );
    
    if (filteredFirmalar.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: #666;">Arama sonucu bulunamadı</td></tr>';
        return;
    }
    
    filteredFirmalar.forEach(firma => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${firma.firmaAdi}</td>
            <td>${firma.sektor}</td>
            <td>${firma.telefon}</td>
            <td>${firma.email}</td>
            <td>${firma.yetkiliKisi || '-'}</td>
            <td>${firma.yetkiliNumara || '-'}</td>
            <td>
                <button class="detail-btn" onclick="viewDetail(${firma.id})" title="Detay Gör">👁️</button>
                <button class="edit-btn" onclick="editFirma(${firma.id})" title="Düzenle">✏️</button>
                <button class="delete-btn" onclick="deleteFirma(${firma.id})" title="Sil">🗑️</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

document.querySelector('.search-btn').addEventListener('click', searchFirmalar);
document.querySelector('.search-input').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') searchFirmalar();
});