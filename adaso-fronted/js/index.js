const showForm = (tab) => {
            document.getElementById("girisForm").classList.remove("active");
            document.getElementById("kayitForm").classList.remove("active");
            document.getElementById("girisTab").classList.remove("active");
            document.getElementById("kayitTab").classList.remove("active");


            document.getElementById(tab+"Form").classList.add("active");
            document.getElementById(tab+"Tab").classList.add("active");
        };
        const kayitOl = () => {
            const adsoyad = document.getElementById("kayitAdSoyad").value.trim();
            const email = document.getElementById("kayitEmail").value.trim();
            const kullanici = document.getElementById("kayitKullanici").value.trim();
            const sifre = document.getElementById("kayitSifre").value;
            const sifre2 = document.getElementById("kayitSifre2").value;
            const mesaj = document.getElementById("kayitMesaj");

            if (!adsoyad || !email || !kullanici || !sifre || !sifre2) {
                mesaj.innerText = "⚠️ Tüm Alanları Doldurun.";
                return;
            }
            if (!email.includes("@") || !email.includes(".")) {
                mesaj.innerText = "❌ Geçerli Bir E-posta Girin.";
                return;
            }

            if (sifre !== sifre2 ) {
                mesaj.innerText = "❌ Şifreler Uyuşmuyor!"
                return;
            }
            
            if (sifre.length < 6) {
                mesaj.innerText = "⚠️ Şifre en az 6 karakter olmalıdır!";
                return;
            }
            const bilgiler = { adsoyad, email, sifre};
            localStorage.setItem(kullanici, JSON.stringify(bilgiler));
            mesaj.innerText = "✅ Kayıt Başarılı";
            
            setTimeout(() => {
                document.getElementById('kayitAdSoyad').value = '';
                document.getElementById('kayitEmail').value = '';
                document.getElementById('kayitKullanici').value = '';
                document.getElementById('kayitSifre').value = '';
                document.getElementById('kayitSifre2').value = '';
                showForm('giris');
                document.getElementById('girisKullanici').value = kullanici;
                mesaj.innerText = '';
            }, 1500);
        };


        const girisYap = () => {
            const girilen = document.getElementById("girisKullanici").value.trim();
            const sifre = document.getElementById("girisSifre").value;
            const mesaj = document.getElementById("girisMesaj");
            const hatirla = document.getElementById("hatirlaCheckbox").checked;

            if (girilen === "admin" && sifre === "123") {
                mesaj.innerText = "✅ Giriş Başarılı!";
                localStorage.setItem("aktifKullanici", "admin");
                
                if (hatirla) {
                    localStorage.setItem("hatirlaKullanici", girilen);
                }
                
                setTimeout(() => {
                    window.location.href = 'anasayfa.html';
                }, 500);
                return;
            }

            let bulundu = false;
            for(let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key === "aktifKullanici" || key === "hatirlaKullanici") continue;

                try {
                    const veri = JSON.parse(localStorage.getItem(key));
                    if ((key === girilen || veri.email === girilen) && veri.sifre === sifre) {
                        mesaj.innerText = "✅ Giriş Başarılı!";
                        localStorage.setItem("aktifKullanici", key);

                        if (hatirla) {
                            localStorage.setItem("hatirlaKullanici", girilen);
                        } else {
                            localStorage.removeItem("hatirlaKullanici");
                        }

                        setTimeout(() => {
                            window.location.href = 'anasayfa.html';
                        }, 500);
                        bulundu = true;
                        break;
                    }
                } catch {}
            }

            if (!bulundu) {
                mesaj.innerText = "❌ Kullanıcı Adı/E-posta Veya Şifre Hatalı!";
            }
        };
        const sifreUnuttumAc = () => {
            document.getElementById("sifreUnuttumModal").style.display = "block";
        };

        const sifreUnuttumKapat = () => {
            document.getElementById("sifreUnuttumModal").style.display = "none";
            document.getElementById("sifreUnuttumKullanici").value = "";
            document.getElementById("yeniSifre").value = "";
            document.getElementById("yeniSifre2").value = "";
            document.getElementById("sifreUnuttumMesaj").innerText = "";
            document.getElementById("yeniSifreAlani").style.display = "none";
            document.getElementById("sifreSifirlaBtn").style.display = "block";
        };

        let bulunanKullanici = null;

        const sifreSifirla = () => {
            const girilen = document.getElementById("sifreUnuttumKullanici").value.trim();
            const mesaj = document.getElementById("sifreUnuttumMesaj");

            if (!girilen) {
                mesaj.innerText = "⚠️ Kullanıcı adı veya e-posta giriniz.";
                mesaj.style.color = "#dc3545";
                return;
            }

            let bulundu = false;
            for(let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key === "aktifKullanici" || key === "hatirlaKullanici") continue;

                try {
                    const veri = JSON.parse(localStorage.getItem(key));
                    if (key === girilen || veri.email === girilen) {
                        bulunanKullanici = key;
                        mesaj.innerText = "✅ Kullanıcı bulundu! Yeni şifrenizi belirleyin.";
                        mesaj.style.color = "#28a745";
                        document.getElementById("yeniSifreAlani").style.display = "block";
                        document.getElementById("sifreSifirlaBtn").style.display = "none";
                        bulundu = true;
                        break;
                    }
                } catch {}
            }

            if (!bulundu) {
                mesaj.innerText = "❌ Kullanıcı bulunamadı!";
                mesaj.style.color = "#dc3545";
            }
        };

        const sifreGuncelle = () => {
            const yeniSifre = document.getElementById("yeniSifre").value;
            const yeniSifre2 = document.getElementById("yeniSifre2").value;
            const mesaj = document.getElementById("sifreUnuttumMesaj");

            if (!yeniSifre || !yeniSifre2) {
                mesaj.innerText = "⚠️ Tüm alanları doldurun.";
                mesaj.style.color = "#dc3545";
                return;
            }

            if (yeniSifre !== yeniSifre2) {
                mesaj.innerText = "❌ Şifreler uyuşmuyor!";
                mesaj.style.color = "#dc3545";
                return;
            }

            if (yeniSifre.length < 6) {
                mesaj.innerText = "⚠️ Şifre en az 6 karakter olmalıdır.";
                mesaj.style.color = "#dc3545";
                return;
            }

            try {
                const veri = JSON.parse(localStorage.getItem(bulunanKullanici));
                veri.sifre = yeniSifre;
                localStorage.setItem(bulunanKullanici, JSON.stringify(veri));
                mesaj.innerText = "✅ Şifreniz başarıyla güncellendi!";
                mesaj.style.color = "#28a745";
                
                setTimeout(() => {
                    sifreUnuttumKapat();
                }, 2000);
            } catch {
                mesaj.innerText = "❌ Bir hata oluştu!";
                mesaj.style.color = "#dc3545";
            }
        };

        document.addEventListener('DOMContentLoaded', function() {
            const hatirla = localStorage.getItem("hatirlaKullanici");
            if(hatirla) {
                document.getElementById("girisKullanici").value = hatirla;
                document.getElementById("hatirlaCheckbox").checked = true;
            }

            window.onclick = (event) => {
                const modal = document.getElementById("sifreUnuttumModal");
                if (event.target === modal) {
                    sifreUnuttumKapat();
                }
            };
        });

        function checkPasswordStrength() {
            const password = document.getElementById('kayitSifre').value;
            
            const lengthReq = document.getElementById('req-length');
            if (password.length >= 6) {
                lengthReq.classList.add('valid');
            } else {
                lengthReq.classList.remove('valid');
            }
            
            const upperReq = document.getElementById('req-upper');
            if (password.match(/[A-Z]/)) {
                upperReq.classList.add('valid');
            } else {
                upperReq.classList.remove('valid');
            }
            
            const lowerReq = document.getElementById('req-lower');
            if (password.match(/[a-z]/)) {
                lowerReq.classList.add('valid');
            } else {
                lowerReq.classList.remove('valid');
            }
            
            const numberReq = document.getElementById('req-number');
            if (password.match(/[0-9]/)) {
                numberReq.classList.add('valid');
            } else {
                numberReq.classList.remove('valid');
            }
            
            checkPasswordMatch();
        }
        
        function checkPasswordMatch() {
            const password = document.getElementById('kayitSifre').value;
            const password2 = document.getElementById('kayitSifre2').value;
            const matchReq = document.getElementById('req-match');
            
            if (password2 && password === password2) {
                matchReq.classList.add('valid');
            } else {
                matchReq.classList.remove('valid');
            }
        }
        
        function checkModalPasswordStrength() {
            const password = document.getElementById('yeniSifre').value;
            

            const lengthReq = document.getElementById('modal-req-length');
            if (password.length >= 6) {
                lengthReq.classList.add('valid');
            } else {
                lengthReq.classList.remove('valid');
            }
            

            const upperReq = document.getElementById('modal-req-upper');
            if (password.match(/[A-Z]/)) {
                upperReq.classList.add('valid');
            } else {
                upperReq.classList.remove('valid');
            }
            

            const lowerReq = document.getElementById('modal-req-lower');
            if (password.match(/[a-z]/)) {
                lowerReq.classList.add('valid');
            } else {
                lowerReq.classList.remove('valid');
            }
            

            const numberReq = document.getElementById('modal-req-number');
            if (password.match(/[0-9]/)) {
                numberReq.classList.add('valid');
            } else {
                numberReq.classList.remove('valid');
            }
            
            checkModalPasswordMatch();
        }
        
        function checkModalPasswordMatch() {
            const password = document.getElementById('yeniSifre').value;
            const password2 = document.getElementById('yeniSifre2').value;
            const matchReq = document.getElementById('modal-req-match');
            
            if (password2 && password === password2) {
                matchReq.classList.add('valid');
            } else {
                matchReq.classList.remove('valid');
            }
        }



 