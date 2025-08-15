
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

document.addEventListener('DOMContentLoaded', function() {
    const aktifKullanici = localStorage.getItem('aktifKullanici');
    if (aktifKullanici) {
        try {
            const kullaniciVeri = JSON.parse(localStorage.getItem(aktifKullanici));
            if (kullaniciVeri) {
                const isim = kullaniciVeri.adsoyad ? kullaniciVeri.adsoyad.split(' ')[0] : aktifKullanici;
                document.getElementById('userName').innerText = isim;
                document.querySelector('.user-avatar').innerText = isim.charAt(0).toUpperCase();
            }
        } catch (error) {
            document.getElementById('userName').innerText = aktifKullanici;
            document.querySelector('.user-avatar').innerText = aktifKullanici.charAt(0).toUpperCase();
        }
    }
});