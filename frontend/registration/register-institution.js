// Registration Portal JavaScript - EduChain
// Handles form submission, file upload, MetaMask integration, and Firebase + Cloudinary

console.log('🚀 Registration Portal Loading...');

// ===========================================
// FIREBASE CONFIGURATION (Firestore only)
// ===========================================

const firebaseConfig = {
    apiKey: "YOUR_FIREBASE_API_KEY_HERE",
    authDomain: "educhain-8c391.firebaseapp.com",
    projectId: "educhain-8c391",
    storageBucket: "educhain-8c391.firebasestorage.app",
    messagingSenderId: "572463781189",
    appId: "1:572463781189:web:c7c9e72d5527d6b6519a2c"
};

// ===========================================
// CLOUDINARY CONFIGURATION
// ===========================================

const CLOUDINARY_CONFIG = {
    cloudName: 'dkhpw4732',
    uploadPreset: 'educhain_public' // NEW PRESET - fresh and clean!
};

// Initialize Firebase (Firestore only - no Storage needed!)
let db = null;
let firebaseInitialized = false;

function initFirebase() {
    try {
        firebase.initializeApp(firebaseConfig);
        db = firebase.firestore();
        firebaseInitialized = true;
        console.log('✅ Firebase Firestore initialized successfully');
        return true;
    } catch (error) {
        console.error('❌ Firebase initialization error:', error);
        return false;
    }
}

function checkCloudinaryConfig() {
    console.log('✅ Cloudinary configured:', CLOUDINARY_CONFIG.cloudName);
    return true;
}

// ===========================================
// GLOBAL VARIABLES
// ===========================================

let selectedFile = null;
let walletConnected = false;
let connectedAddress = null;

// ===========================================
// INITIALIZATION
// ===========================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('📝 Registration Form Ready');
    
    // Initialize Firebase (Firestore only)
    initFirebase();
    
    // Check Cloudinary config
    checkCloudinaryConfig();
    
    // Setup event listeners
    setupFormListeners();
    setupFileUpload();
    setupMetaMaskConnection();
    
    // Check if MetaMask is installed
    checkMetaMaskInstalled();
});

// ===========================================
// FORM EVENT LISTENERS
// ===========================================

function setupFormListeners() {
    const form = document.getElementById('registrationForm');
    
    if (form) {
        form.addEventListener('submit', handleFormSubmit);
        console.log('✅ Form listeners attached');
    }
    
    // Real-time wallet address validation
    const walletInput = document.getElementById('walletAddress');
    if (walletInput) {
        walletInput.addEventListener('input', validateWalletAddress);
    }
    
    // Email validation
    const emailInput = document.getElementById('contactEmail');
    if (emailInput) {
        emailInput.addEventListener('blur', validateEmail);
    }
}

// ===========================================
// FORM VALIDATION
// ===========================================

function validateWalletAddress(e) {
    const address = e.target.value.trim();
    const isValid = /^0x[a-fA-F0-9]{40}$/.test(address);
    
    if (address && !isValid) {
        e.target.style.borderColor = '#ef4444';
    } else if (address && isValid) {
        e.target.style.borderColor = '#10b981';
    } else {
        e.target.style.borderColor = '';
    }
}

function validateEmail(e) {
    const email = e.target.value.trim();
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    
    if (email && !isValid) {
        e.target.style.borderColor = '#ef4444';
    } else if (email && isValid) {
        e.target.style.borderColor = '#10b981';
    } else {
        e.target.style.borderColor = '';
    }
}

// ===========================================
// FILE UPLOAD HANDLING
// ===========================================

function setupFileUpload() {
    const fileInput = document.getElementById('charterDocument');
    const fileUploadArea = document.getElementById('fileUploadArea');
    const filePreview = document.getElementById('filePreview');
    const fileRemove = document.getElementById('fileRemove');
    
    if (!fileInput || !fileUploadArea) return;
    
    // Click to upload
    fileUploadArea.addEventListener('click', (e) => {
        if (e.target !== fileRemove && !e.target.closest('.file-remove')) {
            fileInput.click();
        }
    });
    
    // File selected
    fileInput.addEventListener('change', handleFileSelect);
    
    // Drag and drop
    fileUploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        fileUploadArea.classList.add('dragover');
    });
    
    fileUploadArea.addEventListener('dragleave', () => {
        fileUploadArea.classList.remove('dragover');
    });
    
    fileUploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        fileUploadArea.classList.remove('dragover');
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            fileInput.files = files;
            handleFileSelect({ target: fileInput });
        }
    });
    
    // Remove file
    if (fileRemove) {
        fileRemove.addEventListener('click', (e) => {
            e.stopPropagation();
            removeFile();
        });
    }
    
    console.log('✅ File upload handlers attached');
}

function handleFileSelect(e) {
    const file = e.target.files[0];
    
    if (!file) return;
    
    // Validate file type
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
    if (!allowedTypes.includes(file.type)) {
        alert('Please upload a PDF, JPG, or PNG file');
        return;
    }
    
    // Validate file size (10MB max)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
        alert('File size must be less than 10MB');
        return;
    }
    
    selectedFile = file;
    displayFilePreview(file);
}

function displayFilePreview(file) {
    const uploadContent = document.querySelector('.file-upload-content');
    const filePreview = document.getElementById('filePreview');
    const fileName = document.getElementById('fileName');
    const fileSize = document.getElementById('fileSize');
    
    if (uploadContent) uploadContent.classList.add('hidden');
    if (filePreview) filePreview.classList.remove('hidden');
    
    if (fileName) fileName.textContent = file.name;
    if (fileSize) fileSize.textContent = formatFileSize(file.size);
}

function removeFile() {
    selectedFile = null;
    const fileInput = document.getElementById('charterDocument');
    if (fileInput) fileInput.value = '';
    
    const uploadContent = document.querySelector('.file-upload-content');
    const filePreview = document.getElementById('filePreview');
    
    if (uploadContent) uploadContent.classList.remove('hidden');
    if (filePreview) filePreview.classList.add('hidden');
}

function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

// ===========================================
// METAMASK CONNECTION
// ===========================================

function checkMetaMaskInstalled() {
    if (typeof window.ethereum === 'undefined') {
        const btn = document.getElementById('connectMetaMaskBtn');
        if (btn) {
            btn.innerHTML = `
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
                    <path d="M12 8V12M12 16H12.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                </svg>
                MetaMask Not Installed
            `;
            btn.style.cursor = 'not-allowed';
            btn.style.opacity = '0.6';
        }
    }
}

function setupMetaMaskConnection() {
    const btn = document.getElementById('connectMetaMaskBtn');
    
    if (btn) {
        btn.addEventListener('click', connectMetaMask);
    }
}

async function connectMetaMask() {
    if (typeof window.ethereum === 'undefined') {
        alert('MetaMask is not installed. Please install MetaMask to use this feature.\n\nVisit: https://metamask.io');
        window.open('https://metamask.io', '_blank');
        return;
    }
    
    try {
        console.log('🦊 Connecting to MetaMask...');
        
        const accounts = await window.ethereum.request({ 
            method: 'eth_requestAccounts' 
        });
        
        if (accounts.length === 0) {
            alert('No accounts found in MetaMask');
            return;
        }
        
        connectedAddress = accounts[0];
        walletConnected = true;
        
        // Auto-fill wallet address
        const walletInput = document.getElementById('walletAddress');
        if (walletInput) {
            walletInput.value = connectedAddress;
            walletInput.style.borderColor = '#10b981';
        }
        
        // Update button
        const btn = document.getElementById('connectMetaMaskBtn');
        if (btn) {
            btn.innerHTML = `
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" stroke-width="2"/>
                </svg>
                Connected: ${formatAddress(connectedAddress)}
            `;
            btn.style.borderColor = '#10b981';
            btn.style.background = 'rgba(16, 185, 129, 0.1)';
        }
        
        console.log('✅ MetaMask connected:', connectedAddress);
        
    } catch (error) {
        console.error('❌ MetaMask connection error:', error);
        
        if (error.code === 4001) {
            alert('Connection rejected. Please approve the connection in MetaMask.');
        } else {
            alert('Failed to connect to MetaMask: ' + error.message);
        }
    }
}

function formatAddress(address) {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

// ===========================================
// FORM SUBMISSION
// ===========================================

async function handleFormSubmit(e) {
    e.preventDefault();
    
    console.log('📤 Form submission started');
    
    // Validate form
    const formData = getFormData();
    
    if (!validateFormData(formData)) {
        return;
    }
    
    // Disable submit button
    const submitBtn = document.getElementById('submitBtn');
    const submitBtnText = document.getElementById('submitBtnText');
    const originalText = submitBtnText.textContent;
    
    submitBtn.disabled = true;
    submitBtnText.innerHTML = `
        <div class="spinner"></div>
        Submitting...
    `;
    
    try {
        // Step 1: Upload file to Cloudinary
        console.log('☁️ Uploading charter document to Cloudinary...');
        const fileURL = await uploadFileToFirebaseStorage(selectedFile);
        console.log('✅ File uploaded:', fileURL);
        
        // Step 2: Save application to Firestore
        console.log('💾 Saving application to Firestore...');
        const docId = await saveApplicationToFirestore(formData, fileURL);
        console.log('✅ Application saved with ID:', docId);
        
        // Step 3: Show success modal
        showSuccessModal(formData.contactEmail);
        
        // Reset form
        document.getElementById('registrationForm').reset();
        removeFile();
        
    } catch (error) {
        console.error('❌ Submission error:', error);
        alert('Submission failed: ' + error.message + '\n\nPlease try again or contact support.');
        
    } finally {
        // Re-enable submit button
        submitBtn.disabled = false;
        submitBtnText.textContent = originalText;
    }
}

function getFormData() {
    return {
        institutionName: document.getElementById('institutionName').value.trim(),
        registrationNumber: document.getElementById('registrationNumber').value.trim(),
        country: document.getElementById('country').value,
        website: document.getElementById('website').value.trim() || null,
        contactEmail: document.getElementById('contactEmail').value.trim(),
        phoneNumber: document.getElementById('phoneNumber').value.trim() || null,
        contactPerson: document.getElementById('contactPerson').value.trim(),
        walletAddress: document.getElementById('walletAddress').value.trim(),
    };
}

function validateFormData(data) {
    // Validate wallet address
    if (!ethers.utils.isAddress(data.walletAddress)) {
        alert('Invalid Ethereum wallet address. Please check and try again.');
        document.getElementById('walletAddress').focus();
        return false;
    }
    
    // Validate email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.contactEmail)) {
        alert('Invalid email address. Please check and try again.');
        document.getElementById('contactEmail').focus();
        return false;
    }
    
    // Validate file (required)
    if (!selectedFile) {
        alert('Please upload your charter/registration document.');
        document.getElementById('charterDocument').focus();
        return false;
    }
    
    // Validate agreement
    if (!document.getElementById('agreement').checked) {
        alert('Please confirm that all information is accurate.');
        document.getElementById('agreement').focus();
        return false;
    }
    
    return true;
}

// ===========================================
// CLOUDINARY FILE UPLOAD
// ===========================================

async function uploadFileToFirebaseStorage(file) {
    try {
        // Create unique filename
        const timestamp = Date.now();
        const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
        const fileName = `${timestamp}_${sanitizedName}`;
        
        // Create storage reference
        const storage = firebase.storage();
        const storageRef = storage.ref();
        const fileRef = storageRef.child(`charter_documents/${fileName}`);
        
        console.log('📤 Uploading charter document to Firebase Storage...');
        console.log('📁 Path:', `charter_documents/${fileName}`);
        
        // Upload file with metadata
        const metadata = {
            contentType: file.type,
            customMetadata: {
                'uploadedAt': new Date().toISOString(),
                'originalName': file.name
            }
        };
        
        const uploadTask = await fileRef.put(file, metadata);
        
        // Get download URL (this is PUBLIC and will work!)
        const downloadURL = await uploadTask.ref.getDownloadURL();
        
        console.log('✅ Uploaded to Firebase Storage successfully!');
        console.log('🔗 Download URL:', downloadURL);
        
        return downloadURL;
        
    } catch (error) {
        console.error('❌ Firebase Storage upload error:', error);
        throw new Error('File upload failed: ' + error.message);
    }
}

// ===========================================
// FIRESTORE OPERATIONS
// ===========================================

async function saveApplicationToFirestore(formData, fileURL) {
    if (!db) {
        throw new Error('Firestore not initialized');
    }
    
    const applicationData = {
        // Institution Info
        institutionName: formData.institutionName,
        registrationNumber: formData.registrationNumber,
        country: formData.country,
        website: formData.website,
        
        // Contact Info
        contactEmail: formData.contactEmail,
        phoneNumber: formData.phoneNumber,
        contactPerson: formData.contactPerson,
        
        // Blockchain Info
        walletAddress: formData.walletAddress,
        
        // Document (Cloudinary URL)
        charterDocumentURL: fileURL,
        
        // Status
        status: 'PENDING',
        submittedAt: firebase.firestore.FieldValue.serverTimestamp(),
        
        // Approval fields (null initially)
        approvedAt: null,
        approvedBy: null,
        txHash: null,
        blockNumber: null,
        
        // Rejection fields (null initially)
        rejectedAt: null,
        rejectedBy: null,
        rejectionReason: null,
        
        // Metadata
        userAgent: navigator.userAgent,
        submittedFrom: 'registration_portal'
    };
    
    // Add to Firestore
    const docRef = await db.collection('requests').add(applicationData);
    
    console.log('📄 Application saved to Firestore:', docRef.id);
    
    return docRef.id;
}

// ===========================================
// SUCCESS MODAL
// ===========================================

function showSuccessModal(email) {
    const modal = document.getElementById('successModal');
    const emailSpan = document.getElementById('submittedEmail');
    
    if (emailSpan) {
        emailSpan.textContent = email;
    }
    
    if (modal) {
        modal.classList.remove('hidden');
    }
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    console.log('✅ Success modal displayed');
}

// Close modal when clicking outside
document.addEventListener('click', (e) => {
    const modal = document.getElementById('successModal');
    if (e.target === modal) {
        modal.classList.add('hidden');
    }
});

// ===========================================
// UTILITY FUNCTIONS
// ===========================================

function showNotification(message, type = 'info') {
    // Simple notification (you can enhance this)
    alert(message);
}

// ===========================================
// ERROR HANDLING
// ===========================================

window.addEventListener('error', (e) => {
    console.error('❌ JavaScript Error:', e.message);
});


console.log('✅ Registration Portal JavaScript Loaded');
