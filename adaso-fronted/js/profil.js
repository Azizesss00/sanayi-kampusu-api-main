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
        return false;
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


document.getElementById('profileForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const newFullName = document.getElementById('newFullName').value;
    const newUsername = document.getElementById('newUsername').value;
    const newEmail = document.getElementById('newEmail').value;
    const newPhone = document.getElementById('newPhone').value;
    
    if (newFullName) {
        document.getElementById('currentFullName').textContent = newFullName;
        localStorage.setItem('userFullName', newFullName);
    }
    
    if (newUsername) {
        document.getElementById('currentUsername').textContent = newUsername;
        localStorage.setItem('aktifKullanici', newUsername);
    }
    
    if (newEmail) {
        document.getElementById('currentEmail').textContent = newEmail;
        localStorage.setItem('userEmail', newEmail);
    }
    
    if (newPhone) {
        document.getElementById('currentPhone').textContent = newPhone;
        localStorage.setItem('userPhone', newPhone);
    }
    
    alert('Profil başarıyla güncellendi!');
    
    document.getElementById('profileForm').reset();
    
    setTimeout(() => {
        window.location.href = 'anasayfa.html';
    }, 1000);
});

document.addEventListener('DOMContentLoaded', function() {
    const aktifKullanici = localStorage.getItem('aktifKullanici');
    if (aktifKullanici) {
        try {
            const veri = JSON.parse(localStorage.getItem(aktifKullanici));
            const isim = veri.adsoyad ? veri.adsoyad.split(' ')[0] : aktifKullanici;
            document.getElementById('userName').innerText = isim;
            document.querySelector('.user-avatar').innerText = isim.charAt(0).toUpperCase();
            
            if (veri.adsoyad) document.getElementById('currentFullName').textContent = veri.adsoyad;
            if (veri.email) document.getElementById('currentEmail').textContent = veri.email;
            document.getElementById('currentUsername').textContent = aktifKullanici;
        } catch {
            document.getElementById('userName').innerText = aktifKullanici;
            document.querySelector('.user-avatar').innerText = aktifKullanici.charAt(0).toUpperCase();
            document.getElementById('currentUsername').textContent = aktifKullanici;
        }
    }
});