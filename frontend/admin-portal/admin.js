// Admin Portal JavaScript - EduChain V2
// Complete integration: Firebase + Cloudinary + Blockchain + EmailJS

console.log('🚀 Admin Portal Loading...');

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
const CONTRACT_ABI = [
    {
        "inputs": [],
        "stateMutability": "nonpayable",
        "type": "constructor"
    },
    {
        "anonymous": false,
        "inputs": [
            {
                "indexed": true,
                "internalType": "bytes32",
                "name": "certHash",
                "type": "bytes32"
            },
            {
                "indexed": true,
                "internalType": "address",
                "name": "issuer",
                "type": "address"
            },
            {
                "indexed": true,
                "internalType": "address",
                "name": "studentAddress",
                "type": "address"
            },
            {
                "indexed": false,
                "internalType": "uint256",
                "name": "issuedAt",
                "type": "uint256"
            },
            {
                "indexed": false,
                "internalType": "string",
                "name": "ipfsCID",
                "type": "string"
            }
        ],
        "name": "CertificateIssued",
        "type": "event"
    },
    {
        "anonymous": false,
        "inputs": [
            {
                "indexed": true,
                "internalType": "bytes32",
                "name": "certHash",
                "type": "bytes32"
            },
            {
                "indexed": true,
                "internalType": "address",
                "name": "issuer",
                "type": "address"
            },
            {
                "indexed": false,
                "internalType": "uint256",
                "name": "revokedAt",
                "type": "uint256"
            },
            {
                "indexed": false,
                "internalType": "string",
                "name": "reason",
                "type": "string"
            }
        ],
        "name": "CertificateRevoked",
        "type": "event"
    },
    {
        "anonymous": false,
        "inputs": [
            {
                "indexed": true,
                "internalType": "address",
                "name": "institution",
                "type": "address"
            },
            {
                "indexed": false,
                "internalType": "uint256",
                "name": "timestamp",
                "type": "uint256"
            }
        ],
        "name": "InstitutionDeregistered",
        "type": "event"
    },
    {
        "anonymous": false,
        "inputs": [
            {
                "indexed": true,
                "internalType": "address",
                "name": "institution",
                "type": "address"
            },
            {
                "indexed": false,
                "internalType": "string",
                "name": "name",
                "type": "string"
            },
            {
                "indexed": false,
                "internalType": "string",
                "name": "metadataURI",
                "type": "string"
            },
            {
                "indexed": false,
                "internalType": "uint256",
                "name": "timestamp",
                "type": "uint256"
            }
        ],
        "name": "InstitutionRegistered",
        "type": "event"
    },
    {
        "anonymous": false,
        "inputs": [
            {
                "indexed": true,
                "internalType": "address",
                "name": "institution",
                "type": "address"
            },
            {
                "indexed": false,
                "internalType": "string",
                "name": "name",
                "type": "string"
            },
            {
                "indexed": false,
                "internalType": "string",
                "name": "metadataURI",
                "type": "string"
            },
            {
                "indexed": false,
                "internalType": "uint256",
                "name": "timestamp",
                "type": "uint256"
            }
        ],
        "name": "InstitutionUpdated",
        "type": "event"
    },
    {
        "inputs": [
            {
                "internalType": "address",
                "name": "institutionAddr",
                "type": "address"
            }
        ],
        "name": "deregisterInstitution",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "address",
                "name": "addr",
                "type": "address"
            }
        ],
        "name": "getInstitution",
        "outputs": [
            {
                "internalType": "string",
                "name": "name",
                "type": "string"
            },
            {
                "internalType": "string",
                "name": "metadataURI",
                "type": "string"
            },
            {
                "internalType": "bool",
                "name": "registered",
                "type": "bool"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "address",
                "name": "",
                "type": "address"
            }
        ],
        "name": "institutions",
        "outputs": [
            {
                "internalType": "string",
                "name": "name",
                "type": "string"
            },
            {
                "internalType": "string",
                "name": "metadataURI",
                "type": "string"
            },
            {
                "internalType": "bool",
                "name": "isRegistered",
                "type": "bool"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "address",
                "name": "addr",
                "type": "address"
            }
        ],
        "name": "isInstitution",
        "outputs": [
            {
                "internalType": "bool",
                "name": "",
                "type": "bool"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "bytes32",
                "name": "certHash",
                "type": "bytes32"
            },
            {
                "internalType": "address",
                "name": "studentAddress",
                "type": "address"
            },
            {
                "internalType": "string",
                "name": "ipfsCID",
                "type": "string"
            }
        ],
        "name": "issueCertificate",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "owner",
        "outputs": [
            {
                "internalType": "address",
                "name": "",
                "type": "address"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "address",
                "name": "institutionAddr",
                "type": "address"
            },
            {
                "internalType": "string",
                "name": "name",
                "type": "string"
            },
            {
                "internalType": "string",
                "name": "metadataURI",
                "type": "string"
            }
        ],
        "name": "registerInstitution",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "bytes32",
                "name": "certHash",
                "type": "bytes32"
            },
            {
                "internalType": "string",
                "name": "reason",
                "type": "string"
            }
        ],
        "name": "revokeCertificate",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "address",
                "name": "newOwner",
                "type": "address"
            }
        ],
        "name": "transferOwnership",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "address",
                "name": "institutionAddr",
                "type": "address"
            },
            {
                "internalType": "string",
                "name": "name",
                "type": "string"
            },
            {
                "internalType": "string",
                "name": "metadataURI",
                "type": "string"
            }
        ],
        "name": "updateInstitution",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "bytes32",
                "name": "certHash",
                "type": "bytes32"
            }
        ],
        "name": "verifyCertificate",
        "outputs": [
            {
                "internalType": "bool",
                "name": "exists",
                "type": "bool"
            },
            {
                "internalType": "bool",
                "name": "valid",
                "type": "bool"
            },
            {
                "internalType": "address",
                "name": "issuer",
                "type": "address"
            },
            {
                "internalType": "address",
                "name": "studentAddress",
                "type": "address"
            },
            {
                "internalType": "uint256",
                "name": "issuedAt",
                "type": "uint256"
            },
            {
                "internalType": "string",
                "name": "ipfsCID",
                "type": "string"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    }
];

const SEPOLIA_CHAIN_ID = "0xaa36a7";

// EmailJS Configuration
const EMAILJS_CONFIG = {
    serviceId: 'service_lrk4fpq',
    templateId: 'template_7d3ekdv',
    publicKey: 'Hk7karleQeOISnpc8'
};

// Institution Portal URL
const INSTITUTION_PORTAL_URL = 'http://127.0.0.1:5500/frontend/institution-portal/index.html';

// ===========================================
// GLOBAL STATE
// ===========================================

let db = null;
let provider = null;
let signer = null;
let contract = null;
let userAddress = null;
let isOwner = false;

// ===========================================
// INITIALIZATION
// ===========================================

window.addEventListener('DOMContentLoaded', async () => {
    console.log('📊 Admin Portal Ready');
    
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

// ===========================================
// EVENT LISTENERS
// ===========================================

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
    
    // Tab buttons
    const dashboardTab = document.getElementById('dashboardTab');
    const requestsTab = document.getElementById('requestsTab');
    const institutionsTab = document.getElementById('institutionsTab');
    
    if (dashboardTab) dashboardTab.addEventListener('click', () => switchTab('dashboard'));
    if (requestsTab) requestsTab.addEventListener('click', () => switchTab('requests'));
    if (institutionsTab) institutionsTab.addEventListener('click', () => switchTab('institutions'));
    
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
        
        // Get balance
        const balance = await provider.getBalance(userAddress);
        const balanceInEth = ethers.utils.formatEther(balance);
        
        // Update UI
        updateWalletDisplay(userAddress, balanceInEth);
        
        // Check if owner
        await checkOwnerStatus();
        
        // Load data
        if (isOwner) {
            await loadPendingRequests();
            await loadInstitutions();
            await updateStats();
        }
        
        showAlert('Connected successfully!', 'success');
        
    } catch (error) {
        console.error('❌ Connection error:', error);
        showAlert('Connection failed: ' + error.message, 'error');
    }
}

function updateWalletDisplay(address, balance) {
    const connectBtn = document.getElementById('connectBtn');
    const walletDisplay = document.getElementById('walletDisplay');
    const walletAddress = document.getElementById('walletAddress');
    const walletBalance = document.getElementById('walletBalance');
    const logoutBtn = document.getElementById('logoutBtn');
    
    if (connectBtn) connectBtn.classList.add('hidden');
    if (walletDisplay) walletDisplay.classList.remove('hidden');
    if (logoutBtn) logoutBtn.classList.remove('hidden');
    
    if (walletAddress) walletAddress.textContent = formatAddress(address);
    if (walletBalance) walletBalance.textContent = `${parseFloat(balance).toFixed(4)} ETH`;
}

async function checkOwnerStatus() {
    try {
        const ownerAddress = await contract.owner();
        isOwner = ownerAddress.toLowerCase() === userAddress.toLowerCase();
        
        console.log('👑 Owner:', ownerAddress);
        console.log('🔐 Is Owner:', isOwner);
        
        const ownerStatus = document.getElementById('ownerStatus');
        const tabsContainer = document.getElementById('tabsContainer');
        
        if (isOwner) {
            if (ownerStatus) {
                ownerStatus.innerHTML = `
                    <div class="success-state">
                        <div class="success-icon">
                            <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                                <circle cx="12" cy="12" r="10" stroke="#10b981" stroke-width="2"/>
                                <path d="M9 12L11 14L15 10" stroke="#10b981" stroke-width="2" stroke-linecap="round"/>
                            </svg>
                        </div>
                        <h3 style="color: #10b981; margin-top: 1rem;">Admin Access Granted</h3>
                        <p style="color: #cbd5e1; margin-top: 0.5rem;">
                            You are the contract owner with full administrative privileges.
                        </p>
                    </div>
                `;
            }
            
            // Show tabs
            if (tabsContainer) tabsContainer.classList.remove('hidden');
            
            // Switch to requests tab by default
            switchTab('requests');
            
        } else {
            if (ownerStatus) {
                ownerStatus.innerHTML = `
                    <div class="error-state">
                        <div class="error-icon">
                            <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                                <circle cx="12" cy="12" r="10" stroke="#ef4444" stroke-width="2"/>
                                <path d="M12 8V12M12 16H12.01" stroke="#ef4444" stroke-width="2" stroke-linecap="round"/>
                            </svg>
                        </div>
                        <h3 style="color: #ef4444; margin-top: 1rem;">Access Denied</h3>
                        <p style="color: #cbd5e1; margin-top: 0.5rem;">
                            You are not the contract owner. Only the owner can access admin functions.
                        </p>
                        <div style="margin-top: 1rem; padding: 1rem; background: rgba(239, 68, 68, 0.1); border-radius: 8px;">
                            <p style="font-family: monospace; font-size: 0.9rem; color: #94a3b8;">
                                Owner: <strong style="color: #ef4444;">${formatAddress(ownerAddress)}</strong><br>
                                You: <strong style="color: #ef4444;">${formatAddress(userAddress)}</strong>
                            </p>
                        </div>
                    </div>
                `;
            }
            
            // Hide tabs
            if (tabsContainer) tabsContainer.classList.add('hidden');
        }
        
    } catch (error) {
        console.error('❌ Error checking owner:', error);
    }
}

// ===========================================
// TAB SWITCHING
// ===========================================

function switchTab(tabName) {
    // Update active tab buttons
    const tabs = ['dashboard', 'requests', 'institutions'];
    tabs.forEach(tab => {
        const btn = document.getElementById(`${tab}Tab`);
        const content = document.getElementById(`${tab}Content`);
        
        if (btn && content) {
            if (tab === tabName) {
                btn.classList.add('active');
                content.classList.remove('hidden');
            } else {
                btn.classList.remove('active');
                content.classList.add('hidden');
            }
        }
    });
    
    // Load data for active tab
    if (tabName === 'requests') {
        loadPendingRequests();
    } else if (tabName === 'institutions') {
        loadInstitutions();
    }
}

// ===========================================
// LOAD PENDING REQUESTS FROM FIRESTORE
// ===========================================

async function loadPendingRequests() {
    if (!db || !isOwner) return;
    
    const requestsList = document.getElementById('requestsList');
    const requestsCount = document.getElementById('requestsCount');
    
    if (!requestsList) return;
    
    try {
        requestsList.innerHTML = `
            <div class="loading-state">
                <div class="spinner-large"></div>
                <p>Loading applications...</p>
            </div>
        `;
        
        // Query pending requests
        const snapshot = await db.collection('requests')
            .where('status', '==', 'PENDING')
            // .orderBy('submittedAt', 'desc')  // Temporarily disabled until index is created
            .get();
        
        console.log('📋 Found', snapshot.size, 'pending requests');
        
        if (requestsCount) {
            requestsCount.textContent = snapshot.size;
        }
        
        if (snapshot.empty) {
            requestsList.innerHTML = `
                <div style="text-align: center; padding: 3rem; color: #94a3b8;">
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" style="margin: 0 auto 1rem;">
                        <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" stroke-width="2"/>
                    </svg>
                    <p style="font-size: 1.1rem; margin-bottom: 0.5rem;">No Pending Applications</p>
                    <p style="font-size: 0.9rem;">All applications have been processed!</p>
                </div>
            `;
            return;
        }
        
        // Build requests HTML
        let html = '<div style="display: flex; flex-direction: column; gap: 1.5rem;">';
        
        snapshot.forEach(doc => {
            const data = doc.data();
            const docId = doc.id;
            
            html += `
                <div class="request-card" id="request-${docId}">
                    <div class="request-header">
                        <div class="request-info">
                            <h3 class="request-title">${escapeHtml(data.institutionName)}</h3>
                            <span class="request-badge pending">PENDING REVIEW</span>
                        </div>
                        <div class="request-date">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                                <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
                                <path d="M12 6V12L16 14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                            </svg>
                            ${formatDate(data.submittedAt)}
                        </div>
                    </div>
                    
                    <div class="request-body">
                        <div class="request-grid">
                            <div class="request-field">
                                <label>Registration Number</label>
                                <p>${escapeHtml(data.registrationNumber)}</p>
                            </div>
                            <div class="request-field">
                                <label>Country</label>
                                <p>${escapeHtml(data.country)}</p>
                            </div>
                            <div class="request-field">
                                <label>Contact Person</label>
                                <p>${escapeHtml(data.contactPerson)}</p>
                            </div>
                            <div class="request-field">
                                <label>Email</label>
                                <p>${escapeHtml(data.contactEmail)}</p>
                            </div>
                            <div class="request-field full-width">
                                <label>Wallet Address</label>
                                <p class="monospace">${escapeHtml(data.walletAddress)}</p>
                            </div>
                            ${data.website ? `
                            <div class="request-field full-width">
                                <label>Website</label>
                                <p><a href="${escapeHtml(data.website)}" target="_blank" class="link">${escapeHtml(data.website)}</a></p>
                            </div>
                            ` : ''}
                        </div>
                        
                        <div class="request-actions">
                            <button onclick="viewDocument('${escapeHtml(data.charterDocumentURL)}', '${escapeHtml(data.institutionName)}')" class="btn btn-view">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                                    <path d="M15 12C15 13.6569 13.6569 15 12 15C10.3431 15 9 13.6569 9 12C9 10.3431 10.3431 9 12 9C13.6569 9 15 10.3431 15 12Z" stroke="currentColor" stroke-width="2"/>
                                    <path d="M2 12C2 12 5 5 12 5C19 5 22 12 22 12C22 12 19 19 12 19C5 19 2 12 2 12Z" stroke="currentColor" stroke-width="2"/>
                                </svg>
                                View Document
                            </button>
                            <button onclick="approveRequest('${docId}')" class="btn btn-approve">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                                    <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" stroke-width="2"/>
                                </svg>
                                Approve
                            </button>
                            <button onclick="rejectRequest('${docId}')" class="btn btn-reject">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                                    <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
                                    <path d="M15 9L9 15M9 9L15 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                                </svg>
                                Reject
                            </button>
                        </div>
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        requestsList.innerHTML = html;
        
    } catch (error) {
        console.error('❌ Error loading requests:', error);
        requestsList.innerHTML = `
            <div style="text-align: center; padding: 3rem; color: #ef4444;">
                <p>Failed to load applications</p>
                <p style="font-size: 0.9rem; margin-top: 0.5rem;">${error.message}</p>
            </div>
        `;
    }
}

// ===========================================
// VIEW DOCUMENT MODAL
// ===========================================

window.viewDocument = function(url, institutionName) {
    const modal = document.getElementById('documentModal');
    const iframe = document.getElementById('documentIframe');
    const title = document.getElementById('documentTitle');
    const downloadBtn = document.getElementById('downloadDocBtn');
    
    if (title) title.textContent = `${institutionName} - Charter Document`;
    if (iframe) iframe.src = url;
    if (downloadBtn) {
        downloadBtn.onclick = () => window.open(url, '_blank');
    }
    if (modal) modal.classList.remove('hidden');
};

window.closeDocumentModal = function() {
    const modal = document.getElementById('documentModal');
    const iframe = document.getElementById('documentIframe');
    
    if (modal) modal.classList.add('hidden');
    if (iframe) iframe.src = '';
};

// ===========================================
// APPROVE REQUEST
// ===========================================

window.approveRequest = async function(docId) {
    if (!confirm('Are you sure you want to approve this institution?\n\nThis will register them on the blockchain.')) {
        return;
    }
    
    try {
        // Get request data
        const docRef = db.collection('requests').doc(docId);
        const docSnap = await docRef.get();
        
        if (!docSnap.exists) {
            throw new Error('Application not found');
        }
        
        const data = docSnap.data();
        
        // Check if already registered on blockchain
        console.log('🔍 Checking if institution is already registered...');
        const isAlreadyRegistered = await contract.isInstitution(data.walletAddress);
        
        if (isAlreadyRegistered) {
            // Already on blockchain, just update Firestore
            showAlert('Institution is already registered on blockchain. Updating status...', 'info');
            
            await docRef.update({
                status: 'APPROVED',
                approvedAt: firebase.firestore.FieldValue.serverTimestamp(),
                approvedBy: userAddress,
                txHash: 'ALREADY_REGISTERED',
                blockNumber: null
            });
            
            // Send approval email
            try {
                await sendApprovalEmail(data, 'ALREADY_REGISTERED');
                console.log('✅ Approval email sent');
            } catch (emailError) {
                console.warn('⚠️ Email send failed:', emailError);
            }
            
            showAlert(`${data.institutionName} approved! (Was already on blockchain)`, 'success');
            
            // Reload
            await loadPendingRequests();
            await loadInstitutions();
            await updateStats();
            return;
        }
        
        // Show processing state
        const card = document.getElementById(`request-${docId}`);
        if (card) {
            card.style.opacity = '0.6';
            card.style.pointerEvents = 'none';
        }
        
        showAlert('Processing approval...', 'info');
        
        // Step 1: Register on blockchain
        console.log('📝 Registering on blockchain...');
        const tx = await contract.registerInstitution(
            data.walletAddress,
            data.institutionName,
            data.website || 'https://institution.educhain.io'
        );
        
        showAlert('Waiting for blockchain confirmation...', 'info');
        const receipt = await tx.wait();
        
        console.log('✅ Blockchain registration complete:', receipt.transactionHash);
        
        // Step 2: Update Firestore
        await docRef.update({
            status: 'APPROVED',
            approvedAt: firebase.firestore.FieldValue.serverTimestamp(),
            approvedBy: userAddress,
            txHash: receipt.transactionHash,
            blockNumber: receipt.blockNumber
        });
        
        console.log('✅ Firestore updated');
        
        // Step 3: Send approval email
        try {
            await sendApprovalEmail(data, receipt.transactionHash);
            console.log('✅ Approval email sent');
        } catch (emailError) {
            console.warn('⚠️ Email send failed:', emailError);
            // Don't fail the whole process if email fails
        }
        
        // Success!
        showAlert(`${data.institutionName} approved successfully!`, 'success');
        
        // Reload requests
        await loadPendingRequests();
        await loadInstitutions();
        await updateStats();
        
    } catch (error) {
        console.error('❌ Approval error:', error);
        
        let errorMsg = 'Approval failed: ';
        
        // Handle specific errors
        if (error.message && error.message.includes('Already registered')) {
            errorMsg = 'This institution is already registered on the blockchain. The application may have been approved previously.';
        } else if (error.code === 4001) {
            errorMsg = 'Transaction rejected by user';
        } else {
            errorMsg += error.message;
        }
        
        showAlert(errorMsg, 'error');
        
        // Restore card
        const card = document.getElementById(`request-${docId}`);
        if (card) {
            card.style.opacity = '1';
            card.style.pointerEvents = 'auto';
        }
    }
};

// ===========================================
// SEND APPROVAL EMAIL
// ===========================================

async function sendApprovalEmail(data, txHash) {
    const templateParams = {
        from_email: 'zubeirabdullahi816@gmail.com',
        to_email: data.contactEmail,
        contact_person: data.contactPerson,
        institution_name: data.institutionName,
        country: data.country,
        wallet_address: data.walletAddress,
        tx_hash: txHash,
        portal_link: INSTITUTION_PORTAL_URL
    };
    
    const response = await emailjs.send(
        EMAILJS_CONFIG.serviceId,
        EMAILJS_CONFIG.templateId,
        templateParams
    );
    
    return response;
}

// ===========================================
// REJECT REQUEST
// ===========================================

window.rejectRequest = async function(docId) {
    const reason = prompt('Why are you rejecting this application?\n\n(This will be recorded in the system)');
    
    if (!reason || reason.trim() === '') {
        return; // User cancelled or didn't provide reason
    }
    
    try {
        const docRef = db.collection('requests').doc(docId);
        
        await docRef.update({
            status: 'REJECTED',
            rejectedAt: firebase.firestore.FieldValue.serverTimestamp(),
            rejectedBy: userAddress,
            rejectionReason: reason.trim()
        });
        
        showAlert('Application rejected', 'success');
        
        // Reload requests
        await loadPendingRequests();
        await updateStats();
        
    } catch (error) {
        console.error('❌ Rejection error:', error);
        showAlert('Rejection failed: ' + error.message, 'error');
    }
};

// ===========================================
// LOAD INSTITUTIONS
// ===========================================

async function loadInstitutions() {
    if (!contract) return;
    
    const institutionsList = document.getElementById('institutionsList');
    
    if (!institutionsList) return;
    
    try {
        institutionsList.innerHTML = `
            <div class="loading-state">
                <div class="spinner-large"></div>
                <p>Loading institutions...</p>
            </div>
        `;
        
        // Get events from blockchain
        const filter = contract.filters.InstitutionRegistered();
        const events = await contract.queryFilter(filter);
        
        console.log('🏛️ Found', events.length, 'institution events');
        
        if (events.length === 0) {
            institutionsList.innerHTML = `
                <div style="text-align: center; padding: 3rem; color: #94a3b8;">
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" style="margin: 0 auto 1rem;">
                        <path d="M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z" stroke="currentColor" stroke-width="2"/>
                        <path d="M9 22V12H15V22" stroke="currentColor" stroke-width="2"/>
                    </svg>
                    <p>No institutions registered yet.</p>
                </div>
            `;
            return;
        }
        
        // Build institutions HTML
        let html = '<div style="display: grid; gap: 1rem;">';
        
        for (const event of events) {
            const instAddress = event.args.institution;
            const [name, metadataURI, isRegistered] = await contract.getInstitution(instAddress);
            
            const statusBadge = isRegistered 
                ? '<span class="request-badge approved">ACTIVE</span>'
                : '<span class="request-badge rejected">INACTIVE</span>';
            
            html += `
                <div style="background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 12px; padding: 1.5rem;">
                    <div style="display: flex; justify-content: space-between; align-items: start; gap: 1rem; flex-wrap: wrap;">
                        <div style="flex: 1;">
                            <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
                                <h3 style="color: #f1f5f9; font-size: 1.1rem; font-weight: 700; margin: 0;">${escapeHtml(name)}</h3>
                                ${statusBadge}
                            </div>
                            <p style="color: #94a3b8; font-family: monospace; font-size: 0.9rem; margin: 0.5rem 0;">
                                <strong>Address:</strong> 
                                <a href="https://sepolia.etherscan.io/address/${instAddress}" target="_blank" style="color: #6366f1; text-decoration: none;">
                                    ${formatAddress(instAddress)}
                                </a>
                            </p>
                            ${metadataURI ? `
                                <p style="color: #94a3b8; font-size: 0.9rem; margin: 0.5rem 0;">
                                    <strong>Website:</strong> 
                                    <a href="${metadataURI}" target="_blank" style="color: #6366f1; text-decoration: none;">
                                        View
                                    </a>
                                </p>
                            ` : ''}
                        </div>
                    </div>
                </div>
            `;
        }
        
        html += '</div>';
        institutionsList.innerHTML = html;
        
    } catch (error) {
        console.error('❌ Error loading institutions:', error);
        institutionsList.innerHTML = `
            <div style="text-align: center; padding: 3rem; color: #ef4444;">
                <p>Failed to load institutions</p>
                <p style="font-size: 0.9rem; margin-top: 0.5rem;">${error.message}</p>
            </div>
        `;
    }
}

// ===========================================
// UPDATE STATS
// ===========================================

async function updateStats() {
    if (!db) return;
    
    try {
        // Pending requests
        const pendingSnap = await db.collection('requests').where('status', '==', 'PENDING').get();
        document.getElementById('pendingCount').textContent = pendingSnap.size;
        
        // Approved requests
        const approvedSnap = await db.collection('requests').where('status', '==', 'APPROVED').get();
        document.getElementById('approvedCount').textContent = approvedSnap.size;
        
        // Rejected requests  
        const rejectedSnap = await db.collection('requests').where('status', '==', 'REJECTED').get();
        document.getElementById('rejectedCount').textContent = rejectedSnap.size;
        
    } catch (error) {
        console.error('Error updating stats:', error);
    }
}

// ===========================================
// LOGOUT
// ===========================================

async function handleLogout() {
    if (!confirm('Are you sure you want to logout?')) {
        return;
    }
    
    // Redirect to landing page
    window.location.href = '../../index.html';
}

// ===========================================
// NETWORK FUNCTIONS
// ===========================================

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

function handleAccountsChanged(accounts) {
    if (accounts.length === 0 || accounts[0] !== userAddress) {
        location.reload();
    }
}

function handleChainChanged() {
    location.reload();
}

// ===========================================
// UTILITY FUNCTIONS
// ===========================================

function formatAddress(address) {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function formatDate(timestamp) {
    if (!timestamp) return 'Unknown';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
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

console.log('✅ Admin Portal Loaded');
console.log('📊 Firebase + Blockchain + EmailJS + Cloudinary Ready!');
