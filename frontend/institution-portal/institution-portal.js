// Institution Portal JavaScript - EduChain V2
// Complete Certificate Issuance & Management System

console.log('🏛️ Institution Portal Loading...');

// ===========================================
// CONFIGURATION
// ===========================================

// Firebase Configuration
const firebaseConfig = {
    apiKey: "YOUR_FIREBASE_API_KEY_HERE",
    authDomain: "educhain-8c391.firebaseapp.com",
    projectId: "educhain-8c391",
    storageBucket: "educhain-8c391.firebasestorage.app",
    messagingSenderId: "572463781189",
    appId: "1:572463781189:web:c7c9e72d5527d6b6519a2c"
};

// Contract Configuration  
const CONTRACT_ADDRESS = "0x00307feD6fee0A5B17076c0f3d54C55b5B8ca137";

// Cloudinary Configuration
const CLOUDINARY_CONFIG = {
    cloudName: 'dkhpw4732',
    uploadPreset: 'educhain_public'
};

// EmailJS Configuration
const EMAILJS_CONFIG = {
    serviceId: 'service_lrk4fpq',
    templateId: 'template_tykpqwm', // Student certificate template
    publicKey: 'Hk7karleQeOISnpc8'
};

// Verification Portal URL
const VERIFICATION_PORTAL_URL = 'http://127.0.0.1:5500/frontend/verification-portal/index.html';

const SEPOLIA_CHAIN_ID = "0xaa36a7";

// Contract ABI - Complete
const CONTRACT_ABI = [
    {
        "inputs": [{"internalType": "address", "name": "addr", "type": "address"}],
        "name": "isInstitution",
        "outputs": [{"internalType": "bool", "name": "", "type": "bool"}],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [{"internalType": "address", "name": "addr", "type": "address"}],
        "name": "getInstitution",
        "outputs": [
            {"internalType": "string", "name": "name", "type": "string"},
            {"internalType": "string", "name": "metadataURI", "type": "string"},
            {"internalType": "bool", "name": "registered", "type": "bool"}
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {"internalType": "bytes32", "name": "certHash", "type": "bytes32"},
            {"internalType": "address", "name": "studentAddress", "type": "address"},
            {"internalType": "string", "name": "ipfsCID", "type": "string"}
        ],
        "name": "issueCertificate",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            {"internalType": "bytes32", "name": "certHash", "type": "bytes32"},
            {"internalType": "string", "name": "reason", "type": "string"}
        ],
        "name": "revokeCertificate",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [{"internalType": "bytes32", "name": "certHash", "type": "bytes32"}],
        "name": "verifyCertificate",
        "outputs": [
            {"internalType": "bool", "name": "exists", "type": "bool"},
            {"internalType": "bool", "name": "valid", "type": "bool"},
            {"internalType": "address", "name": "issuer", "type": "address"},
            {"internalType": "address", "name": "studentAddress", "type": "address"},
            {"internalType": "uint256", "name": "issuedAt", "type": "uint256"},
            {"internalType": "string", "name": "ipfsCID", "type": "string"}
        ],
        "stateMutability": "view",
        "type": "function"
    }
];

// Global State
let db = null;
let provider = null;
let signer = null;
let contract = null;
let userAddress = null;
let institutionName = '';
let selectedFile = null;
let currentFilter = 'all';
let allCertificates = [];

// ===========================================
// INITIALIZATION
// ===========================================

window.addEventListener('DOMContentLoaded', async () => {
    console.log('📊 Institution Portal Ready');
    
    // Initialize Firebase
    initFirebase();
    
    // Initialize EmailJS
    emailjs.init(EMAILJS_CONFIG.publicKey);
    console.log('✅ EmailJS initialized');
    
    // Setup event listeners
    setupEventListeners();
    
    // Check MetaMask
    checkMetaMaskInstalled();
    
    // Check if already connected
    const accounts = await window.ethereum?.request({ method: 'eth_accounts' }) || [];
    if (accounts.length > 0) {
        await connectWallet();
    }
});

function initFirebase() {
    try {
        firebase.initializeApp(firebaseConfig);
        db = firebase.firestore();
        console.log('✅ Firebase initialized');
    } catch (error) {
        console.error('❌ Firebase error:', error);
    }
}

function setupEventListeners() {
    // Connect button
    const connectBtn = document.getElementById('connectBtn');
    if (connectBtn) {
        connectBtn.addEventListener('click', connectWallet);
    }
    
    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
    
    // File upload
    const fileInput = document.getElementById('certificatePDF');
    if (fileInput) {
        fileInput.addEventListener('change', handleFileSelect);
    }
    
    // Issue form
    const issueForm = document.getElementById('issueForm');
    if (issueForm) {
        issueForm.addEventListener('submit', handleIssueCertificate);
    }
    
    // Search
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', handleSearch);
    }
    
    // Filter tabs
    const filterTabs = document.querySelectorAll('.filter-tab');
    filterTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            filterTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentFilter = tab.dataset.filter;
            filterCertificates();
        });
    });
    
    // Account changes
    if (window.ethereum) {
        window.ethereum.on('accountsChanged', handleAccountsChanged);
        window.ethereum.on('chainChanged', handleChainChanged);
    }
}

// ===========================================
// WALLET CONNECTION
// ===========================================

async function connectWallet() {
    if (typeof window.ethereum === 'undefined') {
        showAlert('MetaMask is not installed!', 'error');
        return;
    }
    
    try {
        console.log('🔌 Connecting to MetaMask...');
        
        provider = new ethers.providers.Web3Provider(window.ethereum);
        await provider.send("eth_requestAccounts", []);
        signer = await provider.getSigner();
        userAddress = await signer.getAddress();
        
        console.log('✅ Connected:', userAddress);
        
        // Check network
        const network = await provider.getNetwork();
        if (network.chainId !== 11155111) {
            await switchToSepolia();
            return;
        }
        
        // Initialize contract
        contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
        
        // Update UI
        document.getElementById('connectBtn').classList.add('hidden');
        document.getElementById('walletDisplay').classList.remove('hidden');
        document.getElementById('logoutBtn').classList.remove('hidden');
        
        // Check if institution is approved
        await checkInstitutionAccess();
        
    } catch (error) {
        console.error('❌ Connection error:', error);
        showAlert('Connection failed: ' + error.message, 'error');
    }
}

async function checkInstitutionAccess() {
    const accessStatus = document.getElementById('accessStatus');
    
    try {
        console.log('🔍 Checking institution status...');
        
        // Check if registered on blockchain
        const isRegistered = await contract.isInstitution(userAddress);
        
        if (!isRegistered) {
            accessStatus.innerHTML = `
                <div class="error-state">
                    <div class="error-icon">
                        <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
                            <circle cx="12" cy="12" r="10" stroke="#ef4444" stroke-width="2"/>
                            <path d="M12 8V12M12 16H12.01" stroke="#ef4444" stroke-width="2" stroke-linecap="round"/>
                        </svg>
                    </div>
                    <h3 style="color: #ef4444; margin-top: 1rem;">Institution Not Approved</h3>
                    <p style="color: #cbd5e1; margin-top: 0.5rem;">
                        Your institution must be approved by the admin before you can issue certificates.
                    </p>
                    <p style="color: #94a3b8; margin-top: 1rem; font-size: 0.9rem;">
                        Wallet: ${formatAddress(userAddress)}
                    </p>
                    <button onclick="window.location.href='../registration/register-institution.html'" 
                            style="margin-top: 1.5rem; padding: 0.75rem 1.5rem; background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%); color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer;">
                        Register Institution
                    </button>
                </div>
            `;
            return;
        }
        
        // Get institution details
        const [name, metadataURI, registered] = await contract.getInstitution(userAddress);
        institutionName = name;
        
        console.log('✅ Institution verified:', name);
        
        // Update UI
        document.getElementById('institutionName').textContent = name;
        document.getElementById('walletAddress').textContent = formatAddress(userAddress);
        
        accessStatus.innerHTML = `
            <div class="success-state">
                <div class="success-icon">
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="10" stroke="#10b981" stroke-width="2"/>
                        <path d="M9 12L11 14L15 10" stroke="#10b981" stroke-width="2" stroke-linecap="round"/>
                    </svg>
                </div>
                <h3 style="color: #10b981; margin-top: 1rem;">Access Granted</h3>
                <p style="color: #cbd5e1; margin-top: 0.5rem;">
                    Welcome, <strong>${name}</strong>! You can now issue and manage certificates.
                </p>
            </div>
        `;
        
        // Show dashboard
        document.getElementById('dashboardSection').classList.remove('hidden');
        
        // Load certificates
        await loadCertificates();
        await updateStats();
        
        showAlert('Welcome, ' + name + '!', 'success');
        
    } catch (error) {
        console.error('❌ Access check error:', error);
        accessStatus.innerHTML = `
            <div class="error-state">
                <div class="error-icon">
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="10" stroke="#ef4444" stroke-width="2"/>
                        <path d="M12 8V12M12 16H12.01" stroke="#ef4444" stroke-width="2" stroke-linecap="round"/>
                    </svg>
                </div>
                <h3 style="color: #ef4444; margin-top: 1rem;">Verification Failed</h3>
                <p style="color: #cbd5e1; margin-top: 0.5rem;">${error.message}</p>
            </div>
        `;
    }
}

// ===========================================
// CERTIFICATE ISSUANCE
// ===========================================

window.openIssueModal = function() {
    document.getElementById('issueModal').classList.remove('hidden');
};

window.closeIssueModal = function() {
    document.getElementById('issueModal').classList.add('hidden');
    document.getElementById('issueForm').reset();
    selectedFile = null;
    document.getElementById('filePreview').classList.add('hidden');
};

function handleFileSelect(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    if (file.type !== 'application/pdf') {
        showAlert('Please select a PDF file', 'error');
        e.target.value = '';
        return;
    }
    
    if (file.size > 10 * 1024 * 1024) {
        showAlert('File size must be less than 10MB', 'error');
        e.target.value = '';
        return;
    }
    
    selectedFile = file;
    
    // Show preview
    const preview = document.getElementById('filePreview');
    preview.innerHTML = `
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="#10b981" stroke-width="2"/>
            <path d="M14 2V8H20" stroke="#10b981" stroke-width="2"/>
        </svg>
        <span>${file.name} (${(file.size / 1024).toFixed(2)} KB)</span>
    `;
    preview.classList.remove('hidden');
}

async function handleIssueCertificate(e) {
    e.preventDefault();
    
    if (!selectedFile) {
        showAlert('Please upload a certificate PDF', 'error');
        return;
    }
    
    const issueBtn = document.getElementById('issueBtn');
    const originalHTML = issueBtn.innerHTML;
    
    try {
        // Disable button
        issueBtn.disabled = true;
        issueBtn.innerHTML = `
            <div class="spinner-large" style="width: 20px; height: 20px; border-width: 2px;"></div>
            Processing...
        `;
        
        // Get form data
        const formData = {
            studentName: document.getElementById('studentName').value.trim(),
            studentAddress: document.getElementById('studentAddress').value.trim(),
            studentEmail: document.getElementById('studentEmail').value.trim(),
            studentId: document.getElementById('studentId').value.trim() || null,
            courseName: document.getElementById('courseName').value.trim(),
            certificateType: document.getElementById('certificateType').value,
            grade: document.getElementById('grade').value.trim(),
            completionDate: document.getElementById('completionDate').value,
            issueDate: new Date().toISOString()
        };
        
        // Validate student address
        if (!ethers.utils.isAddress(formData.studentAddress)) {
            throw new Error('Invalid student wallet address');
        }
        
        console.log('📝 Issuing certificate...', formData);
        
        // Step 1: Generate PDF hash
        showAlert('Generating certificate hash...', 'info');
        const certHash = await generatePDFHash(selectedFile);
        console.log('✅ Certificate hash:', certHash);
        
        // Step 2: Upload PDF to Firebase Storage
        showAlert('Uploading PDF to Firebase Storage...', 'info');
        const pdfUrl = await uploadPDFToFirebaseStorage(selectedFile);
        console.log('✅ PDF uploaded:', pdfUrl);
        
        // Step 3: Issue on blockchain
        showAlert('Registering on blockchain...', 'info');
        const tx = await contract.issueCertificate(
            certHash,
            formData.studentAddress,
            pdfUrl
        );
        
        showAlert('Waiting for blockchain confirmation...', 'info');
        const receipt = await tx.wait();
        console.log('✅ Blockchain confirmed:', receipt.transactionHash);
        
        // Step 4: Generate Verifiable Credential
        const vc = generateVerifiableCredential({
            certHash: certHash,
            studentName: formData.studentName,
            studentAddress: formData.studentAddress,
            studentEmail: formData.studentEmail,
            courseName: formData.courseName,
            certificateType: formData.certificateType,
            grade: formData.grade,
            completionDate: formData.completionDate,
            issueDate: formData.issueDate,
            institutionName: institutionName,
            institutionAddress: userAddress,
            pdfUrl: pdfUrl,
            transactionHash: receipt.transactionHash,
            blockNumber: receipt.blockNumber
        });
        
        console.log('✅ VC generated');
        
        // Step 5: Save to Firestore
        showAlert('Saving certificate data...', 'info');
        const certId = await saveToFirestore({
            certHash: certHash,
            studentName: formData.studentName,
            studentAddress: formData.studentAddress,
            studentEmail: formData.studentEmail,
            studentId: formData.studentId,
            courseName: formData.courseName,
            certificateType: formData.certificateType,
            grade: formData.grade,
            completionDate: formData.completionDate,
            issueDate: formData.issueDate,
            institutionId: userAddress,
            institutionName: institutionName,
            pdfUrl: pdfUrl,
            vcJson: vc,
            transactionHash: receipt.transactionHash,
            blockNumber: receipt.blockNumber,
            gasUsed: receipt.gasUsed.toString(),
            status: 'ISSUED'
        });
        
        console.log('✅ Saved to Firestore:', certId);
        
        // Step 6: Send email to student
        showAlert('Sending email to student...', 'info');
        try {
            await sendCertificateEmail({
                studentName: formData.studentName,
                studentEmail: formData.studentEmail,
                courseName: formData.courseName,
                grade: formData.grade,
                institutionName: institutionName,
                certHash: certHash,  // ← ADDED
                pdfUrl: pdfUrl,
                vcJson: vc,
                transactionHash: receipt.transactionHash,
                verificationUrl: VERIFICATION_PORTAL_URL
            });
            console.log('✅ Email sent');
        } catch (emailError) {
            console.warn('⚠️ Email send failed:', emailError);
            // Don't fail the whole process if email fails
        }
        
        // Success!
        showAlert('🎉 Certificate issued successfully!', 'success');
        
        // Close modal and reload
        closeIssueModal();
        await loadCertificates();
        await updateStats();
        
    } catch (error) {
        console.error('❌ Issuance error:', error);
        showAlert('Issuance failed: ' + error.message, 'error');
    } finally {
        issueBtn.disabled = false;
        issueBtn.innerHTML = originalHTML;
    }
}

// ===========================================
// HASHING UTILITIES
// ===========================================

async function generatePDFHash(file) {
    try {
        const arrayBuffer = await file.arrayBuffer();
        const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        return '0x' + hashHex;
    } catch (error) {
        console.error('Hash generation error:', error);
        throw new Error('Failed to generate certificate hash');
    }
}

// ===========================================
// FIREBASE STORAGE UPLOAD (REPLACES CLOUDINARY)
// ===========================================

async function uploadPDFToFirebaseStorage(file) {
    try {
        // Create unique filename
        const timestamp = Date.now();
        const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
        const fileName = `${timestamp}_${sanitizedName}`;
        
        // Create storage reference
        const storage = firebase.storage();
        const storageRef = storage.ref();
        const fileRef = storageRef.child(`certificates/${userAddress}/${fileName}`);
        
        console.log('📤 Uploading to Firebase Storage...');
        
        // Upload file with metadata
        const metadata = {
            contentType: 'application/pdf',
            customMetadata: {
                'uploadedBy': userAddress,
                'institutionName': institutionName,
                'uploadedAt': new Date().toISOString()
            }
        };
        
        const uploadTask = await fileRef.put(file, metadata);
        
        // Get download URL (this is PUBLIC and will work!)
        const downloadURL = await uploadTask.ref.getDownloadURL();
        
        console.log('✅ Uploaded to Firebase:', downloadURL);
        
        return downloadURL;
        
    } catch (error) {
        console.error('❌ Firebase upload error:', error);
        throw new Error('Failed to upload PDF: ' + error.message);
    }
}

// Legacy Cloudinary function (deprecated - kept for reference)
async function uploadPDFToCloudinary(file) {
    console.warn('⚠️ Cloudinary upload disabled due to access issues');
    throw new Error('Cloudinary upload is disabled. Using Firebase Storage instead.');
}

// ===========================================
// VC GENERATION
// ===========================================

function generateVerifiableCredential(data) {
    return {
        "@context": [
            "https://www.w3.org/2018/credentials/v1",
            "https://www.w3.org/2018/credentials/examples/v1"
        ],
        "id": `urn:uuid:${generateUUID()}`,
        "type": ["VerifiableCredential", "AcademicCredential"],
        "issuer": {
            "id": `did:ethr:sepolia:${data.institutionAddress}`,
            "name": data.institutionName,
            "type": "EducationalInstitution"
        },
        "issuanceDate": data.issueDate,
        "credentialSubject": {
            "id": `did:ethr:sepolia:${data.studentAddress}`,
            "name": data.studentName,
            "walletAddress": data.studentAddress,
            "email": data.studentEmail,
            "achievement": {
                "type": data.certificateType,
                "name": data.courseName,
                "grade": data.grade,
                "completionDate": data.completionDate,
                "issueDate": data.issueDate
            }
        },
        "proof": {
            "type": "EthereumBlockchainProof",
            "created": new Date().toISOString(),
            "proofPurpose": "assertionMethod",
            "verificationMethod": `did:ethr:sepolia:${data.institutionAddress}#controller`,
            "blockchainAnchor": {
                "network": "Sepolia",
                "contractAddress": CONTRACT_ADDRESS,
                "transactionHash": data.transactionHash,
                "blockNumber": data.blockNumber,
                "certificateHash": data.certHash
            },
            "certificateDetails": {
                "pdfHash": data.certHash,
                "pdfUrl": data.pdfUrl,
                "hashAlgorithm": "SHA-256"
            }
        },
        "metadata": {
            "generatedAt": new Date().toISOString(),
            "version": "1.0",
            "platform": "EduChain"
        }
    };
}

function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c == 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

// ===========================================
// FIRESTORE OPERATIONS
// ===========================================

async function saveToFirestore(data) {
    const docRef = await db.collection('certificates').add({
        ...data,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    return docRef.id;
}

async function loadCertificates() {
    if (!db || !userAddress) return;
    
    const certsList = document.getElementById('certificatesList');
    
    try {
        certsList.innerHTML = `
            <div class="loading-state">
                <div class="spinner-large"></div>
                <p>Loading certificates...</p>
            </div>
        `;
        
        const snapshot = await db.collection('certificates')
            .where('institutionId', '==', userAddress)
            .orderBy('createdAt', 'desc')
            .get();
        
        allCertificates = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        
        console.log('📋 Loaded', allCertificates.length, 'certificates');
        
        displayCertificates(allCertificates);
        
    } catch (error) {
        console.error('❌ Error loading certificates:', error);
        certsList.innerHTML = `
            <div style="text-align: center; padding: 3rem; color: #ef4444;">
                <p>Failed to load certificates</p>
                <p style="font-size: 0.9rem; margin-top: 0.5rem;">${error.message}</p>
            </div>
        `;
    }
}

function displayCertificates(certificates) {
    const certsList = document.getElementById('certificatesList');
    
    if (certificates.length === 0) {
        certsList.innerHTML = `
            <div style="text-align: center; padding: 3rem; color: #94a3b8;">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" style="margin: 0 auto 1rem;">
                    <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" stroke-width="2"/>
                    <path d="M14 2V8H20" stroke="currentColor" stroke-width="2"/>
                </svg>
                <p>No certificates found</p>
                <p style="font-size: 0.9rem; margin-top: 0.5rem;">Issue your first certificate to get started!</p>
            </div>
        `;
        return;
    }
    
    let html = '';
    
    certificates.forEach(cert => {
        const statusClass = cert.status === 'ISSUED' ? 'issued' : 'revoked';
        const issueDate = cert.createdAt ? new Date(cert.createdAt.seconds * 1000).toLocaleDateString() : 'Unknown';
        
        html += `
            <div class="certificate-card">
                <div class="cert-header">
                    <div class="cert-info">
                        <h3>${escapeHtml(cert.studentName)}</h3>
                        <p>${formatAddress(cert.studentAddress)}</p>
                    </div>
                    <span class="cert-badge ${statusClass}">${cert.status}</span>
                </div>
                <div class="cert-details">
                    <div class="cert-field">
                        <label>Course</label>
                        <span>${escapeHtml(cert.courseName)}</span>
                    </div>
                    <div class="cert-field">
                        <label>Grade</label>
                        <span>${escapeHtml(cert.grade)}</span>
                    </div>
                    <div class="cert-field">
                        <label>Type</label>
                        <span>${escapeHtml(cert.certificateType)}</span>
                    </div>
                    <div class="cert-field">
                        <label>Issued</label>
                        <span>${issueDate}</span>
                    </div>
                </div>
                <div class="cert-actions">
                    <button class="btn btn-secondary btn-sm" onclick="viewCertificateDetails('${cert.id}')">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                            <path d="M15 12C15 13.6569 13.6569 15 12 15C10.3431 15 9 13.6569 9 12C9 10.3431 10.3431 9 12 9C13.6569 9 15 10.3431 15 12Z" stroke="currentColor" stroke-width="2"/>
                            <path d="M2 12C2 12 5 5 12 5C19 5 22 12 22 12C22 12 19 19 12 19C5 19 2 12 2 12Z" stroke="currentColor" stroke-width="2"/>
                        </svg>
                        View Details
                    </button>
                    ${cert.status === 'ISSUED' ? `
                        <button class="btn btn-secondary btn-sm" onclick="revokeCertificate('${cert.id}', '${escapeHtml(cert.studentName)}')">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                                <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
                                <path d="M15 9L9 15M9 9L15 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                            </svg>
                            Revoke
                        </button>
                    ` : ''}
                </div>
            </div>
        `;
    });
    
    certsList.innerHTML = html;
}

// ===========================================
// CERTIFICATE DETAILS MODAL
// ===========================================

window.viewCertificateDetails = function(certId) {
    const cert = allCertificates.find(c => c.id === certId);
    if (!cert) return;
    
    const detailsContent = document.getElementById('detailsContent');
    
    const vcJson = JSON.stringify(cert.vcJson, null, 2);
    
    detailsContent.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 2rem;">
            <div>
                <h4 style="color: #f1f5f9; margin-bottom: 1rem;">Certificate Information</h4>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem;">
                    <div>
                        <label style="font-size: 0.8rem; color: #94a3b8; text-transform: uppercase;">Certificate Hash</label>
                        <p style="font-family: monospace; font-size: 0.9rem; color: #cbd5e1; word-break: break-all;">${cert.certHash}</p>
                    </div>
                    <div>
                        <label style="font-size: 0.8rem; color: #94a3b8; text-transform: uppercase;">Transaction</label>
                        <p><a href="https://sepolia.etherscan.io/tx/${cert.transactionHash}" target="_blank" style="color: #6366f1; text-decoration: none;">View on Etherscan</a></p>
                    </div>
                    <div>
                        <label style="font-size: 0.8rem; color: #94a3b8; text-transform: uppercase;">Block Number</label>
                        <p style="color: #cbd5e1;">${cert.blockNumber}</p>
                    </div>
                    <div>
                        <label style="font-size: 0.8rem; color: #94a3b8; text-transform: uppercase;">Status</label>
                        <p style="color: ${cert.status === 'ISSUED' ? '#10b981' : '#ef4444'}; font-weight: 600;">${cert.status}</p>
                    </div>
                </div>
            </div>
            
            <div>
                <h4 style="color: #f1f5f9; margin-bottom: 1rem;">Verifiable Credential (W3C)</h4>
                <div style="position: relative;">
                    <pre style="background: rgba(0,0,0,0.3); padding: 1.5rem; border-radius: 8px; overflow-x: auto; max-height: 400px; font-size: 0.85rem;"><code>${escapeHtml(vcJson)}</code></pre>
                    <button onclick="copyToClipboard('${escapeHtml(vcJson).replace(/'/g, "\\'")}', 'VC')" 
                            style="position: absolute; top: 1rem; right: 1rem; padding: 0.5rem 1rem; background: #6366f1; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: 600;">
                        Copy VC
                    </button>
                </div>
                <div style="display: flex; gap: 1rem; margin-top: 1rem;">
                    <button onclick="downloadVC('${escapeHtml(vcJson).replace(/'/g, "\\'")}', '${cert.studentName}')" 
                            class="btn btn-primary btn-sm">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                            <path d="M21 15V19C21 19.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                            <path d="M7 10L12 15L17 10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                            <path d="M12 15V3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                        </svg>
                        Download JSON
                    </button>
                    ${cert.pdfUrl && !cert.pdfUrl.includes('PENDING') && !cert.pdfUrl.includes('FAILED') ? `
                        <a href="${cert.pdfUrl}" target="_blank" class="btn btn-secondary btn-sm" style="text-decoration: none;">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                                <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" stroke-width="2"/>
                            </svg>
                            View PDF
                        </a>
                    ` : ''}
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('detailsModal').classList.remove('hidden');
};

window.closeDetailsModal = function() {
    document.getElementById('detailsModal').classList.add('hidden');
};

window.copyToClipboard = function(text, label) {
    // Unescape the text first
    const textarea = document.createElement('textarea');
    textarea.innerHTML = text;
    const decodedText = textarea.value;
    
    navigator.clipboard.writeText(decodedText).then(() => {
        showAlert(label + ' copied to clipboard!', 'success');
    });
};

window.downloadVC = function(vcJson, studentName) {
    const textarea = document.createElement('textarea');
    textarea.innerHTML = vcJson;
    const decodedVC = textarea.value;
    
    const blob = new Blob([decodedVC], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${studentName.replace(/\s+/g, '_')}_VC.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
};

// ===========================================
// REVOKE CERTIFICATE
// ===========================================

window.revokeCertificate = async function(certId, studentName) {
    const reason = prompt(`Why are you revoking ${studentName}'s certificate?\n\n(This will be recorded permanently)`);
    
    if (!reason || reason.trim() === '') {
        return;
    }
    
    try {
        const cert = allCertificates.find(c => c.id === certId);
        if (!cert) throw new Error('Certificate not found');
        
        showAlert('Revoking certificate on blockchain...', 'info');
        
        // Revoke on blockchain
        const tx = await contract.revokeCertificate(cert.certHash, reason.trim());
        await tx.wait();
        
        // Update Firestore
        await db.collection('certificates').doc(certId).update({
            status: 'REVOKED',
            revokedAt: firebase.firestore.FieldValue.serverTimestamp(),
            revokedBy: userAddress,
            revocationReason: reason.trim(),
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        showAlert('Certificate revoked successfully', 'success');
        
        // Reload
        await loadCertificates();
        await updateStats();
        
    } catch (error) {
        console.error('❌ Revocation error:', error);
        showAlert('Revocation failed: ' + error.message, 'error');
    }
};

// ===========================================
// SEARCH & FILTER
// ===========================================

function handleSearch(e) {
    const query = e.target.value.toLowerCase().trim();
    
    let filtered = allCertificates;
    
    if (query) {
        filtered = filtered.filter(cert => 
            cert.studentName.toLowerCase().includes(query) ||
            cert.studentAddress.toLowerCase().includes(query) ||
            cert.courseName.toLowerCase().includes(query)
        );
    }
    
    // Apply current filter
    if (currentFilter !== 'all') {
        filtered = filtered.filter(cert => {
            if (currentFilter === 'issued') return cert.status === 'ISSUED';
            if (currentFilter === 'revoked') return cert.status === 'REVOKED';
            return true;
        });
    }
    
    displayCertificates(filtered);
}

function filterCertificates() {
    let filtered = allCertificates;
    
    if (currentFilter === 'issued') {
        filtered = filtered.filter(cert => cert.status === 'ISSUED');
    } else if (currentFilter === 'revoked') {
        filtered = filtered.filter(cert => cert.status === 'REVOKED');
    }
    
    // Apply search if any
    const searchQuery = document.getElementById('searchInput').value.toLowerCase().trim();
    if (searchQuery) {
        filtered = filtered.filter(cert => 
            cert.studentName.toLowerCase().includes(searchQuery) ||
            cert.studentAddress.toLowerCase().includes(searchQuery) ||
            cert.courseName.toLowerCase().includes(searchQuery)
        );
    }
    
    displayCertificates(filtered);
}

window.switchTab = function(filter) {
    currentFilter = filter;
    
    // Update active tab
    document.querySelectorAll('.filter-tab').forEach(tab => {
        tab.classList.remove('active');
        if (tab.dataset.filter === filter) {
            tab.classList.add('active');
        }
    });
    
    filterCertificates();
};

// ===========================================
// STATS UPDATE
// ===========================================

async function updateStats() {
    if (!allCertificates) return;
    
    const total = allCertificates.length;
    const active = allCertificates.filter(c => c.status === 'ISSUED').length;
    const revoked = allCertificates.filter(c => c.status === 'REVOKED').length;
    
    // This month
    const now = new Date();
    const thisMonth = allCertificates.filter(cert => {
        if (!cert.createdAt) return false;
        const certDate = new Date(cert.createdAt.seconds * 1000);
        return certDate.getMonth() === now.getMonth() && certDate.getFullYear() === now.getFullYear();
    }).length;
    
    document.getElementById('totalCerts').textContent = total;
    document.getElementById('activeCerts').textContent = active;
    document.getElementById('revokedCerts').textContent = revoked;
    document.getElementById('monthCerts').textContent = thisMonth;
}

// ===========================================
// EMAIL SENDING
// ===========================================

async function sendCertificateEmail(data) {
    const templateParams = {
        to_email: data.studentEmail,
        student_name: data.studentName,
        course_name: data.courseName,
        grade: data.grade,
        institution_name: data.institutionName,
        certificate_hash: data.certHash,  // ← ADDED
        pdf_url: data.pdfUrl.includes('PENDING') || data.pdfUrl.includes('FAILED') ? 'Available upon request' : data.pdfUrl,
        tx_hash: data.transactionHash,
        etherscan_link: `https://sepolia.etherscan.io/tx/${data.transactionHash}`,
        verification_url: data.verificationUrl,
        vc_json: JSON.stringify(data.vcJson, null, 2)
    };
    
    const response = await emailjs.send(
        EMAILJS_CONFIG.serviceId,
        EMAILJS_CONFIG.templateId,
        templateParams
    );
    
    return response;
}

// ===========================================
// UTILITY FUNCTIONS
// ===========================================

function formatAddress(address) {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showAlert(message, type = 'info') {
    const container = document.getElementById('alertContainer');
    if (!container) return;
    
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            ${type === 'success' ? '<path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" stroke-width="2"/>' : ''}
            ${type === 'error' ? '<path d="M12 8V12M12 16H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" stroke-width="2"/>' : ''}
            ${type === 'info' ? '<circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/><path d="M12 16V12M12 8H12.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' : ''}
        </svg>
        <div style="flex: 1;">${message}</div>
    `;
    
    container.appendChild(alert);
    
    setTimeout(() => {
        alert.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => alert.remove(), 300);
    }, 5000);
}

function checkMetaMaskInstalled() {
    if (typeof window.ethereum === 'undefined') {
        const connectBtn = document.getElementById('connectBtn');
        if (connectBtn) {
            connectBtn.innerHTML = `
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
                    <path d="M12 8V12M12 16H12.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                </svg>
                MetaMask Not Installed
            `;
            connectBtn.style.opacity = '0.6';
        }
    }
}

async function switchToSepolia() {
    try {
        await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: SEPOLIA_CHAIN_ID }],
        });
    } catch (error) {
        if (error.code === 4902) {
            await window.ethereum.request({
                method: 'wallet_addEthereumChain',
                params: [{
                    chainId: SEPOLIA_CHAIN_ID,
                    chainName: 'Sepolia Testnet',
                    nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
                    rpcUrls: ['https://sepolia.infura.io/v3/'],
                    blockExplorerUrls: ['https://sepolia.etherscan.io']
                }]
            });
        }
    }
}

function handleAccountsChanged(accounts) {
    if (accounts.length === 0 || accounts[0] !== userAddress) {
        location.reload();
    }
}

function handleChainChanged() {
    location.reload();
}

function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        window.location.href = '../../index.html';
    }
}

console.log('✅ Institution Portal Loaded');
console.log('🎓 Ready to issue certificates!');
