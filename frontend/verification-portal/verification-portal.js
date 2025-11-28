// Verification Portal JavaScript - EduChain
// Complete public verification system with batch, history, and report generation

console.log('🔍 Verification Portal Loading...');

// CONTRACT CONFIGURATION
const CONTRACT_ADDRESS = "0x00307feD6fee0A5B17076c0f3d54C55b5B8ca137";
const SEPOLIA_RPC_URL = "https://eth-sepolia.g.alchemy.com/v2/demo";

// FIREBASE CONFIGURATION (for getting student names)
const FIREBASE_CONFIG = {
    apiKey: "YOUR_FIREBASE_API_KEY_HERE",
    authDomain: "educhain-8c391.firebaseapp.com",
    projectId: "educhain-8c391",
    storageBucket: "educhain-8c391.firebasestorage.app",
    messagingSenderId: "572463781189",
    appId: "1:572463781189:web:c7c9e72d5527d6b6519a2c"
};

const CONTRACT_ABI = [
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
    }
];

// GLOBAL STATE
let provider = null;
let contract = null;
let selectedFile = null;
let selectedFiles = [];
let verificationHistory = [];
let totalVerificationsToday = 0;
let db = null;

// INITIALIZE
window.addEventListener('DOMContentLoaded', () => {
    console.log('✅ Verification Portal Ready');
    initializeFirebase();
    initializeProvider();
    setupEventListeners();
    loadVerificationHistory();
    updateHistoryCount();
    updateTodayStats();
});

function initializeFirebase() {
    try {
        if (typeof firebase !== 'undefined') {
            if (!firebase.apps.length) {
                firebase.initializeApp(FIREBASE_CONFIG);
            }
            db = firebase.firestore();
            console.log('✅ Firebase initialized');
        } else {
            console.warn('⚠️ Firebase not loaded, student names won\'t be available');
        }
    } catch (error) {
        console.warn('⚠️ Firebase initialization failed:', error);
    }
}

function initializeProvider() {
    try {
        provider = new ethers.providers.JsonRpcProvider(SEPOLIA_RPC_URL);
        contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
        console.log('✅ Blockchain connection established');
    } catch (error) {
        console.error('❌ Provider initialization error:', error);
        showAlert('Failed to connect to blockchain', 'error');
    }
}

function setupEventListeners() {
    // PDF Upload
    const pdfInput = document.getElementById('pdfInput');
    const pdfZone = document.getElementById('pdfUploadZone');
    
    if (pdfInput) {
        pdfInput.addEventListener('change', handlePDFSelect);
    }
    
    if (pdfZone) {
        pdfZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            pdfZone.style.borderColor = '#6366f1';
        });
        
        pdfZone.addEventListener('dragleave', () => {
            pdfZone.style.borderColor = '';
        });
        
        pdfZone.addEventListener('drop', (e) => {
            e.preventDefault();
            pdfZone.style.borderColor = '';
            if (e.dataTransfer.files.length > 0) {
                pdfInput.files = e.dataTransfer.files;
                handlePDFSelect({ target: pdfInput });
            }
        });
    }
    
    // Batch Upload
    const batchInput = document.getElementById('batchInput');
    const batchZone = document.getElementById('batchUploadZone');
    
    if (batchInput) {
        batchInput.addEventListener('change', handleBatchSelect);
    }
    
    if (batchZone) {
        batchZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            batchZone.style.borderColor = '#6366f1';
        });
        
        batchZone.addEventListener('dragleave', () => {
            batchZone.style.borderColor = '';
        });
        
        batchZone.addEventListener('drop', (e) => {
            e.preventDefault();
            batchZone.style.borderColor = '';
            if (e.dataTransfer.files.length > 0) {
                batchInput.files = e.dataTransfer.files;
                handleBatchSelect({ target: batchInput });
            }
        });
    }
}

// TAB SWITCHING
window.switchTab = function(tabName) {
    // Update tab buttons
    document.querySelectorAll('.tab-button').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.tab === tabName) {
            btn.classList.add('active');
        }
    });
    
    // Update tab panels
    document.querySelectorAll('.tab-panel').forEach(panel => {
        panel.classList.remove('active');
    });
    document.getElementById(`${tabName}Tab`).classList.add('active');
    
    // Clear results
    hideResults();
};

// PDF VERIFICATION
function handlePDFSelect(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    if (file.type !== 'application/pdf') {
        showAlert('Please select a PDF file', 'error');
        e.target.value = '';
        return;
    }
    
    selectedFile = file;
    
    // Show preview
    const preview = document.getElementById('pdfPreview');
    preview.innerHTML = `
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="#10b981" stroke-width="2"/>
        </svg>
        <span>${file.name} (${(file.size / 1024).toFixed(2)} KB)</span>
    `;
    preview.classList.remove('hidden');
    
    document.getElementById('verifyPdfBtn').disabled = false;
}

window.verifyPDF = async function() {
    if (!selectedFile) {
        showAlert('Please select a PDF file first', 'error');
        return;
    }
    
    showProgress();
    
    try {
        // Step 1: Generate hash
        updateProgress('Generating certificate hash...', 'active');
        const certHash = await generatePDFHash(selectedFile);
        updateProgress(`Hash generated: ${certHash.slice(0, 10)}...`, 'complete');
        
        // Step 2: Query blockchain
        updateProgress('Querying blockchain...', 'active');
        const result = await queryBlockchain(certHash);
        updateProgress('Blockchain query complete', 'complete');
        
        // Step 3: Get institution details and student name
        if (result.exists) {
            updateProgress('Retrieving institution details...', 'active');
            const [instName] = await contract.getInstitution(result.issuer);
            result.institutionName = instName;
            
            // Get student name and course details from Firestore
            updateProgress('Fetching certificate details...', 'active');
            const firestoreData = await getFirestoreData(certHash);
            if (firestoreData) {
                result.vcData = firestoreData;
            }
            
            updateProgress('Verification complete!', 'complete');
        }
        
        // Save to history
        saveToHistory({
            certHash,
            result,
            timestamp: Date.now(),
            fileName: selectedFile.name
        });
        
        // Show results
        displayResult(result, certHash);
        
        // Update stats
        totalVerificationsToday++;
        updateTodayStats();
        
    } catch (error) {
        console.error('❌ Verification error:', error);
        showAlert('Verification failed: ' + error.message, 'error');
        hideProgress();
    }
};

// JSON VERIFICATION
window.verifyJSON = async function() {
    const jsonInput = document.getElementById('jsonInput').value.trim();
    
    if (!jsonInput) {
        showAlert('Please paste a Verifiable Credential JSON', 'error');
        return;
    }
    
    showProgress();
    
    try {
        // Step 1: Parse JSON
        updateProgress('Parsing Verifiable Credential...', 'active');
        const vc = JSON.parse(jsonInput);
        updateProgress('JSON parsed successfully', 'complete');
        
        // Step 2: Validate structure
        updateProgress('Validating credential structure...', 'active');
        if (!validateVC(vc)) {
            throw new Error('Invalid VC structure');
        }
        updateProgress('Credential structure valid', 'complete');
        
        // Step 3: Extract hash
        updateProgress('Extracting certificate hash...', 'active');
        const certHash = extractCertHashFromVC(vc);
        updateProgress(`Hash extracted: ${certHash.slice(0, 10)}...`, 'complete');
        
        // Step 4: Query blockchain
        updateProgress('Verifying on blockchain...', 'active');
        const result = await queryBlockchain(certHash);
        updateProgress('Blockchain verification complete', 'complete');
        
        // Step 5: Get institution details
        if (result.exists) {
            updateProgress('Retrieving institution details...', 'active');
            const [instName] = await contract.getInstitution(result.issuer);
            result.institutionName = instName;
            
            // Add VC data to result
            result.vcData = {
                studentName: vc.credentialSubject?.name,
                courseName: vc.credentialSubject?.achievement?.name,
                grade: vc.credentialSubject?.achievement?.grade,
                pdfUrl: vc.proof?.certificateDetails?.pdfUrl
            };
            
            updateProgress('Verification complete!', 'complete');
        }
        
        // Save to history
        saveToHistory({
            certHash,
            result,
            timestamp: Date.now(),
            type: 'VC JSON'
        });
        
        // Show results
        displayResult(result, certHash);
        
        // Update stats
        totalVerificationsToday++;
        updateTodayStats();
        
    } catch (error) {
        console.error('❌ JSON verification error:', error);
        showAlert('JSON verification failed: ' + error.message, 'error');
        hideProgress();
    }
};

// HASH VERIFICATION
window.verifyHash = async function() {
    const hashInput = document.getElementById('hashInput').value.trim();
    
    if (!hashInput) {
        showAlert('Please enter a certificate hash', 'error');
        return;
    }
    
    if (!hashInput.startsWith('0x') || hashInput.length !== 66) {
        showAlert('Invalid hash format. Must be 66 characters starting with 0x', 'error');
        return;
    }
    
    showProgress();
    
    try {
        // Step 1: Validate hash
        updateProgress('Validating hash format...', 'active');
        updateProgress('Hash format valid', 'complete');
        
        // Step 2: Query blockchain
        updateProgress('Querying blockchain...', 'active');
        const result = await queryBlockchain(hashInput);
        updateProgress('Blockchain query complete', 'complete');
        
        // Step 3: Get institution details and student name
        if (result.exists) {
            updateProgress('Retrieving institution details...', 'active');
            const [instName] = await contract.getInstitution(result.issuer);
            result.institutionName = instName;
            
            // Get student name and course details from Firestore
            updateProgress('Fetching certificate details...', 'active');
            const firestoreData = await getFirestoreData(hashInput);
            if (firestoreData) {
                result.vcData = firestoreData;
            }
            
            updateProgress('Verification complete!', 'complete');
        }
        
        // Save to history
        saveToHistory({
            certHash: hashInput,
            result,
            timestamp: Date.now(),
            type: 'Manual Hash'
        });
        
        // Show results
        displayResult(result, hashInput);
        
        // Update stats
        totalVerificationsToday++;
        updateTodayStats();
        
    } catch (error) {
        console.error('❌ Hash verification error:', error);
        showAlert('Hash verification failed: ' + error.message, 'error');
        hideProgress();
    }
};

// BATCH VERIFICATION
function handleBatchSelect(e) {
    const files = Array.from(e.target.files);
    
    if (files.length === 0) return;
    
    // Filter PDFs only
    selectedFiles = files.filter(f => f.type === 'application/pdf');
    
    if (selectedFiles.length === 0) {
        showAlert('No valid PDF files selected', 'error');
        return;
    }
    
    // Show preview
    const preview = document.getElementById('batchPreview');
    preview.innerHTML = selectedFiles.map((f, i) => `
        <div style="display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem; background: rgba(255,255,255,0.05); border-radius: 8px; margin-bottom: 0.5rem;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="#10b981" stroke-width="2"/>
            </svg>
            <span style="flex: 1; font-size: 0.9rem;">${f.name}</span>
            <span style="font-size: 0.8rem; color: #94a3b8;">${(f.size / 1024).toFixed(1)} KB</span>
        </div>
    `).join('');
    preview.classList.remove('hidden');
    
    document.getElementById('batchCount').textContent = selectedFiles.length;
    document.getElementById('verifyBatchBtn').disabled = false;
}

window.verifyBatch = async function() {
    if (selectedFiles.length === 0) {
        showAlert('Please select PDF files first', 'error');
        return;
    }
    
    showProgress();
    const results = [];
    
    try {
        for (let i = 0; i < selectedFiles.length; i++) {
            const file = selectedFiles[i];
            
            updateProgress(`Processing ${i + 1}/${selectedFiles.length}: ${file.name}`, 'active');
            
            // Generate hash
            const certHash = await generatePDFHash(file);
            
            // Query blockchain
            const result = await queryBlockchain(certHash);
            
            // Get institution name and student details if exists
            if (result.exists) {
                const [instName] = await contract.getInstitution(result.issuer);
                result.institutionName = instName;
                
                // Get student name from Firestore
                const firestoreData = await getFirestoreData(certHash);
                if (firestoreData) {
                    result.vcData = firestoreData;
                }
            }
            
            result.fileName = file.name;
            result.certHash = certHash;
            results.push(result);
            
            updateProgress(`Verified ${i + 1}/${selectedFiles.length}`, 'complete');
        }
        
        // Save all to history
        results.forEach(r => {
            saveToHistory({
                certHash: r.certHash,
                result: r,
                timestamp: Date.now(),
                fileName: r.fileName,
                type: 'Batch'
            });
        });
        
        // Display batch results
        displayBatchResults(results);
        
        // Update stats
        totalVerificationsToday += results.length;
        updateTodayStats();
        
    } catch (error) {
        console.error('❌ Batch verification error:', error);
        showAlert('Batch verification failed: ' + error.message, 'error');
        hideProgress();
    }
};

// BLOCKCHAIN QUERY
async function queryBlockchain(certHash) {
    try {
        const [exists, valid, issuer, studentAddress, issuedAt, ipfsCID] = 
            await contract.verifyCertificate(certHash);
        
        return {
            exists,
            valid,
            issuer,
            studentAddress,
            issuedAt: issuedAt.toString(),
            ipfsCID,
            transactionHash: null  // Would need to query events for this
        };
    } catch (error) {
        console.error('Blockchain query error:', error);
        throw new Error('Failed to query blockchain');
    }
}

// FIRESTORE QUERY (to get student name and course details)
async function getFirestoreData(certHash) {
    if (!db) return null;
    
    try {
        const certificatesRef = db.collection('certificates');
        const snapshot = await certificatesRef.where('certHash', '==', certHash).limit(1).get();
        
        if (snapshot.empty) {
            console.log('No Firestore data found for this certificate');
            return null;
        }
        
        const doc = snapshot.docs[0];
        const data = doc.data();
        
        return {
            studentName: data.studentName,
            courseName: data.courseName || data.courseTitle,
            grade: data.grade,
            pdfUrl: data.pdfUrl || data.pdfURL
        };
    } catch (error) {
        console.error('Firestore query error:', error);
        return null;
    }
}

// PDF HASHING
async function generatePDFHash(file) {
    try {
        const arrayBuffer = await file.arrayBuffer();
        const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        return '0x' + hashHex;
    } catch (error) {
        throw new Error('Failed to generate hash: ' + error.message);
    }
}

// VC VALIDATION
function validateVC(vc) {
    return (
        vc['@context'] &&
        vc.type && Array.isArray(vc.type) && vc.type.includes('VerifiableCredential') &&
        vc.issuer &&
        vc.credentialSubject &&
        vc.proof && vc.proof.blockchainAnchor && vc.proof.blockchainAnchor.certificateHash
    );
}

function extractCertHashFromVC(vc) {
    return vc.proof.blockchainAnchor.certificateHash;
}

// PROGRESS DISPLAY
function showProgress() {
    document.getElementById('verificationProgress').classList.remove('hidden');
    document.getElementById('progressSteps').innerHTML = '';
    hideResults();
}

function hideProgress() {
    document.getElementById('verificationProgress').classList.add('hidden');
}

function updateProgress(text, status) {
    const stepsContainer = document.getElementById('progressSteps');
    const step = document.createElement('div');
    step.className = `progress-step ${status}`;
    
    const icon = status === 'active' 
        ? '<div class="step-icon loading"></div>'
        : `<div class="step-icon" style="background: #10b981; color: white;">
             <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                 <path d="M5 13L9 17L19 7" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
             </svg>
           </div>`;
    
    step.innerHTML = `
        ${icon}
        <span>${text}</span>
    `;
    
    if (status === 'active') {
        stepsContainer.appendChild(step);
    } else {
        const activeStep = stepsContainer.querySelector('.progress-step.active');
        if (activeStep) {
            activeStep.className = 'progress-step complete';
            activeStep.innerHTML = step.innerHTML;
        }
    }
}

// RESULTS DISPLAY
function displayResult(result, certHash) {
    hideProgress();
    
    const resultsSection = document.getElementById('resultsSection');
    resultsSection.classList.remove('hidden');
    
    if (!result.exists) {
        resultsSection.innerHTML = `
            <div class="result-card invalid">
                <div class="result-header">
                    <div class="result-icon invalid">
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                            <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
                            <path d="M15 9L9 15M9 9L15 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                        </svg>
                    </div>
                    <div>
                        <h2 class="result-title" style="color: #ef4444;">Certificate Not Found</h2>
                        <p style="color: #cbd5e1;">This certificate does not exist on the blockchain</p>
                    </div>
                </div>
                <div style="background: rgba(239, 68, 68, 0.1); padding: 1.5rem; border-radius: 12px; margin-top: 1.5rem;">
                    <h3 style="color: #ef4444; margin-bottom: 1rem;">Possible Reasons:</h3>
                    <ul style="color: #cbd5e1; padding-left: 1.5rem;">
                        <li>Certificate is fake or forged</li>
                        <li>Certificate hash is incorrect</li>
                        <li>Certificate not yet issued</li>
                        <li>Wrong blockchain network</li>
                    </ul>
                </div>
                <div class="result-details" style="margin-top: 1.5rem;">
                    <div class="detail-item">
                        <span class="detail-label">Certificate Hash</span>
                        <span class="detail-value" style="font-family: monospace; word-break: break-all; font-size: 0.85rem;">${certHash}</span>
                    </div>
                </div>
            </div>
        `;
        return;
    }
    
    if (!result.valid) {
        resultsSection.innerHTML = `
            <div class="result-card revoked">
                <div class="result-header">
                    <div class="result-icon" style="background: rgba(245, 158, 11, 0.2); color: #f59e0b;">
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                            <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
                            <path d="M12 8V12M12 16H12.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                        </svg>
                    </div>
                    <div>
                        <h2 class="result-title" style="color: #f59e0b;">Certificate Revoked</h2>
                        <p style="color: #cbd5e1;">This certificate has been invalidated</p>
                    </div>
                </div>
                ${generateResultDetails(result, certHash)}
                <div style="background: rgba(245, 158, 11, 0.1); padding: 1.5rem; border-radius: 12px; margin-top: 1.5rem;">
                    <p style="color: #f59e0b; font-weight: 600;">⚠️ This certificate has been revoked by the issuing institution and is no longer valid.</p>
                </div>
                ${generateResultActions(certHash, result)}
            </div>
        `;
        return;
    }
    
    // Valid certificate
    resultsSection.innerHTML = `
        <div class="result-card valid">
            <div class="result-header">
                <div class="result-icon valid">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
                        <path d="M9 12L11 14L15 10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                    </svg>
                </div>
                <div>
                    <h2 class="result-title" style="color: #10b981;">Certificate Verified ✓</h2>
                    <p style="color: #cbd5e1;">This certificate is authentic and valid</p>
                </div>
            </div>
            ${generateResultDetails(result, certHash)}
            ${generateResultActions(certHash, result)}
        </div>
    `;
}

function generateResultDetails(result, certHash) {
    const issueDate = new Date(parseInt(result.issuedAt) * 1000).toLocaleString();
    
    return `
        <div class="result-details">
            ${result.vcData ? `
                <div class="detail-item">
                    <span class="detail-label">Student Name</span>
                    <span class="detail-value">${escapeHtml(result.vcData.studentName || 'N/A')}</span>
                </div>
            ` : ''}
            <div class="detail-item">
                <span class="detail-label">Student Address</span>
                <span class="detail-value" style="font-family: monospace;">${formatAddress(result.studentAddress)}</span>
            </div>
            ${result.vcData ? `
                <div class="detail-item">
                    <span class="detail-label">Course Name</span>
                    <span class="detail-value">${escapeHtml(result.vcData.courseName || 'N/A')}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Grade</span>
                    <span class="detail-value">${escapeHtml(result.vcData.grade || 'N/A')}</span>
                </div>
            ` : ''}
            <div class="detail-item">
                <span class="detail-label">Institution</span>
                <span class="detail-value">${escapeHtml(result.institutionName || 'Unknown')}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Institution Address</span>
                <span class="detail-value" style="font-family: monospace;">${formatAddress(result.issuer)}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Issue Date</span>
                <span class="detail-value">${issueDate}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Certificate Hash</span>
                <span class="detail-value" style="font-family: monospace; word-break: break-all; font-size: 0.85rem;">${certHash}</span>
            </div>
        </div>
    `;
}

function generateResultActions(certHash, result) {
    return `
        <div class="result-actions">
            <button class="action-button primary" onclick="downloadVerificationReport('${certHash}', ${JSON.stringify(result).replace(/"/g, '&quot;')})">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M21 15V19C21 19.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V15" stroke="currentColor" stroke-width="2"/>
                    <path d="M7 10L12 15L17 10M12 15V3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                </svg>
                Download Report
            </button>
            <button class="action-button secondary" onclick="window.open('https://sepolia.etherscan.io/address/${result.issuer}', '_blank')">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M18 13V19C18 19.5304 17.7893 21.0391 17.4142 21.4142C17.0391 21.7893 16.5304 22 16 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9C3 8.46957 3.21071 7.96086 3.58579 7.58579C3.96086 7.21071 4.46957 7 5 7H11" stroke="currentColor" stroke-width="2"/>
                    <path d="M15 3H21V9M10 14L21 3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                </svg>
                View on Etherscan
            </button>
            ${result.vcData?.pdfUrl && !result.vcData.pdfUrl.includes('PENDING') && !result.vcData.pdfUrl.includes('FAILED') ? `
                <button class="action-button secondary" onclick="window.open('${result.vcData.pdfUrl}', '_blank')">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" stroke-width="2"/>
                    </svg>
                    View Certificate PDF
                </button>
            ` : ''}
        </div>
    `;
}

function displayBatchResults(results) {
    hideProgress();
    
    const resultsSection = document.getElementById('resultsSection');
    resultsSection.classList.remove('hidden');
    
    const validCount = results.filter(r => r.exists && r.valid).length;
    const invalidCount = results.filter(r => !r.exists).length;
    const revokedCount = results.filter(r => r.exists && !r.valid).length;
    
    let html = `
        <div style="margin-bottom: 2rem;">
            <h2 style="font-size: 1.5rem; margin-bottom: 1rem;">Batch Verification Results</h2>
            <div style="display: flex; gap: 1rem; flex-wrap: wrap;">
                <div style="padding: 1rem; background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.3); border-radius: 12px; flex: 1; min-width: 150px;">
                    <div style="font-size: 2rem; font-weight: 800; color: #10b981;">${validCount}</div>
                    <div style="color: #cbd5e1;">Valid</div>
                </div>
                <div style="padding: 1rem; background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.3); border-radius: 12px; flex: 1; min-width: 150px;">
                    <div style="font-size: 2rem; font-weight: 800; color: #ef4444;">${invalidCount}</div>
                    <div style="color: #cbd5e1;">Invalid</div>
                </div>
                <div style="padding: 1rem; background: rgba(245, 158, 11, 0.1); border: 1px solid rgba(245, 158, 11, 0.3); border-radius: 12px; flex: 1; min-width: 150px;">
                    <div style="font-size: 2rem; font-weight: 800; color: #f59e0b;">${revokedCount}</div>
                    <div style="color: #cbd5e1;">Revoked</div>
                </div>
            </div>
        </div>
    `;
    
    results.forEach((result, i) => {
        const statusClass = !result.exists ? 'invalid' : (!result.valid ? 'revoked' : 'valid');
        const statusText = !result.exists ? '❌ Not Found' : (!result.valid ? '🚫 Revoked' : '✅ Valid');
        const statusColor = !result.exists ? '#ef4444' : (!result.valid ? '#f59e0b' : '#10b981');
        
        html += `
            <div class="result-card ${statusClass}" style="margin-bottom: 1rem;">
                <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
                    <h3 style="color: ${statusColor};">${result.fileName}</h3>
                    <span style="background: rgba(${statusClass === 'valid' ? '16, 185, 129' : (statusClass === 'revoked' ? '245, 158, 11' : '239, 68, 68')}, 0.2); color: ${statusColor}; padding: 0.25rem 0.75rem; border-radius: 9999px; font-size: 0.875rem; font-weight: 600;">${statusText}</span>
                </div>
                ${result.exists ? `
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; font-size: 0.9rem;">
                        <div>
                            <div style="color: #94a3b8; font-size: 0.75rem; text-transform: uppercase;">Institution</div>
                            <div style="color: #f1f5f9;">${escapeHtml(result.institutionName || 'Unknown')}</div>
                        </div>
                        <div>
                            <div style="color: #94a3b8; font-size: 0.75rem; text-transform: uppercase;">Student</div>
                            <div style="color: #f1f5f9; font-family: monospace;">${formatAddress(result.studentAddress)}</div>
                        </div>
                        <div>
                            <div style="color: #94a3b8; font-size: 0.75rem; text-transform: uppercase;">Hash</div>
                            <div style="color: #f1f5f9; font-family: monospace; font-size: 0.8rem;">${result.certHash.slice(0, 10)}...${result.certHash.slice(-8)}</div>
                        </div>
                    </div>
                ` : `
                    <div style="color: #cbd5e1; font-size: 0.9rem;">This certificate was not found on the blockchain.</div>
                `}
            </div>
        `;
    });
    
    resultsSection.innerHTML = html;
}

function hideResults() {
    document.getElementById('resultsSection').classList.add('hidden');
}

// VERIFICATION REPORT GENERATION
window.downloadVerificationReport = function(certHash, result) {
    try {
        // Parse result if it's a string
        if (typeof result === 'string') {
            result = JSON.parse(result.replace(/&quot;/g, '"'));
        }
        
        // Handle different jsPDF loading methods
        const jsPDF = window.jspdf?.jsPDF || window.jsPDF;
        
        if (!jsPDF) {
            throw new Error('jsPDF library not loaded. Please refresh the page.');
        }
        
        const doc = new jsPDF();
        
        // Header
        doc.setFillColor(99, 102, 241);
        doc.rect(0, 0, 210, 40, 'F');
        
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(24);
        doc.setFont(undefined, 'bold');
        doc.text('EduChain Verification Report', 105, 20, { align: 'center' });
        
        doc.setFontSize(12);
        doc.setFont(undefined, 'normal');
        doc.text('Blockchain Certificate Verification', 105, 30, { align: 'center' });
        
        // Reset colors
        doc.setTextColor(0, 0, 0);
        
        let y = 55;
        
        // Status
        doc.setFontSize(18);
        doc.setFont(undefined, 'bold');
        const statusText = !result.exists ? 'NOT FOUND' : (!result.valid ? 'REVOKED' : 'VERIFIED');
        const statusColor = !result.exists ? [239, 68, 68] : (!result.valid ? [245, 158, 11] : [16, 185, 129]);
        doc.setTextColor(...statusColor);
        doc.text(`Status: ${statusText}`, 20, y);
        doc.setTextColor(0, 0, 0);
        
        y += 15;
        
        if (result.exists) {
            // Details
            doc.setFontSize(12);
            doc.setFont(undefined, 'normal');
            
            const details = [
                ['Certificate Hash:', certHash],
                ['Student Address:', result.studentAddress],
                ['Institution:', result.institutionName || 'Unknown'],
                ['Institution Address:', result.issuer],
                ['Issue Date:', new Date(parseInt(result.issuedAt) * 1000).toLocaleString()],
                ['Verification Date:', new Date().toLocaleString()]
            ];
            
            details.forEach(([label, value]) => {
                doc.setFont(undefined, 'bold');
                doc.text(label, 20, y);
                doc.setFont(undefined, 'normal');
                doc.text(value, 20, y + 6);
                y += 15;
            });
        } else {
            doc.setFontSize(12);
            doc.text('This certificate does not exist on the blockchain.', 20, y);
            y += 10;
            doc.text('Verification Date: ' + new Date().toLocaleString(), 20, y);
        }
        
        // Footer
        y = 270;
        doc.setFillColor(240, 240, 240);
        doc.rect(0, y, 210, 27, 'F');
        
        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        doc.text('Digitally verified by EduChain Platform', 105, y + 10, { align: 'center' });
        doc.text('Powered by Ethereum Blockchain Technology', 105, y + 16, { align: 'center' });
        doc.text('Report generated: ' + new Date().toLocaleString(), 105, y + 22, { align: 'center' });
        
        // Save
        doc.save(`EduChain_Verification_${certHash.slice(0, 10)}.pdf`);
        showAlert('Verification report downloaded!', 'success');
        
    } catch (error) {
        console.error('Report generation error:', error);
        showAlert('Failed to generate report: ' + error.message, 'error');
    }
};

// HISTORY MANAGEMENT
function saveToHistory(item) {
    verificationHistory.unshift(item);
    if (verificationHistory.length > 50) {
        verificationHistory = verificationHistory.slice(0, 50);
    }
    localStorage.setItem('educhain_verification_history', JSON.stringify(verificationHistory));
    updateHistoryDisplay();
    updateHistoryCount();
}

function loadVerificationHistory() {
    const stored = localStorage.getItem('educhain_verification_history');
    if (stored) {
        verificationHistory = JSON.parse(stored);
    }
    updateHistoryDisplay();
}

function updateHistoryDisplay() {
    const historyList = document.getElementById('historyList');
    
    if (verificationHistory.length === 0) {
        historyList.innerHTML = '<p style="color: #94a3b8; text-align: center; padding: 2rem;">No recent verifications</p>';
        return;
    }
    
    historyList.innerHTML = verificationHistory.map(item => {
        const date = new Date(item.timestamp).toLocaleString();
        const statusText = !item.result.exists ? 'Not Found' : (!item.result.valid ? 'Revoked' : 'Valid');
        const statusColor = !item.result.exists ? '#ef4444' : (!item.result.valid ? '#f59e0b' : '#10b981');
        
        return `
            <div class="history-item" onclick='loadFromHistory(${JSON.stringify(item).replace(/'/g, "\\'")}'>
                <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                    <strong style="font-size: 0.9rem;">${item.fileName || item.type || 'Verification'}</strong>
                    <span style="font-size: 0.75rem; color: ${statusColor};">${statusText}</span>
                </div>
                <div style="font-size: 0.75rem; color: #94a3b8;">${date}</div>
                <div style="font-size: 0.75rem; font-family: monospace; color: #94a3b8; margin-top: 0.25rem;">${item.certHash.slice(0, 10)}...${item.certHash.slice(-8)}</div>
            </div>
        `;
    }).join('');
}

function updateHistoryCount() {
    document.getElementById('historyCount').textContent = verificationHistory.length;
}

window.toggleHistory = function() {
    const sidebar = document.getElementById('historySidebar');
    sidebar.classList.toggle('hidden');
    sidebar.classList.toggle('active');
};

window.clearHistory = function() {
    if (confirm('Clear all verification history?')) {
        verificationHistory = [];
        localStorage.removeItem('educhain_verification_history');
        updateHistoryDisplay();
        updateHistoryCount();
        showAlert('History cleared', 'success');
    }
};

window.loadFromHistory = function(item) {
    if (typeof item === 'string') {
        item = JSON.parse(item);
    }
    displayResult(item.result, item.certHash);
    window.toggleHistory();
};

// TODAY STATS
function updateTodayStats() {
    document.getElementById('totalVerifications').textContent = totalVerificationsToday;
}

// UTILITIES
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

console.log('✅ Verification Portal Ready');
