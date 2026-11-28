const DEFAULT_AVATAR = "defaultprofile.jpg";
const STORAGE_KEY = "klaede_user_profile";

// Ambil data dari Web Storage (null jika belum pernah dibuat)
function getProfileData() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : null;
}

// Ubah format YYYY-MM-DD menjadi "17 August 2006"
function formatDateEnglish(dateStr) {
  if (!dateStr) return "-";
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  return `${parseInt(parts[2], 10)} ${months[parseInt(parts[1], 10) - 1]} ${parts[0]}`;
}

// ================= 1. HALAMAN PROFILE (profile.html) =================
const dispNama = document.getElementById("dispNama");
if (dispNama) {
  const data = getProfileData();
  const btnEdit = document.getElementById("btnEditProfile");
  const dispAvatar = document.getElementById("dispAvatar");
  const resetBtn = document.getElementById("resetAccountBtn");

  if (data) {
    // Sudah punya profil di localStorage
    const fullName = `${data.firstName} ${data.lastName}`.trim();
    dispNama.textContent = fullName || "-";
    document.getElementById("dispTgl").textContent = formatDateEnglish(data.tanggalLahir);
    document.getElementById("dispGender").textContent = data.gender || "-";
    document.getElementById("dispHp").textContent = data.noHp || "-";
    document.getElementById("dispEmail").textContent = data.email || "-";

    if (data.avatar) {
      dispAvatar.src = data.avatar;
    }
    btnEdit.textContent = "Edit Profile";
    if (resetBtn) resetBtn.style.display = "inline-block";
  } else {
    // Kondisi awal: kosong (belum ada profil)
    dispAvatar.src = DEFAULT_AVATAR;
    btnEdit.textContent = "Create Profile";
    if (resetBtn) resetBtn.style.display = "none";
  }

  // Hapus data dari Web Storage jika tombol Logout diklik
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      if (confirm("Logout and clear profile data from this browser?")) {
        localStorage.removeItem(STORAGE_KEY);
        window.location.reload();
      }
    });
  }
}

// ================= 2. HALAMAN CREATE / EDIT PROFILE (ubah_profile.html) =================
const editForm = document.getElementById("editProfileForm");
if (editForm) {
  const existingData = getProfileData();
  const previewAvatar = document.getElementById("previewAvatar");
  const uploadInput = document.getElementById("uploadFoto");
  const formTitle = document.getElementById("formPageTitle");

  let currentAvatarBase64 = existingData && existingData.avatar ? existingData.avatar : DEFAULT_AVATAR;

  if (existingData) {
    formTitle.textContent = "Edit Profile";
    document.getElementById("firstName").value = existingData.firstName || "";
    document.getElementById("lastName").value = existingData.lastName || "";
    document.getElementById("tanggalLahir").value = existingData.tanggalLahir || "";
    document.getElementById("noHp").value = existingData.noHp || "";
    document.getElementById("email").value = existingData.email || "";
    previewAvatar.src = currentAvatarBase64;

    const genderRadios = document.querySelectorAll('input[name="gender"]');
    genderRadios.forEach((radio) => {
      if (radio.value === existingData.gender) {
        radio.checked = true;
      }
    });
  } else {
    formTitle.textContent = "Create Profile";
    previewAvatar.src = DEFAULT_AVATAR;
  }

  // Pratinjau & baca gambar yang diunggah menjadi Base64
  uploadInput.addEventListener("change", function () {
    const file = this.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
      currentAvatarBase64 = e.target.result;
      previewAvatar.src = currentAvatarBase64;
    };
    reader.readAsDataURL(file);
  });

  // Simpan profil baru ke localStorage
  editForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const selectedGender = document.querySelector('input[name="gender"]:checked').value;

    const profilePayload = {
      firstName: document.getElementById("firstName").value.trim(),
      lastName: document.getElementById("lastName").value.trim(),
      tanggalLahir: document.getElementById("tanggalLahir").value,
      noHp: document.getElementById("noHp").value.trim(),
      email: document.getElementById("email").value.trim(),
      gender: selectedGender,
      avatar: currentAvatarBase64
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profilePayload));
      window.location.href = "profile.html";
    } catch (err) {
      alert("Image file size is too large for browser storage. Please select a smaller image (under 2MB).");
    }
  });
}