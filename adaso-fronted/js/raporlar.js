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
        localStorage.removeItem('kullaniciAdi');
        localStorage.removeItem('oturumAcik');
        window.location.href = 'index.html';
    }
    return false;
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
        const rows = document.querySelectorAll('#raporTable tr');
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
                <td colspan="5" style="padding: 0;">
                    <div style="padding: 15px; background: #f8f9fa; border-left: 3px solid #A52A2A;">
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 0.9rem; margin-bottom: 10px; text-align: left;">
                            <div><strong>Firma:</strong> ${ziyaret.firma}</div>
                            <div><strong>Tarih:</strong> ${ziyaret.tarih}</div>
                            <div><strong>Ziyaretçi:</strong> ${ziyaret.ziyaretci}</div>
                            <div><strong>Durum:</strong> ${ziyaret.durum}</div>
                            <div><strong>Amaç:</strong> ${ziyaret.amac}</div>
                            <div><strong>Saat:</strong> ${ziyaret.saat || '-'}</div>
                        </div>
                        ${ziyaret.detayliBilgi ? `<div style="margin-bottom: 10px; font-size: 0.9rem;"><strong>Detaylı Bilgi:</strong> ${ziyaret.detayliBilgi}</div>` : ''}
                        ${ziyaret.notlar ? `<div style="margin-bottom: 10px; font-size: 0.9rem;"><strong>Notlar:</strong> ${ziyaret.notlar}</div>` : ''}
                        ${ziyaret.katilimcilar ? `<div style="margin-bottom: 10px; font-size: 0.9rem;"><strong>Katılımcılar:</strong> ${ziyaret.katilimcilar}</div>` : ''}
                        ${ziyaret.lokasyon ? `<div style="margin-bottom: 10px; font-size: 0.9rem;"><strong>Lokasyon:</strong> ${ziyaret.lokasyon}</div>` : ''}
                        ${ziyaret.gelirTutari > 0 ? `<div style="margin-bottom: 5px; font-size: 0.9rem; color: #28a745;"><strong>Gelir:</strong> ${ziyaret.gelirTutari} ₺</div>` : ''}
                        ${ziyaret.giderTutari > 0 ? `<div style="margin-bottom: 10px; font-size: 0.9rem; color: #dc3545;"><strong>Gider:</strong> ${ziyaret.giderTutari} ₺</div>` : ''}
                        ${ziyaret.dosyalar && ziyaret.dosyalar.length > 0 ? `
                            <div style="margin-bottom: 10px; font-size: 0.9rem;">
                                <strong>Ekli Dosyalar:</strong>
                                <div style="margin-top: 5px;">
                                    ${ziyaret.dosyalar.map(dosya => `
                                        <div style="background: white; padding: 5px 8px; margin: 2px 0; border-radius: 4px; border-left: 2px solid #007bff; display: flex; justify-content: space-between; align-items: center;">
                                            <span style="font-size: 0.8rem;">📎 ${dosya}</span>
                                            <button onclick="downloadFile('${dosya}')" style="background: #007bff; color: white; border: none; padding: 2px 6px; border-radius: 3px; cursor: pointer; font-size: 0.7rem;">İndir</button>
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                        ` : ''}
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

function downloadFile(fileName) {
    alert(`${fileName} dosyası indiriliyor...\n\nNot: Gerçek bir dosya sistemi olmadığı için dosya indirme simüle edilmektedir.`);
}

function editReport(id) {
    localStorage.setItem('editZiyaretId', id);
    window.location.href = 'ziyaretler.html';
}

function deleteReport(id) {
    window.location.href = 'ziyaretler.html';
}




function drawLineChart() {
    const canvas = document.getElementById('lineChart');
    const ctx = canvas.getContext('2d');
    
    canvas.width = canvas.offsetWidth;
    canvas.height = 300;
    
    const width = canvas.width;
    const height = canvas.height;
    const padding = 50;
    
    ctx.clearRect(0, 0, width, height);
    

    const ziyaretler = JSON.parse(localStorage.getItem('ziyaretler')) || [];
    const aylikVeri = {};
    
    ziyaretler.forEach(ziyaret => {
        if (ziyaret.tarih) {
            const ay = ziyaret.tarih.substring(0, 7);
            if (!aylikVeri[ay]) {
                aylikVeri[ay] = { gelir: 0, gider: 0 };
            }
            aylikVeri[ay].gelir += ziyaret.gelirTutari || 0;
            aylikVeri[ay].gider += ziyaret.giderTutari || 0;
        }
    });
    
    const months = Object.keys(aylikVeri).sort().slice(-6);
    const gelir = months.map(ay => aylikVeri[ay]?.gelir || 0);
    const gider = months.map(ay => aylikVeri[ay]?.gider || 0);
    
    if (months.length === 0) {
        ctx.fillStyle = '#666';
        ctx.font = '16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Henüz veri bulunmuyor', width/2, height/2);
        return;
    }
    
    const maxValue = Math.max(...gelir, ...gider, 1000);
    const stepX = months.length > 1 ? (width - 2 * padding) / (months.length - 1) : 0;
    const stepY = (height - 2 * padding) / maxValue;
    

    ctx.strokeStyle = '#ddd';
    ctx.lineWidth = 1;
    

    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, height - padding);
    ctx.stroke();
    

    ctx.beginPath();
    ctx.moveTo(padding, height - padding);
    ctx.lineTo(width - padding, height - padding);
    ctx.stroke();
    

    ctx.strokeStyle = '#28a745';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < gelir.length; i++) {
        const x = padding + i * stepX;
        const y = height - padding - gelir[i] * stepY;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.stroke();
    

    ctx.strokeStyle = '#dc3545';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < gider.length; i++) {
        const x = padding + i * stepX;
        const y = height - padding - gider[i] * stepY;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.stroke();
    

    ctx.fillStyle = '#333';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    for (let i = 0; i < months.length; i++) {
        const x = padding + i * stepX;
        const ayAdi = months[i].split('-')[1] + '/' + months[i].split('-')[0].substring(2);
        ctx.fillText(ayAdi, x, height - padding + 20);
    }
    

    ctx.fillStyle = '#28a745';
    ctx.fillRect(width - 150, 20, 15, 15);
    ctx.fillStyle = '#333';
    ctx.font = '14px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('Gelir', width - 130, 32);
    
    ctx.fillStyle = '#dc3545';
    ctx.fillRect(width - 150, 45, 15, 15);
    ctx.fillStyle = '#333';
    ctx.fillText('Gider', width - 130, 57);
}


function drawPieChart() {
    const canvas = document.getElementById('pieChart');
    const ctx = canvas.getContext('2d');
    
    canvas.width = canvas.offsetWidth;
    canvas.height = 300;
    
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 50;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const ziyaretler = JSON.parse(localStorage.getItem('ziyaretler')) || [];
    
    const tamamlanan = ziyaretler.filter(z => z.durum === 'Tamamlandı').length;
    const planlanan = ziyaretler.filter(z => z.durum === 'Planlandı').length;
    const iptal = ziyaretler.filter(z => z.durum === 'İptal Edildi').length;
    
    const total = tamamlanan + planlanan + iptal;
    
    if (total === 0) {
        ctx.fillStyle = '#666';
        ctx.font = '16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Henüz ziyaret verisi bulunmuyor', centerX, centerY);
        return;
    }
    
    const tamamlananAngle = (tamamlanan / total) * 2 * Math.PI;
    const planlananAngle = (planlanan / total) * 2 * Math.PI;
    const iptalAngle = (iptal / total) * 2 * Math.PI;
    
    let currentAngle = 0;
    
    if (tamamlanan > 0) {
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + tamamlananAngle);
        ctx.closePath();
        ctx.fillStyle = '#28a745';
        ctx.fill();
        
        const labelAngle = currentAngle + (tamamlananAngle / 2);
        const labelX = centerX + Math.cos(labelAngle) * (radius * 0.7);
        const labelY = centerY + Math.sin(labelAngle) * (radius * 0.7);
        ctx.fillStyle = 'white';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Tamamlandı', labelX, labelY - 5);
        ctx.fillText(tamamlanan, labelX, labelY + 10);
        
        currentAngle += tamamlananAngle;
    }
    
    if (planlanan > 0) {
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + planlananAngle);
        ctx.closePath();
        ctx.fillStyle = '#ffc107';
        ctx.fill();
        
        const labelAngle = currentAngle + (planlananAngle / 2);
        const labelX = centerX + Math.cos(labelAngle) * (radius * 0.7);
        const labelY = centerY + Math.sin(labelAngle) * (radius * 0.7);
        ctx.fillStyle = 'white';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Planlandı', labelX, labelY - 5);
        ctx.fillText(planlanan, labelX, labelY + 10);
        
        currentAngle += planlananAngle;
    }
    
    if (iptal > 0) {
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + iptalAngle);
        ctx.closePath();
        ctx.fillStyle = '#dc3545';
        ctx.fill();
        
        const labelAngle = currentAngle + (iptalAngle / 2);
        const labelX = centerX + Math.cos(labelAngle) * (radius * 0.7);
        const labelY = centerY + Math.sin(labelAngle) * (radius * 0.7);
        ctx.fillStyle = 'white';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('İptal Edildi', labelX, labelY - 5);
        ctx.fillText(iptal, labelX, labelY + 10);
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
    
    loadZiyaretRaporlari();
    
    setTimeout(() => {
        drawLineChart();
        drawPieChart();
    }, 50);
    
    window.addEventListener('resize', () => {
        drawLineChart();
        drawPieChart();
    });
});

window.addEventListener('popstate', function(event) {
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

function searchReports() {
    const searchTerm = document.querySelector('.search-input').value.toLowerCase();
    const ziyaretler = JSON.parse(localStorage.getItem('ziyaretler')) || [];
    const tbody = document.querySelector('#raporTable');
    tbody.innerHTML = '';
    
    const filteredReports = ziyaretler.filter(ziyaret => 
        ziyaret.firma.toLowerCase().includes(searchTerm) ||
        ziyaret.amac.toLowerCase().includes(searchTerm) ||
        ziyaret.ziyaretci.toLowerCase().includes(searchTerm)
    );
    
    if (filteredReports.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: #666;">Arama sonucu bulunamadı</td></tr>';
        return;
    }
    
    filteredReports.forEach(ziyaret => {
        const row = document.createElement('tr');
        let statusClass = 'inactive';
        if (ziyaret.durum === 'Tamamlandı') statusClass = 'active';
        
        row.innerHTML = `
            <td>${ziyaret.firma} - ${ziyaret.amac}</td>
            <td>Ziyaret Raporu</td>
            <td>${ziyaret.tarih}</td>
            <td><span class="status ${statusClass}">${ziyaret.durum === 'Tamamlandı' ? 'Aktif' : 'Pasif'}</span></td>
            <td>
                <button class="detail-btn" onclick="viewDetail(${ziyaret.id})" title="Detay Gör">👁️</button>
                <button class="edit-btn" onclick="editReport(${ziyaret.id})" title="Düzenle">✏️</button>
                <button class="delete-btn" onclick="deleteReport(${ziyaret.id})" title="Sil">🗑️</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

document.querySelector('.search-btn').addEventListener('click', searchReports);
document.querySelector('.search-input').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') searchReports();
});

function loadZiyaretRaporlari() {
    const ziyaretler = JSON.parse(localStorage.getItem('ziyaretler')) || [];
    const tbody = document.querySelector('#raporTable');
    tbody.innerHTML = '';
    
    ziyaretler.forEach(ziyaret => {
        const row = document.createElement('tr');
        let statusClass = 'inactive';
        if (ziyaret.durum === 'Tamamlandı') statusClass = 'active';
        
        row.innerHTML = `
            <td>${ziyaret.firma} - ${ziyaret.amac}</td>
            <td>Ziyaret Raporu</td>
            <td>${ziyaret.tarih}</td>
            <td><span class="status ${statusClass}">${ziyaret.durum === 'Tamamlandı' ? 'Aktif' : 'Pasif'}</span></td>
            <td>
                <button class="detail-btn" onclick="viewDetail(${ziyaret.id})" title="Detay Gör">👁️</button>
                <button class="edit-btn" onclick="editReport(${ziyaret.id})" title="Düzenle">✏️</button>
                <button class="delete-btn" onclick="deleteReport(${ziyaret.id})" title="Sil">🗑️</button>
            </td>
        `;
        tbody.appendChild(row);
    });
    
    if (ziyaretler.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: #666;">Henüz ziyaret raporu bulunmuyor</td></tr>';
    }
}