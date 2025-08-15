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
    setupForm();
});

function setupForm() {
    document.getElementById('passwordForm').addEventListener('submit', function(e) {
        e.preventDefault();
        changePassword();
    });
    
    document.getElementById('newPassword').addEventListener('input', function() {
        checkPasswordRequirements(this.value);
        checkPasswordMatch();
    });
    
    document.getElementById('confirmPassword').addEventListener('input', function() {
        checkPasswordMatch();
    });
}

function checkPasswordRequirements(password) {
    const lengthReq = document.getElementById('lengthReq');
    const upperReq = document.getElementById('upperReq');
    const lowerReq = document.getElementById('lowerReq');
    const numberReq = document.getElementById('numberReq');
    const passwordCheck = document.getElementById('passwordCheck');
    
    if (password.length >= 8) {
        lengthReq.style.color = '#28a745';
        lengthReq.innerHTML = '✓ En az 8 karakter';
    } else {
        lengthReq.style.color = '#dc3545';
        lengthReq.innerHTML = '• En az 8 karakter';
    }
    
    if (/[A-Z]/.test(password)) {
        upperReq.style.color = '#28a745';
        upperReq.innerHTML = '✓ En az 1 büyük harf';
    } else {
        upperReq.style.color = '#dc3545';
        upperReq.innerHTML = '• En az 1 büyük harf';
    }
    
    if (/[a-z]/.test(password)) {
        lowerReq.style.color = '#28a745';
        lowerReq.innerHTML = '✓ En az 1 küçük harf';
    } else {
        lowerReq.style.color = '#dc3545';
        lowerReq.innerHTML = '• En az 1 küçük harf';
    }
    
    if (/\d/.test(password)) {
        numberReq.style.color = '#28a745';
        numberReq.innerHTML = '✓ En az 1 rakam';
    } else {
        numberReq.style.color = '#dc3545';
        numberReq.innerHTML = '• En az 1 rakam';
    }
    
    if (isStrongPassword(password)) {
        passwordCheck.style.display = 'block';
    } else {
        passwordCheck.style.display = 'none';
    }
}

function checkPasswordMatch() {
    const password = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const matchReq = document.getElementById('matchReq');
    const confirmCheck = document.getElementById('confirmCheck');
    
    if (confirmPassword.length > 0) {
        if (password === confirmPassword) {
            matchReq.style.color = '#28a745';
            matchReq.innerHTML = '✓ Şifreler aynı';
            confirmCheck.style.display = 'block';
        } else {
            matchReq.style.color = '#dc3545';
            matchReq.innerHTML = '• Şifreler aynı olmalı';
            confirmCheck.style.display = 'none';
        }
    } else {
        matchReq.style.color = '#dc3545';
        matchReq.innerHTML = '• Şifreler aynı olmalı';
        confirmCheck.style.display = 'none';
    }
}

function changePassword() {
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    const aktifKullanici = localStorage.getItem('aktifKullanici');
    let storedPassword = 'admin123';
    
    if (aktifKullanici === 'admin') {
        storedPassword = '123';
    } else if (aktifKullanici) {
        try {
            const userData = JSON.parse(localStorage.getItem(aktifKullanici));
            if (userData && userData.sifre) {
                storedPassword = userData.sifre;
            }
        } catch {}
    }
    
    if (currentPassword !== storedPassword) {
        alert('Mevcut şifreniz yanlış!');
        return;
    }
    
    if (newPassword !== confirmPassword) {
        alert('Yeni şifreler eşleşmiyor!');
        return;
    }
    
    if (!isStrongPassword(newPassword)) {
        alert('Şifre gereksinimleri karşılanmıyor! Lütfen en az 8 karakter, 1 büyük harf, 1 küçük harf ve 1 rakam içeren bir şifre girin.');
        return;
    }
    
    if (currentPassword === newPassword) {
        alert('Yeni şifre mevcut şifre ile aynı olamaz!');
        return;
    }
    
    if (aktifKullanici === 'admin') {
        localStorage.setItem('adminPassword', newPassword);
    } else if (aktifKullanici) {
        try {
            const userData = JSON.parse(localStorage.getItem(aktifKullanici));
            if (userData) {
                userData.sifre = newPassword;
                localStorage.setItem(aktifKullanici, JSON.stringify(userData));
            }
        } catch {}
    }
    
    document.getElementById('passwordForm').reset();
    
    alert('Şifreniz başarıyla değiştirildi! Güvenliğiniz için bu bilgiyi kimseyle paylaşmayın.');
    
    setTimeout(() => {
        window.location.href = 'anasayfa.html';
    }, 1500);
}

function isStrongPassword(password) {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    
    return password.length >= minLength && hasUpperCase && hasLowerCase && hasNumbers;
}

function toggleMenu() {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
        sidebar.classList.toggle('open');
    }
}

function toggleUserMenu() {
    const dropdown = document.getElementById('userDropdown');
    dropdown.classList.toggle('show');
}

document.addEventListener('click', function(event) {
    const userDropdown = document.getElementById('userDropdown');
    const userProfile = document.querySelector('.user-profile');
    
    if (userProfile && !userProfile.contains(event.target)) {
        userDropdown.classList.remove('show');
    }
});