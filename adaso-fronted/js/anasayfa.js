
function toggleMenu() {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
        sidebar.classList.toggle('open');
    }
}


function toggleUserMenu() {
    const dropdown = document.getElementById('userDropdown');
    if (dropdown) {
        dropdown.classList.toggle('show');
    }
}


function cikisYap() {
    if (confirm('Çıkış yapmak istediğinizden emin misiniz?')) {
        localStorage.removeItem('aktifKullanici');
        window.location.href = 'index.html';
        return true;
    }
    return false;
}






function loadRecentMeetings() {
    const firmalar = JSON.parse(localStorage.getItem('firmalar')) || [];
    const ziyaretler = JSON.parse(localStorage.getItem('ziyaretler')) || [];
    const tbody = document.querySelector('#recentMeetings');
    
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (firmalar.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; color: #666;">Henüz firma kaydı bulunmuyor</td></tr>';
        return;
    }
    

    const ziyaretlerByFirma = {};
    ziyaretler.forEach(z => {
        if (!ziyaretlerByFirma[z.firma]) {
            ziyaretlerByFirma[z.firma] = [];
        }
        ziyaretlerByFirma[z.firma].push(z);
    });

    const recentFirms = firmalar.slice(-5).reverse();
    
    recentFirms.forEach(firma => {
        const firmaZiyaretleri = ziyaretlerByFirma[firma.firmaAdi] || [];
        const sonZiyaret = firmaZiyaretleri.length > 0 ? firmaZiyaretleri[firmaZiyaretleri.length - 1] : null;
        
        const row = document.createElement('tr');
        let statusClass = 'ziyaret-edilmedi';
        let durum = 'Ziyaret Edilmedi';
        
        if (sonZiyaret) {
            if (sonZiyaret.durum === 'Tamamlandı') {
                statusClass = 'görüşme-yapılan';
                durum = 'Görüşme Yapılan';
            } else if (sonZiyaret.durum === 'Planlandı') {
                statusClass = 'planlandı';
                durum = 'Planlandı';
            } else {
                statusClass = 'ziyaret-edilmedi';
                durum = 'Ziyaret Edilmedi';
            }
        }
        
        row.innerHTML = `
            <td>${sonZiyaret ? sonZiyaret.tarih : '-'}</td>
            <td>${firma.firmaAdi}</td>
            <td>${firma.yetkiliKisi || '-'}</td>
            <td><span class="status ${statusClass}">${durum}</span></td>
        `;
        tbody.appendChild(row);
    });
}


function calculateFinancials() {
    const gelirGider = JSON.parse(localStorage.getItem('gelirGider')) || [];
    
    let totalIncome = 0;
    let totalExpense = 0;
    
    gelirGider.forEach(item => {
        const tutar = parseFloat(item.tutar) || 0;
        if (item.tur === 'Gelir') {
            totalIncome += tutar;
        } else if (item.tur === 'Gider') {
            totalExpense += tutar;
        }
    });
    
    return { totalIncome, totalExpense };
}


document.addEventListener('DOMContentLoaded', function() {
    const aktifKullanici = localStorage.getItem('aktifKullanici');
    if (aktifKullanici) {
        try {
            const veri = JSON.parse(localStorage.getItem(aktifKullanici));
            const isim = veri.adsoyad ? veri.adsoyad.split(' ')[0] : aktifKullanici;
            const userNameEl = document.getElementById('userName');
            const userAvatarEl = document.querySelector('.user-avatar');
            if (userNameEl) userNameEl.innerText = isim;
            if (userAvatarEl) userAvatarEl.innerText = isim.charAt(0).toUpperCase();
        } catch (error) {
            console.warn('Kullanıcı verisi parse edilemedi:', error);
            const userNameEl = document.getElementById('userName');
            const userAvatarEl = document.querySelector('.user-avatar');
            if (userNameEl) userNameEl.innerText = aktifKullanici;
            if (userAvatarEl) userAvatarEl.innerText = aktifKullanici.charAt(0).toUpperCase();
        }
    }
    
    const firmalar = JSON.parse(localStorage.getItem('firmalar')) || [];
    const ziyaretler = JSON.parse(localStorage.getItem('ziyaretler')) || [];
    const { totalIncome, totalExpense } = calculateFinancials();
    

    const gorusmeYapilanFirmalar = new Set();
    ziyaretler.forEach(ziyaret => {
        if (ziyaret.durum === 'Tamamlandı') {
            gorusmeYapilanFirmalar.add(ziyaret.firma);
        }
    });
    
    document.getElementById('totalFirms').textContent = firmalar.length;
    document.getElementById('totalMeetings').textContent = gorusmeYapilanFirmalar.size;
    document.getElementById('totalIncome').textContent = totalIncome.toLocaleString('tr-TR') + ' ₺';
    document.getElementById('totalExpense').textContent = totalExpense.toLocaleString('tr-TR') + ' ₺';
    
    loadRecentMeetings();
});

document.addEventListener('click', function(event) {
    const sidebar = document.getElementById('sidebar');
    const hamburger = document.querySelector('.hamburger');
    
    if (!sidebar.contains(event.target) && !hamburger.contains(event.target)) {
        sidebar.classList.remove('open');
    }
});

function globalSearch() {
    const searchTerm = document.querySelector('.search-input').value.toLowerCase().trim();
    const tableTitle = document.getElementById('tableTitle');
    
    if (!searchTerm) {
        tableTitle.innerHTML = '🏢 Son Eklenen Firmalar';
        loadRecentMeetings();
        return;
    }
    
    tableTitle.innerHTML = '🔍 Arama Sonuçları';
    
    const firmalar = JSON.parse(localStorage.getItem('firmalar')) || [];
    const ziyaretler = JSON.parse(localStorage.getItem('ziyaretler')) || [];
    const gelirGider = JSON.parse(localStorage.getItem('gelirGider')) || [];
    const tbody = document.querySelector('#recentMeetings');
    

    
    let results = [];
    

    firmalar.forEach(firma => {
        if (firma.firmaAdi.toLowerCase().includes(searchTerm) || 
            (firma.yetkiliKisi && firma.yetkiliKisi.toLowerCase().includes(searchTerm)) ||
            firma.sektor.toLowerCase().includes(searchTerm)) {
            results.push({
                type: 'Firma',
                name: firma.firmaAdi,
                detail: firma.yetkiliKisi || '-',
                status: 'active'
            });
        }
    });
    

    ziyaretler.forEach(ziyaret => {
        if (ziyaret.firma.toLowerCase().includes(searchTerm) ||
            ziyaret.ziyaretci.toLowerCase().includes(searchTerm) ||
            ziyaret.amac.toLowerCase().includes(searchTerm)) {
            let statusClass = 'ziyaret-edilmedi';
            let durumText = 'Ziyaret Edilmedi';
            
            if (ziyaret.durum === 'Tamamlandı') {
                statusClass = 'görüşme-yapılan';
                durumText = 'Görüşme Yapılan';
            } else if (ziyaret.durum === 'Planlandı') {
                statusClass = 'planlandı';
                durumText = 'Planlandı';
            }
            
            results.push({
                type: durumText,
                name: ziyaret.firma,
                detail: ziyaret.ziyaretci,
                status: statusClass,
                date: ziyaret.tarih
            });
        }
    });
    

    gelirGider.forEach(kayit => {
        if (kayit.aciklama.toLowerCase().includes(searchTerm)) {
            const statusClass = kayit.tur === 'Gelir' ? 'completed' : 'cancelled';
            results.push({
                type: kayit.tur,
                name: kayit.aciklama,
                detail: kayit.tutar + ' ₺',
                status: statusClass,
                date: kayit.tarih
            });
        }
    });
    
    tbody.innerHTML = '';
    
    if (results.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; color: #666;">Arama sonucu bulunamadı</td></tr>';
        return;
    }
    
    results.slice(0, 10).forEach(result => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${result.date || '-'}</td>
            <td>${result.name}</td>
            <td>${result.detail}</td>
            <td><span class="status ${result.status}">${result.type}</span></td>
        `;
        tbody.appendChild(row);
    });
}

document.querySelector('.search-btn').addEventListener('click', globalSearch);
document.querySelector('.search-input').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') globalSearch();
});
document.querySelector('.search-input').addEventListener('input', function(e) {
    if (e.target.value === '') {
        loadRecentMeetings();
        hideSearchSuggestions();
    } else {
        showSearchSuggestions(e.target.value);
    }
});

function showSearchSuggestions(searchTerm) {
    const firmalar = JSON.parse(localStorage.getItem('firmalar')) || [];
    const ziyaretler = JSON.parse(localStorage.getItem('ziyaretler')) || [];
    
    let suggestions = [];
    
    firmalar.forEach(firma => {
        if (firma.firmaAdi.toLowerCase().includes(searchTerm.toLowerCase())) {
            suggestions.push(firma.firmaAdi);
        }
    });
    
    ziyaretler.forEach(ziyaret => {
        if (ziyaret.firma.toLowerCase().includes(searchTerm.toLowerCase()) && !suggestions.includes(ziyaret.firma)) {
            suggestions.push(ziyaret.firma);
        }
        if (ziyaret.ziyaretci.toLowerCase().includes(searchTerm.toLowerCase()) && !suggestions.includes(ziyaret.ziyaretci)) {
            suggestions.push(ziyaret.ziyaretci);
        }
    });
    
    suggestions = suggestions.slice(0, 5);
    
    let suggestionBox = document.getElementById('searchSuggestions');
    if (!suggestionBox) {
        suggestionBox = document.createElement('div');
        suggestionBox.id = 'searchSuggestions';
        suggestionBox.style.cssText = `
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: white;
            border: 1px solid #ddd;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
            z-index: 1000;
            max-height: 200px;
            overflow-y: auto;
        `;
        document.querySelector('.search-container').style.position = 'relative';
        document.querySelector('.search-container').appendChild(suggestionBox);
    }
    
    if (suggestions.length === 0) {
        suggestionBox.style.display = 'none';
        return;
    }
    
    suggestionBox.innerHTML = '';
    suggestionBox.style.display = 'block';
    
    suggestions.forEach(suggestion => {
        const item = document.createElement('div');
        item.style.cssText = `
            padding: 10px 15px;
            cursor: pointer;
            border-bottom: 1px solid #eee;
            font-size: 14px;
        `;
        item.textContent = suggestion;
        item.addEventListener('mouseenter', () => item.style.background = '#f5f5f5');
        item.addEventListener('mouseleave', () => item.style.background = 'white');
        item.addEventListener('click', () => {
            document.querySelector('.search-input').value = suggestion;
            hideSearchSuggestions();
            globalSearch();
        });
        suggestionBox.appendChild(item);
    });
}

function hideSearchSuggestions() {
    const suggestionBox = document.getElementById('searchSuggestions');
    if (suggestionBox) {
        suggestionBox.style.display = 'none';
    }
}

document.addEventListener('click', function(e) {
    const searchContainer = document.querySelector('.search-container');
    if (searchContainer && !searchContainer.contains(e.target)) {
        hideSearchSuggestions();
    }
});



